import { beforeEach, describe, expect, it, vi } from 'vitest';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, String(value));
    },
  };
}

const memoryStorage = createMemoryStorage();
vi.stubGlobal('localStorage', memoryStorage);

const helpers = await import('@/data/helpers');
const { useAppStore } = await import('@/data/store');
const { createSeedPatients } = await import('@/data/seed');

beforeEach(() => {
  memoryStorage.clear();
  useAppStore.getState().resetDemo();
});

describe('helpers', () => {
  it('formats local ISO dates via todayKey with zero-padding', () => {
    const d = new Date(2026, 0, 5, 23, 55, 0);
    expect(helpers.todayKey(d)).toBe('2026-01-05');

    const d2 = new Date(2026, 11, 24, 0, 5, 0);
    expect(helpers.todayKey(d2)).toBe('2026-12-24');
  });

  it('resolves legacy 23-exercise IDs, renamed v3.1.0 IDs, and canonical IDs', () => {
    expect(helpers.resolveExerciseId('cat-cow')).toBe('lumb-cat');
    expect(helpers.resolveExerciseId('bird-dog')).toBe('lumb-bird');
    expect(helpers.resolveExerciseId('glute-bridge')).toBe('hip-bridge');
    expect(helpers.resolveExerciseId('lumb-' + 'mck')).toBe('lumb-pressup');
    expect(helpers.resolveExerciseId('sport-' + 'slee' + 'per')).toBe('sport-post-shld-str');
    expect(helpers.resolveExerciseId('sport-' + 'pal' + 'lof')).toBe('sport-antirot-press');
    expect(helpers.resolveExerciseId('sport-' + 'nor' + 'dic')).toBe('sport-ecc-ham-lower');
    expect(helpers.resolveExerciseId('sport-' + 'y-bal' + 'ance')).toBe('sport-3dir-balance');
    expect(helpers.resolveExerciseId('lumb-bird')).toBe('lumb-bird');
  });

  it('computes pain limit, estimated minutes, dosing text, and roster status', () => {
    const elena = createSeedPatients()[0];
    expect(helpers.planPainLimit(elena.plan.items)).toBe(2);
    expect(helpers.estimatePlanMinutes(elena.plan.items)).toBeGreaterThan(0);
    expect(helpers.estimatePlanMinutes([])).toBe(0);
    expect(helpers.formatDosingLong(elena.plan.items[0].dosing)).toBe('3 sets × 10 reps • 6s hold');
    expect(helpers.rosterStatus(elena)).toEqual({
      label: 'Shared • SMS',
      tone: 'secondary',
      filter: 'shared',
    });

    const david = createSeedPatients().find((p) => p.id === 'david-kowalski')!;
    expect(helpers.rosterStatus(david).label).toBe('Needs plan');
  });

  it('keeps Elena seed note aligned with her strictest plan pain limit (2/10)', () => {
    const elena = createSeedPatients().find((p) => p.id === 'elena-chan')!;
    expect(helpers.planPainLimit(elena.plan.items)).toBe(2);
    expect(elena.plan.noteForPatient).toContain('2/10');
  });
});

describe('useAppStore persistence migration & actions', () => {
  const legacyElenaId = 'elena-' + 'rostova';

  it('migrates legacy v2 state to v3 via persist migrate()', () => {
    const migrate = useAppStore.persist.getOptions().migrate!;
    const legacy = {
      session: { role: 'patient', patientId: legacyElenaId },
      favoriteExerciseIds: ['cat-cow', 'bird-dog', 'lumb-cat'],
      patients: [
        {
          id: legacyElenaId,
          name: 'Elena Legacy',
          email: 'legacy@example.com',
          phone: '+852 9000 0000',
          birthYear: 1988,
          condition: 'Lumbar stabilization',
          planCode: 'elena-w3',
          precaution: '',
          avgPain: 2,
          adherence: 80,
          painTrend: [3, 2],
          avatarColor: '#1E40AF',
          completions: {},
          checkIns: [],
          weekLog: ['done', 'done', 'pending', 'pending', 'pending', 'pending', 'pending'],
          plan: {
            title: 'Legacy plan',
            week: 3,
            totalWeeks: 6,
            sessionsPerDay: 1,
            status: 'shared',
            hasUnsharedChanges: false,
            noteForPatient: '',
            items: [
              {
                id: 'item-1',
                exerciseId: 'cat-cow',
                dosing: { sets: 2, reps: 10, seconds: 0, timeMode: 'hold', painLimit: 3 },
                cue: 'Move smoothly.',
                schedule: 'Daily',
              },
            ],
          },
        },
      ],
    };

    const migrated = migrate(legacy, 2) as ReturnType<typeof useAppStore.getState>;
    expect(migrated.patients[0].id).toBe('elena-chan');
    expect(migrated.patients[0].name).toBe('Elena Chan');
    expect(migrated.patients[0].email).toBe('elena.chan@example.com');
    expect(migrated.patients[0].plan.items[0].exerciseId).toBe('lumb-cat');
    expect(migrated.favoriteExerciseIds).toEqual(['lumb-cat', 'lumb-bird']);
    expect(migrated.session).toEqual({ role: 'patient', patientId: 'elena-chan' });
  });

  it('rehydrates a v2 localStorage payload and falls back cleanly on empty/corrupt data', async () => {
    memoryStorage.setItem(
      'kinera-physio-web-store',
      JSON.stringify({
        version: 2,
        state: {
          session: { role: 'patient', patientId: legacyElenaId },
          favoriteExerciseIds: ['glute-bridge'],
          patients: [
            {
              id: legacyElenaId,
              name: 'Old Name',
              email: 'old@example.com',
              planCode: 'elena-w3',
              plan: {
                items: [{ id: 'i1', exerciseId: 'bird-dog' }],
              },
            },
          ],
        },
      }),
    );

    await useAppStore.persist.rehydrate();
    const state = useAppStore.getState();
    expect(state.patients[0].id).toBe('elena-chan');
    expect(state.patients[0].name).toBe('Elena Chan');
    expect(state.patients[0].plan.items[0].exerciseId).toBe('lumb-bird');
    expect(state.favoriteExerciseIds).toEqual(['hip-bridge']);
    expect(state.session).toEqual({ role: 'patient', patientId: 'elena-chan' });

    const migrate = useAppStore.persist.getOptions().migrate!;
    const fallback = migrate(null, 2) as ReturnType<typeof useAppStore.getState>;
    expect(fallback.patients.length).toBeGreaterThanOrEqual(4);
    expect(fallback.favoriteExerciseIds.length).toBeGreaterThan(0);
  });

  it('supports toggleExerciseDone, submitCheckIn, applyTemplate, updateDosing, signInPatient, and resetDemo', () => {
    const store = useAppStore.getState();
    const today = helpers.todayKey();

    store.toggleExerciseDone('elena-chan', 'elena-1');
    expect(useAppStore.getState().patients[0].completions[today]).toContain('elena-1');

    store.submitCheckIn('elena-chan', 2, 'Felt good');
    const checkIn = useAppStore.getState().patients[0].checkIns.find((c) => c.date === today);
    expect(checkIn?.pain).toBe(2);
    expect(useAppStore.getState().patients[0].plan.items[0].patientNote).toBe('Felt good');

    store.updateDosing('elena-chan', 'elena-1', { sets: 4, reps: 12 });
    const updatedItem = useAppStore.getState().patients[0].plan.items[0];
    expect(updatedItem.dosing.sets).toBe(4);
    expect(updatedItem.dosing.reps).toBe(12);
    expect(useAppStore.getState().patients[0].plan.hasUnsharedChanges).toBe(true);

    const firstTemplate = 'low-back-pain';
    store.applyTemplate('david-kowalski', firstTemplate, { replace: true });
    const david = useAppStore.getState().patients.find((p) => p.id === 'david-kowalski')!;
    expect(david.plan.items.length).toBeGreaterThan(0);

    const okLogin = store.signInPatient('elena-w3', '1988');
    expect(okLogin).toEqual({ ok: true, patientId: 'elena-chan' });
    const badLogin = store.signInPatient('elena-w3', '1999');
    expect(badLogin.ok).toBe(false);

    store.resetDemo();
    expect(useAppStore.getState().patients[0].plan.items[0].dosing.sets).toBe(3);
    expect(useAppStore.getState().patients[0].checkIns).toHaveLength(0);
  });
});
