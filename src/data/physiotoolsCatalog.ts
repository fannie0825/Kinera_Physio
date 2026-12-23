import rawExerciseDb from '../../database/exercise_database.json';

export type LangMode = 'bi' | 'zh' | 'en';

export type RegionSpec =
  | 'all'
  | 'cervical'
  | 'shoulder'
  | 'lumbar'
  | 'hip'
  | 'knee'
  | 'ankle'
  | 'elbow';

export type GoalSpec = 'all' | 'mobility' | 'strength' | 'stability' | 'balance';

export type CategorySpec = 'all' | 'msk' | 'sports' | 'postop' | 'neuro-hand';

export type FreqKey = '1x' | '2x' | '3x' | 'alt' | '3wk';
export type SideKey = 'both' | 'affected' | 'left' | 'right' | 'alt';

export interface SpecOption<T extends string> {
  id: T;
  zh: string;
  en: string;
}

export interface ClinicalProtocol {
  id: string;
  code: string;
  category: Exclude<CategorySpec, 'all'>;
  region: Exclude<RegionSpec, 'all'>;
  nameZh: string;
  nameEn: string;
  exerciseIds: string[];
}

export interface DosageGuidelines {
  painRuleZh: string;
  painRuleEn: string;
  stretchingZh: string;
  stretchingEn: string;
  strengtheningZh: string;
  strengtheningEn: string;
  earlyMobilityZh: string;
  earlyMobilityEn: string;
}

export interface BilingualExercise {
  id: string;
  code: string;
  category: Exclude<CategorySpec, 'all'>;
  region: Exclude<RegionSpec, 'all'>;
  goal: Exclude<GoalSpec, 'all'>;
  pose: string;
  nameZh: string;
  nameEn: string;
  sets: number;
  reps: number;
  holdSec: number;
  freqKey: FreqKey;
  sideKey: SideKey;
  protocolIds: string[];
}

export interface ExerciseDatabase {
  version: string;
  updatedAt: string;
  nameZh: string;
  nameEn: string;
  dosageGuidelines: DosageGuidelines;
  categories: SpecOption<CategorySpec>[];
  regions: SpecOption<RegionSpec>[];
  goals: SpecOption<GoalSpec>[];
  frequencies: Record<FreqKey, { zh: string; en: string }>;
  sides: Record<SideKey, { zh: string; en: string }>;
  protocols: ClinicalProtocol[];
  exercises: BilingualExercise[];
}

export const DEFAULT_EXERCISE_DATABASE = rawExerciseDb as unknown as ExerciseDatabase;

export const CATEGORY_SPECS = DEFAULT_EXERCISE_DATABASE.categories;
export const REGION_SPECS = DEFAULT_EXERCISE_DATABASE.regions;
export const GOAL_SPECS = DEFAULT_EXERCISE_DATABASE.goals;
export const FREQ_LABELS = DEFAULT_EXERCISE_DATABASE.frequencies;
export const SIDE_LABELS = DEFAULT_EXERCISE_DATABASE.sides;
export const CLINICAL_PROTOCOLS = DEFAULT_EXERCISE_DATABASE.protocols;
export const BILINGUAL_EXERCISES = DEFAULT_EXERCISE_DATABASE.exercises;

/** An exercise matches a specialty if it belongs to it directly or appears in any protocol of that specialty. */
export function exerciseMatchesCategory(
  ex: BilingualExercise,
  category: CategorySpec,
  protocols: ClinicalProtocol[],
): boolean {
  if (category === 'all') return true;
  if (ex.category === category) return true;
  return ex.protocolIds.some((pid) => protocols.find((p) => p.id === pid)?.category === category);
}

export function parseCustomExerciseDatabase(jsonText: string): ExerciseDatabase {
  const parsed = JSON.parse(jsonText) as Partial<ExerciseDatabase>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON structure');
  }
  if (!Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
    throw new Error('JSON database must contain a non-empty exercises array');
  }
  if (!Array.isArray(parsed.protocols)) {
    throw new Error('JSON database must contain a protocols array');
  }
  return {
    ...DEFAULT_EXERCISE_DATABASE,
    ...parsed,
    categories: parsed.categories ?? DEFAULT_EXERCISE_DATABASE.categories,
    regions: parsed.regions ?? DEFAULT_EXERCISE_DATABASE.regions,
    goals: parsed.goals ?? DEFAULT_EXERCISE_DATABASE.goals,
    frequencies: parsed.frequencies ?? DEFAULT_EXERCISE_DATABASE.frequencies,
    sides: parsed.sides ?? DEFAULT_EXERCISE_DATABASE.sides,
    dosageGuidelines: parsed.dosageGuidelines ?? DEFAULT_EXERCISE_DATABASE.dosageGuidelines,
  } as ExerciseDatabase;
}

export function formatAmountParts(
  sets: number,
  reps: number,
  holdSec: number,
  freqKey: FreqKey,
  sideKey: SideKey,
  lang: LangMode,
  freqMap: Record<FreqKey, { zh: string; en: string }> = FREQ_LABELS,
  sideMap: Record<SideKey, { zh: string; en: string }> = SIDE_LABELS,
) {
  const f = freqMap[freqKey] ?? freqMap['1x'];
  const s = sideMap[sideKey] ?? sideMap.both;
  const setsReps =
    lang === 'zh'
      ? `${sets} 組 × ${reps} 次`
      : lang === 'en'
        ? `${sets} sets × ${reps} reps`
        : `${sets} 組 × ${reps} 次 (${sets}×${reps})`;
  const hold =
    holdSec > 0
      ? lang === 'zh'
        ? `維持 ${holdSec} 秒`
        : lang === 'en'
          ? `${holdSec}s hold`
          : `維持 ${holdSec}s`
      : '';
  const freq = lang === 'zh' ? f.zh : lang === 'en' ? f.en : `${f.zh} • ${f.en}`;
  const side = lang === 'zh' ? s.zh : lang === 'en' ? s.en : `${s.zh} • ${s.en}`;
  return { setsReps, hold, freq, side };
}
