import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_EXERCISE_DATABASE,
  exerciseMatchesCategory,
  formatAmountParts,
  parseCustomExerciseDatabase,
  type ExerciseDatabase,
} from '@/data/exerciseCatalog';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

interface PoseFrame {
  prop?: string;
  head?: number[];
  sh?: number[];
  hip?: number[];
  legF?: number[][];
  legB?: number[][];
  armF?: number[][];
  armB?: number[][];
}

interface PosePair {
  start: PoseFrame;
  end: PoseFrame;
}

describe('Exercise database & pose library contracts', () => {
  const dbRaw = fs.readFileSync(path.join(ROOT, 'database', 'exercise_database.json'), 'utf8');
  const publicDbRaw = fs.readFileSync(path.join(ROOT, 'public', 'exercise_database.json'), 'utf8');
  const posesRaw = fs.readFileSync(path.join(ROOT, 'database', 'pose_library.json'), 'utf8');
  const standaloneHtml = fs.readFileSync(
    path.join(ROOT, 'kinera_exercise_sheet_standalone.html'),
    'utf8',
  );
  const publicStandaloneHtml = fs.readFileSync(
    path.join(ROOT, 'public', 'kinera_exercise_sheet_standalone.html'),
    'utf8',
  );

  const db = JSON.parse(dbRaw) as ExerciseDatabase;
  const poses = JSON.parse(posesRaw) as Record<string, PosePair>;

  it('matches expected counts (4 specialties, 7 regions, 4 goals, 24 protocols, 92 exercises, 92 poses)', () => {
    expect(db.categories).toHaveLength(5);
    expect(db.regions).toHaveLength(8);
    expect(db.goals).toHaveLength(5);
    expect(db.protocols).toHaveLength(24);
    expect(db.exercises).toHaveLength(92);
    expect(Object.keys(poses)).toHaveLength(92);
  });

  it('maintains 1:1 pose usage, valid foreign keys, and reciprocal protocol/exercise links', () => {
    const validCategories = new Set(db.categories.map((c) => c.id).filter((id) => id !== 'all'));
    const validRegions = new Set(db.regions.map((r) => r.id).filter((id) => id !== 'all'));
    const validGoals = new Set(db.goals.map((g) => g.id).filter((id) => id !== 'all'));
    const exById = new Map(db.exercises.map((ex) => [ex.id, ex]));
    const protoById = new Map(db.protocols.map((p) => [p.id, p]));
    const usedPoses = new Set<string>();

    expect(exById.size).toBe(db.exercises.length);
    expect(protoById.size).toBe(db.protocols.length);

    for (const ex of db.exercises) {
      expect(validCategories.has(ex.category)).toBe(true);
      expect(validRegions.has(ex.region)).toBe(true);
      expect(validGoals.has(ex.goal)).toBe(true);
      expect(poses[ex.pose]).toBeDefined();
      usedPoses.add(ex.pose);
      expect(db.frequencies[ex.freqKey]).toBeDefined();
      expect(db.sides[ex.sideKey]).toBeDefined();
      expect(Number.isFinite(ex.sets) && ex.sets > 0).toBe(true);
      expect(Number.isFinite(ex.reps) && ex.reps > 0).toBe(true);
      expect(Number.isFinite(ex.holdSec) && ex.holdSec >= 0).toBe(true);
      for (const pid of ex.protocolIds) {
        const proto = protoById.get(pid);
        expect(proto).toBeDefined();
        expect(proto?.exerciseIds).toContain(ex.id);
      }
    }

    for (const proto of db.protocols) {
      expect(validCategories.has(proto.category)).toBe(true);
      expect(validRegions.has(proto.region)).toBe(true);
      expect(proto.exerciseIds.length).toBeGreaterThan(0);
      for (const eid of proto.exerciseIds) {
        const ex = exById.get(eid);
        expect(ex).toBeDefined();
        expect(ex?.protocolIds).toContain(proto.id);
      }
    }

    expect(usedPoses.size).toBe(Object.keys(poses).length);
    for (const [key, pair] of Object.entries(poses)) {
      expect(usedPoses.has(key)).toBe(true);
      expect(pair.start).toBeDefined();
      expect(pair.end).toBeDefined();
      expect(pair.start.prop).toBe(pair.end.prop);
    }
  });

  it('contains no external URLs, source fields, forbidden product names, or external scripts', () => {
    const forbiddenProductRe = new RegExp('physio' + 'tools', 'i');
    expect(dbRaw).not.toMatch(/https?:\/\//i);
    expect(dbRaw).not.toMatch(/"sources?(Id)?"\s*:/);
    expect(dbRaw).not.toMatch(forbiddenProductRe);
    expect(standaloneHtml).not.toMatch(/<script[^>]+src=/i);
    expect(standaloneHtml).not.toMatch(forbiddenProductRe);
  });

  it('keeps public database JSON and standalone HTML copies byte-identical', () => {
    expect(publicDbRaw).toBe(dbRaw);
    expect(publicStandaloneHtml).toBe(standaloneHtml);
  });

  it('keeps clinical review sheet copies identical, offline-safe, and complete for all 92 exercises', () => {
    const reviewHtml = fs.readFileSync(
      path.join(ROOT, 'database', 'CLINICAL_REVIEW_SHEET.html'),
      'utf8',
    );
    const publicReviewHtml = fs.readFileSync(
      path.join(ROOT, 'public', 'clinical_review_sheet.html'),
      'utf8',
    );
    const forbiddenProductRe = new RegExp('physio' + 'tools', 'i');

    expect(publicReviewHtml).toBe(reviewHtml);
    expect(reviewHtml).not.toMatch(/<script[^>]+src=/i);
    expect(reviewHtml).not.toMatch(forbiddenProductRe);
    expect(reviewHtml.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')).not.toMatch(/https?:\/\//i);
    for (const ex of db.exercises) {
      expect(reviewHtml).toContain(`data-code="${ex.code}"`);
    }
  });
});

describe('exerciseCatalog helpers', () => {
  it('parses valid custom JSON and fills optional metadata maps from defaults', () => {
    const custom = JSON.stringify({
      version: '9.0.0',
      protocols: [
        {
          id: 'custom-proto',
          code: 'CP-01',
          category: 'msk',
          region: 'lumbar',
          nameZh: '自訂方案',
          nameEn: 'Custom Protocol',
          exerciseIds: ['custom-ex'],
        },
      ],
      exercises: [
        {
          id: 'custom-ex',
          code: 'CX-01',
          category: 'msk',
          region: 'lumbar',
          goal: 'stability',
          pose: 'bird-dog',
          nameZh: '自訂動作',
          nameEn: 'Custom Exercise',
          sets: 2,
          reps: 8,
          holdSec: 4,
          freqKey: '1x',
          sideKey: 'both',
          protocolIds: ['custom-proto'],
        },
      ],
    });
    const parsed = parseCustomExerciseDatabase(custom);
    expect(parsed.version).toBe('9.0.0');
    expect(parsed.exercises).toHaveLength(1);
    expect(parsed.protocols).toHaveLength(1);
    expect(parsed.categories).toEqual(DEFAULT_EXERCISE_DATABASE.categories);
    expect(parsed.frequencies).toEqual(DEFAULT_EXERCISE_DATABASE.frequencies);
    expect(parsed.sides).toEqual(DEFAULT_EXERCISE_DATABASE.sides);
  });

  it('rejects malformed, empty-exercise, or missing-protocol custom JSON', () => {
    expect(() => parseCustomExerciseDatabase('{not-json')).toThrow();
    expect(() => parseCustomExerciseDatabase(JSON.stringify({ protocols: [], exercises: [] }))).toThrow(
      /non-empty exercises/i,
    );
    expect(() =>
      parseCustomExerciseDatabase(
        JSON.stringify({ exercises: [DEFAULT_EXERCISE_DATABASE.exercises[0]] }),
      ),
    ).toThrow(/protocols array/i);
  });

  it('formats dosage amounts across bilingual, zh, and en modes with and without hold', () => {
    const bi = formatAmountParts(3, 10, 6, '1x', 'both', 'bi');
    expect(bi.setsReps).toBe('3 組 × 10 次 (3×10)');
    expect(bi.hold).toBe('維持 6s');
    expect(bi.freq).toContain('每日 1 次');
    expect(bi.freq).toContain('1× / day');

    const zh = formatAmountParts(2, 12, 0, '2x', 'left', 'zh');
    expect(zh.setsReps).toBe('2 組 × 12 次');
    expect(zh.hold).toBe('');
    expect(zh.freq).toBe('每日 2 次');
    expect(zh.side).toBe('左側');

    const en = formatAmountParts(4, 8, 5, 'alt', 'right', 'en');
    expect(en.setsReps).toBe('4 sets × 8 reps');
    expect(en.hold).toBe('5s hold');
    expect(en.freq).toBe('Alt days');
    expect(en.side).toBe('Right side');
  });

  it('matches specialties directly or through linked protocols', () => {
    const first = DEFAULT_EXERCISE_DATABASE.exercises[0];
    expect(exerciseMatchesCategory(first, 'all', DEFAULT_EXERCISE_DATABASE.protocols)).toBe(true);
    expect(exerciseMatchesCategory(first, first.category, DEFAULT_EXERCISE_DATABASE.protocols)).toBe(true);

    const sportsProto = DEFAULT_EXERCISE_DATABASE.protocols.find((p) => p.category === 'sports');
    expect(sportsProto).toBeDefined();
    const sharedEx = DEFAULT_EXERCISE_DATABASE.exercises.find(
      (e) => e.category !== 'sports' && e.protocolIds.includes(sportsProto!.id),
    );
    if (sharedEx) {
      expect(exerciseMatchesCategory(sharedEx, 'sports', DEFAULT_EXERCISE_DATABASE.protocols)).toBe(true);
    }
  });
});
