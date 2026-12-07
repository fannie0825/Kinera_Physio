import rawNhsDb from '../../database/nhs_exercise_database.json';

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

export type FreqKey = '1x' | '2x' | '3x' | 'alt' | '3wk';
export type SideKey = 'both' | 'affected' | 'left' | 'right' | 'alt';

export interface SpecOption<T extends string> {
  id: T;
  zh: string;
  en: string;
}

export interface NhsSource {
  id: string;
  org: string;
  titleZh: string;
  titleEn: string;
  url: string;
}

export interface NhsProtocol {
  id: string;
  code: string;
  region: Exclude<RegionSpec, 'all'>;
  nameZh: string;
  nameEn: string;
  sourceId: string;
  exerciseIds: string[];
}

export interface NhsDosageGuidelines {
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
  sourceId: string;
  protocolIds: string[];
}

export interface NhsExerciseDatabase {
  version: string;
  updatedAt: string;
  nameZh: string;
  nameEn: string;
  dosageGuidelines: NhsDosageGuidelines;
  sources: Record<string, NhsSource>;
  regions: SpecOption<RegionSpec>[];
  goals: SpecOption<GoalSpec>[];
  frequencies: Record<FreqKey, { zh: string; en: string }>;
  sides: Record<SideKey, { zh: string; en: string }>;
  protocols: NhsProtocol[];
  exercises: BilingualExercise[];
}

export const DEFAULT_NHS_DATABASE = rawNhsDb as unknown as NhsExerciseDatabase;

export const REGION_SPECS = DEFAULT_NHS_DATABASE.regions;
export const GOAL_SPECS = DEFAULT_NHS_DATABASE.goals;
export const FREQ_LABELS = DEFAULT_NHS_DATABASE.frequencies;
export const SIDE_LABELS = DEFAULT_NHS_DATABASE.sides;
export const NHS_SOURCES = DEFAULT_NHS_DATABASE.sources;
export const NHS_PROTOCOLS = DEFAULT_NHS_DATABASE.protocols;
export const BILINGUAL_EXERCISES = DEFAULT_NHS_DATABASE.exercises;

export function parseCustomNhsDatabase(jsonText: string): NhsExerciseDatabase {
  const parsed = JSON.parse(jsonText) as Partial<NhsExerciseDatabase>;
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
    ...DEFAULT_NHS_DATABASE,
    ...parsed,
    sources: parsed.sources ?? DEFAULT_NHS_DATABASE.sources,
    regions: parsed.regions ?? DEFAULT_NHS_DATABASE.regions,
    goals: parsed.goals ?? DEFAULT_NHS_DATABASE.goals,
    frequencies: parsed.frequencies ?? DEFAULT_NHS_DATABASE.frequencies,
    sides: parsed.sides ?? DEFAULT_NHS_DATABASE.sides,
    dosageGuidelines: parsed.dosageGuidelines ?? DEFAULT_NHS_DATABASE.dosageGuidelines,
  } as NhsExerciseDatabase;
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
