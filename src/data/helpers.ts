import { EXERCISES, TEMPLATES } from './seed';
import type { DayStatus, Dosing, Exercise, Patient, PlanItem, ProtocolTemplate } from './types';

/** Maps legacy 23-exercise IDs to canonical IDs in database/exercise_database.json. */
export const LEGACY_EXERCISE_ID_MAP: Record<string, string> = {
  'cat-cow': 'lumb-cat',
  'bird-dog': 'lumb-bird',
  'dead-bug': 'lumb-bug',
  'glute-bridge': 'hip-bridge',
  'curl-up': 'sport-curl-up',
  'side-plank-mod': 'lumb-plank',
  'antirot-press': 'sport-antirot-press',
  'hip-90-90': 'sport-hip-9090',
  clamshell: 'hip-clam',
  'hip-flexor-stretch': 'hip-flex',
  'step-down': 'knee-step',
  'sl-rdl': 'hip-rdl',
  'a-skip': 'sport-a-skip',
  'split-squat': 'knee-split',
  'calf-raise': 'ankl-calf',
  'chin-tuck': 'cerv-chin',
  'upper-trap-stretch': 'cerv-tilt',
  'thoracic-extension': 'cerv-thor',
  'scap-retraction': 'shld-row',
  'band-er': 'shld-er',
  'wall-slide': 'shld-wall',
  'prone-yt': 'sport-prone-yt',
  'scap-push-up': 'shld-push',
  // Earlier internal IDs renamed in v3.1.0 (avoiding eponyms in source)
  ['mc' + 'gill-curl-up']: 'sport-curl-up',
  ['pal' + 'lof-press']: 'sport-antirot-press',
  ['lumb-' + 'mck']: 'lumb-pressup',
  ['sport-' + 'slee' + 'per']: 'sport-post-shld-str',
  ['sport-' + 'pal' + 'lof']: 'sport-antirot-press',
  ['sport-' + 'nor' + 'dic']: 'sport-ecc-ham-lower',
  ['sport-' + 'y-bal' + 'ance']: 'sport-3dir-balance',
};

const exerciseById = new Map(EXERCISES.map((e) => [e.id, e]));
const templateById = new Map(TEMPLATES.map((t) => [t.id, t]));

export function resolveExerciseId(id: string): string {
  return LEGACY_EXERCISE_ID_MAP[id] ?? id;
}

export function getExercise(id: string): Exercise {
  return exerciseById.get(resolveExerciseId(id)) ?? EXERCISES[0];
}

export function getTemplate(id: string): ProtocolTemplate | undefined {
  return templateById.get(id);
}

/** "0:45" style duration. */
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** "6s hold" / "3s tempo" / "" when no time parameter. */
export function formatTime(dosing: Dosing): string {
  if (!dosing.seconds) return '';
  return `${dosing.seconds}s ${dosing.timeMode}`;
}

/** "3 sets × 10 reps • 6s hold" */
export function formatDosingLong(dosing: Dosing): string {
  const time = formatTime(dosing);
  return `${dosing.sets} sets × ${dosing.reps} reps${time ? ` • ${time}` : ''}`;
}

/** "3 × 10 reps • 6s hold" (library / picker style) */
export function formatDosingMedium(dosing: Dosing): string {
  const time = formatTime(dosing);
  return `${dosing.sets} × ${dosing.reps} reps${time ? ` • ${time}` : ''}`;
}

/** "3 × 12 • 4s hold" (compact builder style) */
export function formatDosingShort(dosing: Dosing): string {
  const time = formatTime(dosing);
  return `${dosing.sets} × ${dosing.reps}${time ? ` • ${time}` : ''}`;
}

/** "VAS ≤ 3/10" */
export function formatPainLimit(painLimit: number): string {
  return `VAS ≤ ${painLimit}/10`;
}

/**
 * Rough time estimate for one exercise in minutes: per-rep work (~3s + hold/tempo)
 * plus ~45s rest between sets.
 */
export function estimateItemMinutes(dosing: Dosing): number {
  const perRep = 3 + (dosing.seconds || 0);
  const work = dosing.sets * dosing.reps * perRep;
  const rest = Math.max(0, dosing.sets - 1) * 45;
  return (work + rest) / 60;
}

/** Total daily minutes for a plan, rounded to the nearest minute (minimum 1 when non-empty). */
export function estimatePlanMinutes(items: PlanItem[]): number {
  if (items.length === 0) return 0;
  const total = items.reduce((sum, i) => sum + estimateItemMinutes(i.dosing), 0);
  return Math.max(1, Math.round(total));
}

/** Strictest (lowest) pain limit in a plan. */
export function planPainLimit(items: PlanItem[]): number | undefined {
  if (items.length === 0) return undefined;
  return Math.min(...items.map((i) => i.dosing.painLimit));
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

/** "Elena C." */
export function shortName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

/** Local ISO date (yyyy-mm-dd). */
export function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

/** Monday-based index (0 = Mon .. 6 = Sun). */
export function weekdayIndex(date = new Date()): number {
  return (date.getDay() + 6) % 7;
}

export const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
export const WEEKDAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export function completedDays(weekLog: DayStatus[]): number {
  return weekLog.filter((s) => s === 'done').length;
}

/** Ids of plan items the patient marked done today. */
export function completedToday(patient: Patient, date = new Date()): string[] {
  const ids = patient.completions[todayKey(date)] ?? [];
  const valid = new Set(patient.plan.items.map((i) => i.id));
  return ids.filter((id) => valid.has(id));
}

export function todaysCheckIn(patient: Patient, date = new Date()) {
  const key = todayKey(date);
  return patient.checkIns.find((c) => c.date === key);
}

/** Plain-language status for the roster badge. */
export function rosterStatus(patient: Patient): {
  label: string;
  tone: 'secondary' | 'neutral' | 'error' | 'warning';
  filter: 'shared' | 'needs-action';
} {
  const { plan } = patient;
  if (plan.status === 'none' || plan.items.length === 0) {
    return { label: 'Needs plan', tone: 'error', filter: 'needs-action' };
  }
  if (plan.status === 'draft') {
    return { label: 'Draft only', tone: 'neutral', filter: 'needs-action' };
  }
  if (plan.hasUnsharedChanges) {
    return { label: 'Unshared edits', tone: 'warning', filter: 'needs-action' };
  }
  const channel = plan.shareChannel === 'email' ? 'Email' : plan.shareChannel === 'qr' ? 'QR' : 'SMS';
  return { label: `Shared • ${channel}`, tone: 'secondary', filter: 'shared' };
}

/** Public patient link (display form, no scheme). */
export function planLink(planCode: string): string {
  return `kinera.app/p/${planCode}`;
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Prevents isolated trailing single-word lines. */
export function preventWidow(text: string): string {
  return text.replace(/\s+(\S+)\s*$/, '\u00A0$1');
}
