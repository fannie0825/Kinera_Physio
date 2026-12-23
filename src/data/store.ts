import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { getExercise, getTemplate, makeId, resolveExerciseId, slugify, todayKey, weekdayIndex } from './helpers';
import { CLINICIAN, createSeedPatients } from './seed';
import type { Dosing, Patient, Plan, PlanItem, Session, ShareChannel } from './types';

export type SignInResult = { ok: true } | { ok: false; error: string };
export type PatientSignInResult = { ok: true; patientId: string } | { ok: false; error: string };

export interface NewPatientInput {
  name: string;
  condition: string;
  birthYear: number;
  phone: string;
  email: string;
}

const DEFAULT_FAVORITES = ['lumb-bird', 'hip-bridge', 'lumb-bug', 'cerv-chin', 'shld-er'];

interface AppState {
  session: Session;
  patients: Patient[];
  favoriteExerciseIds: string[];

  // Auth
  signInPhysio: (email: string, password: string) => SignInResult;
  signInPatient: (codeOrPhone: string, birthYear: string) => PatientSignInResult;
  signOut: () => void;

  // Roster
  addPatient: (input: NewPatientInput) => string;
  updatePatientPrecaution: (patientId: string, precaution: string) => void;

  // Library favourites
  toggleFavoriteExercise: (exerciseId: string) => void;

  // Plan editing (clinician)
  addExerciseToPlan: (patientId: string, exerciseId: string) => void;
  removePlanItem: (patientId: string, itemId: string) => void;
  movePlanItem: (patientId: string, itemId: string, direction: 'up' | 'down') => void;
  updatePlanItem: (patientId: string, itemId: string, patch: Partial<Omit<PlanItem, 'id' | 'exerciseId'>>) => void;
  updateDosing: (patientId: string, itemId: string, patch: Partial<Dosing>) => void;
  updatePlanMeta: (patientId: string, patch: Partial<Pick<Plan, 'title' | 'week' | 'totalWeeks' | 'sessionsPerDay'>>) => void;
  /** Adds a template's exercises. `replace` clears the current plan first. */
  applyTemplate: (patientId: string, templateId: string, options?: { replace?: boolean }) => void;
  startBlankPlan: (patientId: string) => void;
  saveDraft: (patientId: string) => void;
  setNoteForPatient: (patientId: string, note: string) => void;
  sharePlan: (patientId: string, channel: ShareChannel, note: string) => void;

  // Patient actions
  toggleExerciseDone: (patientId: string, itemId: string) => void;
  submitCheckIn: (patientId: string, pain: number, note?: string) => void;

  resetDemo: () => void;
}

function mapPatient(patients: Patient[], id: string, fn: (p: Patient) => Patient): Patient[] {
  return patients.map((p) => (p.id === id ? fn(p) : p));
}

/** Applies an edit to the plan's items and flags it as needing to be (re)shared. */
function editItems(p: Patient, fn: (items: PlanItem[]) => PlanItem[]): Patient {
  const items = fn(p.plan.items);
  const status = p.plan.status === 'none' ? (items.length ? 'draft' : 'none') : p.plan.status;
  return {
    ...p,
    plan: {
      ...p.plan,
      items,
      status,
      hasUnsharedChanges: status === 'shared' ? true : items.length > 0,
    },
  };
}

function itemFromExercise(exerciseId: string, painLimit?: number): PlanItem {
  const ex = getExercise(exerciseId);
  return {
    id: makeId('item'),
    exerciseId,
    dosing: { ...ex.defaultDosing, painLimit: painLimit ?? ex.defaultDosing.painLimit },
    cue: ex.defaultCue,
    schedule: 'Daily',
  };
}

function normalizePhone(value: string): string {
  return value.replace(/\D/g, '').slice(-10);
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      session: { role: 'physio', email: CLINICIAN.email },
      patients: createSeedPatients(),
      favoriteExerciseIds: DEFAULT_FAVORITES,

      signInPhysio: (email, password) => {
        const trimmed = email.trim().toLowerCase();
        if (!/^\S+@\S+\.\S+$/.test(trimmed)) return { ok: false, error: 'Enter a valid clinic email.' };
        if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
        set({ session: { role: 'physio', email: trimmed } });
        return { ok: true };
      },

      signInPatient: (codeOrPhone, birthYear) => {
        const query = codeOrPhone.trim().toLowerCase();
        if (!query) return { ok: false, error: 'Enter your plan code or mobile number.' };
        const phoneQuery = normalizePhone(query);
        const patient = get().patients.find(
          (p) => p.planCode === query || (phoneQuery.length >= 7 && normalizePhone(p.phone) === phoneQuery),
        );
        if (!patient || String(patient.birthYear) !== birthYear.trim()) {
          return { ok: false, error: "We couldn't match that plan code and birth year." };
        }
        if (patient.plan.status !== 'shared') {
          return { ok: false, error: 'Your physio has not shared a plan yet.' };
        }
        set({ session: { role: 'patient', patientId: patient.id } });
        return { ok: true, patientId: patient.id };
      },

      signOut: () => set({ session: null }),

      addPatient: (input) => {
        const base = slugify(input.name) || 'patient';
        const existing = new Set(get().patients.map((p) => p.id));
        let id = base;
        for (let n = 2; existing.has(id); n++) id = `${base}-${n}`;
        const first = slugify(input.name.split(/\s+/)[0] ?? 'patient') || 'patient';
        const codes = new Set(get().patients.map((p) => p.planCode));
        let planCode = `${first}-w1`;
        for (let n = 2; codes.has(planCode); n++) planCode = `${first}${n}-w1`;
        const palette = ['#1E40AF', '#006A61', '#872D00', '#444653', '#0D9488'];
        const patient: Patient = {
          id,
          name: input.name.trim(),
          avatarColor: palette[get().patients.length % palette.length],
          condition: input.condition.trim() || 'New intake',
          birthYear: input.birthYear,
          phone: input.phone.trim(),
          email: input.email.trim(),
          planCode,
          adherence: 0,
          avgPain: 0,
          painTrend: [],
          weekLog: Array(7).fill('pending'),
          checkIns: [],
          completions: {},
          plan: {
            title: input.condition.trim() || 'New plan',
            week: 1,
            totalWeeks: 4,
            sessionsPerDay: 1,
            status: 'none',
            hasUnsharedChanges: false,
            noteForPatient: '',
            items: [],
          },
        };
        set({ patients: [...get().patients, patient] });
        return id;
      },

      updatePatientPrecaution: (patientId, precaution) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({
            ...p,
            precaution: precaution.trim() ? precaution : undefined,
          })),
        })),

      toggleFavoriteExercise: (exerciseId) =>
        set((s) => {
          const exists = s.favoriteExerciseIds.includes(exerciseId);
          return {
            favoriteExerciseIds: exists
              ? s.favoriteExerciseIds.filter((id) => id !== exerciseId)
              : [...s.favoriteExerciseIds, exerciseId],
          };
        }),

      addExerciseToPlan: (patientId, exerciseId) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) =>
            p.plan.items.some((i) => i.exerciseId === exerciseId)
              ? p
              : editItems(p, (items) => [...items, itemFromExercise(exerciseId)]),
          ),
        })),

      removePlanItem: (patientId, itemId) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => editItems(p, (items) => items.filter((i) => i.id !== itemId))),
        })),

      movePlanItem: (patientId, itemId, direction) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) =>
            editItems(p, (items) => {
              const index = items.findIndex((i) => i.id === itemId);
              if (index < 0) return items;
              const target = direction === 'up' ? index - 1 : index + 1;
              if (target < 0 || target >= items.length) return items;
              const copy = [...items];
              const [moved] = copy.splice(index, 1);
              copy.splice(target, 0, moved);
              return copy;
            }),
          ),
        })),

      updatePlanItem: (patientId, itemId, patch) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) =>
            editItems(p, (items) => items.map((i) => (i.id === itemId ? { ...i, ...patch } : i))),
          ),
        })),

      updateDosing: (patientId, itemId, patch) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) =>
            editItems(p, (items) => items.map((i) => (i.id === itemId ? { ...i, dosing: { ...i.dosing, ...patch } } : i))),
          ),
        })),

      updatePlanMeta: (patientId, patch) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({
            ...p,
            plan: {
              ...p.plan,
              ...patch,
              hasUnsharedChanges: p.plan.status === 'shared' ? true : p.plan.hasUnsharedChanges,
            },
          })),
        })),

      applyTemplate: (patientId, templateId, options) => {
        const template = getTemplate(templateId);
        if (!template) return;
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => {
            const next = editItems(p, (items) => {
              const base = options?.replace ? [] : items;
              const have = new Set(base.map((i) => i.exerciseId));
              const added = template.exerciseIds
                .filter((id) => !have.has(id))
                .map((id) => itemFromExercise(id, template.defaultPainLimit));
              return [...base, ...added];
            });
            if (!options?.replace) return next;
            return {
              ...next,
              plan: { ...next.plan, title: template.name.replace(/\s*\(.*\)$/, ''), totalWeeks: template.weeks },
            };
          }),
        }));
      },

      startBlankPlan: (patientId) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({
            ...p,
            plan: { ...p.plan, status: p.plan.status === 'none' ? 'draft' : p.plan.status },
          })),
        })),

      saveDraft: (patientId) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({
            ...p,
            plan: { ...p.plan, status: p.plan.status === 'shared' ? 'shared' : 'draft' },
          })),
        })),

      setNoteForPatient: (patientId, note) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({ ...p, plan: { ...p.plan, noteForPatient: note } })),
        })),

      sharePlan: (patientId, channel, note) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => ({
            ...p,
            plan: {
              ...p.plan,
              status: 'shared',
              hasUnsharedChanges: false,
              shareChannel: channel,
              sharedAt: new Date().toISOString(),
              noteForPatient: note,
            },
          })),
        })),

      toggleExerciseDone: (patientId, itemId) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => {
            const key = todayKey();
            const current = new Set(p.completions[key] ?? []);
            if (current.has(itemId)) current.delete(itemId);
            else current.add(itemId);
            const valid = p.plan.items.filter((i) => current.has(i.id)).length;
            const weekLog = [...p.weekLog];
            weekLog[weekdayIndex()] = valid === 0 ? 'pending' : valid >= p.plan.items.length ? 'done' : 'partial';
            return { ...p, weekLog, completions: { ...p.completions, [key]: [...current] } };
          }),
        })),

      submitCheckIn: (patientId, pain, note) =>
        set((s) => ({
          patients: mapPatient(s.patients, patientId, (p) => {
            const key = todayKey();
            const trimmedNote = note?.trim() || undefined;
            const checkIns = [...p.checkIns.filter((c) => c.date !== key), { date: key, pain, note: trimmedNote }];
            const recent = checkIns.slice(-7);
            const avg = recent.reduce((sum, c) => sum + c.pain, 0) / recent.length;
            const items =
              trimmedNote && p.plan.items.length > 0
                ? p.plan.items.map((item, idx) => (idx === 0 ? { ...item, patientNote: trimmedNote } : item))
                : p.plan.items;
            return {
              ...p,
              checkIns,
              avgPain: Math.round(avg),
              plan: { ...p.plan, items },
            };
          }),
        })),

      resetDemo: () =>
        set({
          patients: createSeedPatients(),
          favoriteExerciseIds: DEFAULT_FAVORITES,
          session: { role: 'physio', email: CLINICIAN.email },
        }),
    }),
    {
      name: 'kinera-physio-web-store',
      version: 3,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted) => {
        const s = (persisted ?? {}) as Partial<Pick<AppState, 'session' | 'patients' | 'favoriteExerciseIds'>>;
        const elenaLegacy = 'elena-' + 'rostova';
        const patients = Array.isArray(s.patients)
          ? s.patients.map((p) => {
              const isElena = p.id === elenaLegacy;
              return {
                ...p,
                id: isElena ? 'elena-chan' : p.id,
                name: isElena ? 'Elena Chan' : p.name,
                email: isElena ? 'elena.chan@example.com' : p.email,
                plan: {
                  ...p.plan,
                  items: (p.plan?.items ?? []).map((item) => ({
                    ...item,
                    exerciseId: resolveExerciseId(item.exerciseId),
                  })),
                },
              };
            })
          : createSeedPatients();
        const favoriteExerciseIds = Array.isArray(s.favoriteExerciseIds)
          ? [...new Set(s.favoriteExerciseIds.map(resolveExerciseId))]
          : DEFAULT_FAVORITES;
        const session =
          s.session && s.session.role === 'patient' && s.session.patientId === elenaLegacy
            ? { ...s.session, patientId: 'elena-chan' }
            : (s.session ?? { role: 'physio', email: CLINICIAN.email });
        return { session, patients, favoriteExerciseIds };
      },
      partialize: (s) => ({
        session: s.session,
        patients: s.patients,
        favoriteExerciseIds: s.favoriteExerciseIds,
      }),
    },
  ),
);

export function usePatient(id: string | undefined): Patient | undefined {
  return useAppStore((s) => s.patients.find((p) => p.id === id));
}

export function usePatientByCode(code: string | undefined): Patient | undefined {
  return useAppStore((s) => s.patients.find((p) => p.planCode === code?.toLowerCase()));
}

export { CLINICIAN };
