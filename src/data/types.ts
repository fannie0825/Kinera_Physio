import type { CategorySpec } from './exerciseCatalog';

export type Region =
  | 'Cervical'
  | 'Shoulder'
  | 'Elbow & Hand'
  | 'Lumbar'
  | 'Hip'
  | 'Knee'
  | 'Ankle & Foot';

export type SpecialtyTag = 'MSK & pain' | 'Sports therapy' | 'Post-op & joint' | 'Hand, nerve & senior';
export type GoalTag = 'Mobility' | 'Strength' | 'Stability' | 'Balance';

export type ExerciseTag = Region | GoalTag | SpecialtyTag;

/** Whether the time parameter is an isometric hold or a movement tempo. */
export type TimeMode = 'hold' | 'tempo';

export interface Dosing {
  sets: number;
  reps: number;
  /** Seconds of hold (or tempo, see `timeMode`). 0 = none. */
  seconds: number;
  timeMode: TimeMode;
  /** Pain limit on the VAS 0–10 scale (stop if pain exceeds this). */
  painLimit: number;
}

export interface Exercise {
  id: string;
  code: string;
  name: string;
  nameZh: string;
  pose: string;
  category: Exclude<CategorySpec, 'all'>;
  region: Region;
  goal: GoalTag;
  tags: ExerciseTag[];
  /** Short clinical descriptor, e.g. "Gentle flexion/extension • Pain-free ROM". */
  summary: string;
  defaultDosing: Dosing;
  defaultCue: string;
  /** Demo video length in seconds. */
  videoSeconds: number;
  protocolIds: string[];
}

export interface PlanItem {
  id: string;
  exerciseId: string;
  dosing: Dosing;
  /** Form cue shown to the patient. */
  cue: string;
  /** Schedule label, e.g. "Daily" or "Mon–Sun • 1× daily". */
  schedule: string;
  /** Optional progression note shown as a badge, e.g. "+2s hold". */
  progression?: string;
  /** Latest patient-reported note for this exercise. */
  patientNote?: string;
}

export type PlanStatus = 'none' | 'draft' | 'shared';

export type ShareChannel = 'sms' | 'email' | 'qr';

export interface Plan {
  /** Clinical focus / condition, e.g. "Lumbar stabilization". */
  title: string;
  week: number;
  totalWeeks: number;
  sessionsPerDay: number;
  status: PlanStatus;
  /** True when the clinician changed the plan after it was last shared. */
  hasUnsharedChanges: boolean;
  shareChannel?: ShareChannel;
  sharedAt?: string;
  /** Message from the clinician shown at the top of the patient's plan. */
  noteForPatient: string;
  items: PlanItem[];
}

/** Status of one day in the current week. */
export type DayStatus = 'done' | 'partial' | 'pending' | 'missed';

export interface CheckIn {
  /** ISO date (yyyy-mm-dd). */
  date: string;
  /** Peak pain VAS 0–10 (5 means "5+"). */
  pain: number;
  /** Optional session feedback note from patient. */
  note?: string;
}

export interface Patient {
  id: string;
  name: string;
  /** Initials-based avatar background, one of the theme palette. */
  avatarColor: string;
  /** Short presenting condition / intake label (used when no plan exists). */
  condition: string;
  birthYear: number;
  phone: string;
  email: string;
  /** Patient-facing plan code, used for kinera.app/p/<code> links. */
  planCode: string;
  adherence: number;
  avgPain: number;
  /** Weekly average VAS, oldest first. */
  painTrend: number[];
  /** Clinical precaution banner, e.g. "Avoid loaded lumbar flexion". */
  precaution?: string;
  /** Mon..Sun status for the current week. */
  weekLog: DayStatus[];
  checkIns: CheckIn[];
  /** Completion state per day: { 'yyyy-mm-dd': [planItemId, ...] }. */
  completions: Record<string, string[]>;
  plan: Plan;
}

export interface ProtocolTemplate {
  id: string;
  code: string;
  name: string;
  nameZh: string;
  category: Exclude<CategorySpec, 'all'>;
  region: Region;
  weeks: number;
  minutesPerDay: number;
  recommendedFor?: Region[];
  exerciseIds: string[];
  defaultPainLimit: number;
}

export interface Clinician {
  name: string;
  displayName: string;
  credentials: string;
  email: string;
}

export type Session =
  | { role: 'physio'; email: string }
  | { role: 'patient'; patientId: string }
  | null;
