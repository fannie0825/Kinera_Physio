import { DEFAULT_EXERCISE_DATABASE, type BilingualExercise, type CategorySpec, type GoalSpec, type RegionSpec } from './exerciseCatalog';
import type {
  Clinician,
  Dosing,
  Exercise,
  GoalTag,
  Patient,
  ProtocolTemplate,
  Region,
  SpecialtyTag,
  TimeMode,
} from './types';

export const CLINICIAN: Clinician = {
  name: 'Maya Lin',
  displayName: 'Dr. Maya Lin',
  credentials: 'PT',
  email: 'maya.lin@kineraphysio.com',
};

const REGION_LABEL: Record<Exclude<RegionSpec, 'all'>, Region> = {
  cervical: 'Cervical',
  shoulder: 'Shoulder',
  elbow: 'Elbow & Hand',
  lumbar: 'Lumbar',
  hip: 'Hip',
  knee: 'Knee',
  ankle: 'Ankle & Foot',
};

const GOAL_LABEL: Record<Exclude<GoalSpec, 'all'>, GoalTag> = {
  mobility: 'Mobility',
  strength: 'Strength',
  stability: 'Stability',
  balance: 'Balance',
};

const SPECIALTY_LABEL: Record<Exclude<CategorySpec, 'all'>, SpecialtyTag> = {
  msk: 'MSK & pain',
  sports: 'Sports therapy',
  postop: 'Post-op & joint',
  'neuro-hand': 'Hand, nerve & senior',
};

interface ExerciseOverride {
  summary: string;
  cue: string;
  painLimit?: number;
  timeMode?: TimeMode;
  videoSeconds?: number;
}

const OVERRIDES: Record<string, ExerciseOverride> = {
  'cerv-chin': {
    summary: 'Deep neck flexors • Seated or supine',
    cue: 'Nod gently as if making a double chin; avoid lifting the chin.',
    videoSeconds: 31,
  },
  'cerv-tilt': {
    summary: 'Lateral neck stretch • Seated',
    cue: 'Anchor the opposite hand under the chair; guide ear toward shoulder.',
    videoSeconds: 29,
  },
  'cerv-thor': {
    summary: 'Upper back mobility • Foam roller',
    cue: 'Support the head; extend over the roller, not the low back.',
    videoSeconds: 37,
  },
  'shld-er': {
    summary: 'Rotator cuff • Elbow at side',
    cue: 'Tuck a towel under the elbow; rotate outward without leaning back.',
    painLimit: 2,
    videoSeconds: 34,
  },
  'shld-wall': {
    summary: 'Upward rotation • Standing at wall',
    cue: 'Keep forearms on the wall; slide up without shrugging.',
    painLimit: 2,
    timeMode: 'tempo',
    videoSeconds: 36,
  },
  'shld-row': {
    summary: 'Mid-trap activation • Standing',
    cue: 'Squeeze shoulder blades down and back; keep neck relaxed.',
    videoSeconds: 32,
  },
  'shld-push': {
    summary: 'Serratus anterior • Standing at wall',
    cue: 'Keep elbows straight; let shoulder blades glide together, then press apart.',
    painLimit: 2,
    videoSeconds: 30,
  },
  'sport-prone-yt': {
    summary: 'Lower trap & rhomboids • Prone',
    cue: 'Thumbs up; lift from the shoulder blades, not the neck.',
    painLimit: 2,
    videoSeconds: 44,
  },
  'lumb-bird': {
    summary: 'Lumbar anti-rotation • Quadruped',
    cue: 'Brace core before lifting; keep pelvis level.',
    videoSeconds: 45,
  },
  'lumb-bug': {
    summary: 'Deep anterior core • Supine',
    cue: 'Press low back gently into the mat on each exhale.',
    timeMode: 'tempo',
    videoSeconds: 52,
  },
  'lumb-cat': {
    summary: 'Gentle flexion/extension • Pain-free range',
    cue: 'Move slowly with steady breathing.',
    videoSeconds: 35,
  },
  'lumb-plank': {
    summary: 'Lateral core endurance • Knees bent',
    cue: 'Stack hips; keep a straight line from knee to shoulder.',
    videoSeconds: 42,
  },
  'sport-antirot-press': {
    summary: 'Anti-rotation core • Half-kneeling',
    cue: 'Press straight out; resist rotation through the trunk.',
    videoSeconds: 36,
  },
  'sport-curl-up': {
    summary: 'Neutral-spine flexor endurance • Supine',
    cue: 'Hands under lumbar curve; lift head and shoulders as one unit.',
    videoSeconds: 40,
  },
  'hip-bridge': {
    summary: 'Posterior chain • Supine',
    cue: 'Drive through heels; avoid rib flare at the top.',
    painLimit: 2,
    videoSeconds: 38,
  },
  'hip-clam': {
    summary: 'Glute med activation • Side-lying',
    cue: 'Keep heels together; avoid rolling the pelvis backward.',
    painLimit: 2,
    videoSeconds: 30,
  },
  'hip-flex': {
    summary: 'Anterior hip length • Half-kneeling',
    cue: 'Tuck pelvis under before shifting gently forward.',
    painLimit: 2,
    videoSeconds: 28,
  },
  'sport-hip-9090': {
    summary: 'Hip rotation • Seated',
    cue: 'Stay tall through the spine; rotate smoothly from the hips.',
    timeMode: 'tempo',
    videoSeconds: 33,
  },
  'hip-rdl': {
    summary: 'Posterior chain • Single-leg balance',
    cue: 'Hinge at the hip; keep pelvis square to the floor.',
    timeMode: 'tempo',
    videoSeconds: 47,
  },
  'knee-step': {
    summary: 'Eccentric quad control • Step',
    cue: 'Track knee over second toe; lower slowly with control.',
    timeMode: 'tempo',
    videoSeconds: 41,
  },
  'knee-split': {
    summary: 'Quad & glute strength • Staggered stance',
    cue: 'Drop the back knee straight down; keep front heel planted.',
    timeMode: 'tempo',
    videoSeconds: 39,
  },
  'sport-a-skip': {
    summary: 'Running mechanics • Plyometric',
    cue: 'Land under the hips; keep contacts quick and quiet.',
    painLimit: 2,
    videoSeconds: 25,
  },
  'ankl-calf': {
    summary: 'Calf capacity • Standing',
    cue: 'Rise tall over the big toe; lower steadily over 3 seconds.',
    videoSeconds: 27,
  },
};

function defaultCueFor(ex: BilingualExercise): string {
  switch (ex.goal) {
    case 'mobility':
      return 'Move smoothly within a comfortable range; breathe steadily without forcing.';
    case 'strength':
      return 'Control both the lifting and lowering phases; keep pain within your limit.';
    case 'stability':
      return 'Brace gently before moving; keep your trunk and nearby joints steady.';
    case 'balance':
      return 'Keep eyes forward, soften the stance knee, and use light support if needed.';
  }
}

function defaultSummaryFor(ex: BilingualExercise): string {
  const goalDesc: Record<Exclude<GoalSpec, 'all'>, string> = {
    mobility: 'Controlled range & stretch',
    strength: 'Progressive load control',
    stability: 'Joint & trunk control',
    balance: 'Balance & landing control',
  };
  return `${goalDesc[ex.goal]} • ${SPECIALTY_LABEL[ex.category]}`;
}

export const EXERCISES: Exercise[] = DEFAULT_EXERCISE_DATABASE.exercises.map((ex) => {
  const ov = OVERRIDES[ex.id];
  const region = REGION_LABEL[ex.region];
  const goal = GOAL_LABEL[ex.goal];
  const specialty = SPECIALTY_LABEL[ex.category];
  const defaultPain = ex.category === 'postop' || ex.category === 'neuro-hand' ? 2 : 3;
  const dosing: Dosing = {
    sets: ex.sets,
    reps: ex.reps,
    seconds: ex.holdSec,
    timeMode: ov?.timeMode ?? (ex.holdSec > 0 ? 'hold' : 'tempo'),
    painLimit: ov?.painLimit ?? defaultPain,
  };
  return {
    id: ex.id,
    code: ex.code,
    name: ex.nameEn,
    nameZh: ex.nameZh,
    pose: ex.pose,
    category: ex.category,
    region,
    goal,
    tags: [region, goal, specialty],
    summary: ov?.summary ?? defaultSummaryFor(ex),
    defaultDosing: dosing,
    defaultCue: ov?.cue ?? defaultCueFor(ex),
    videoSeconds: ov?.videoSeconds ?? Math.max(25, Math.min(60, 24 + ex.holdSec)),
    protocolIds: ex.protocolIds,
  };
});

const exLookup = new Map(EXERCISES.map((e) => [e.id, e]));

function calcProtocolMinutes(exerciseIds: string[]): number {
  const totalSec = exerciseIds.reduce((sum, eid) => {
    const ex = exLookup.get(eid);
    if (!ex) return sum;
    const perRep = 3 + (ex.defaultDosing.seconds || 0);
    const work = ex.defaultDosing.sets * ex.defaultDosing.reps * perRep;
    const rest = Math.max(0, ex.defaultDosing.sets - 1) * 45;
    return sum + work + rest;
  }, 0);
  return Math.max(5, Math.round(totalSec / 60));
}

export const TEMPLATES: ProtocolTemplate[] = DEFAULT_EXERCISE_DATABASE.protocols.map((p) => {
  const region = REGION_LABEL[p.region];
  const defaultPainLimit =
    p.category === 'postop' || p.category === 'neuro-hand' || p.id === 'rotator-cuff' ? 2 : 3;
  return {
    id: p.id,
    code: p.code,
    name: p.nameEn,
    nameZh: p.nameZh,
    category: p.category,
    region,
    weeks: p.category === 'sports' ? 6 : 4,
    minutesPerDay: calcProtocolMinutes(p.exerciseIds),
    recommendedFor: [region],
    exerciseIds: p.exerciseIds,
    defaultPainLimit,
  };
});

const d = (
  sets: number,
  reps: number,
  seconds: number,
  painLimit: number,
  timeMode: TimeMode = 'hold',
): Dosing => ({
  sets,
  reps,
  seconds,
  painLimit,
  timeMode,
});

const NOTE_ELENA =
  'Hi Elena, here is your Week 3 plan. Focus on slow breathing during bird-dog holds and keep any discomfort at or below 2/10.';

export function createSeedPatients(): Patient[] {
  return [
    {
      id: 'elena-chan',
      name: 'Elena Chan',
      avatarColor: '#1E40AF',
      condition: 'Lumbar stabilization',
      birthYear: 1988,
      phone: '+852 9234 8910',
      email: 'elena.chan@example.com',
      planCode: 'elena-w3',
      adherence: 86,
      avgPain: 2,
      painTrend: [5, 3.5, 2],
      precaution: 'Avoid loaded lumbar flexion',
      weekLog: ['done', 'done', 'done', 'done', 'done', 'partial', 'pending'],
      checkIns: [],
      completions: {},
      plan: {
        title: 'Lumbar stabilization',
        week: 3,
        totalWeeks: 6,
        sessionsPerDay: 1,
        status: 'shared',
        hasUnsharedChanges: false,
        shareChannel: 'sms',
        sharedAt: '2026-11-30T09:00:00.000Z',
        noteForPatient: NOTE_ELENA,
        items: [
          {
            id: 'elena-1',
            exerciseId: 'lumb-bird',
            dosing: d(3, 10, 6, 3),
            cue: 'Brace core before lifting; keep pelvis level.',
            schedule: 'Mon–Sun • 1× daily',
            progression: '+2s hold',
            patientNote: 'Felt steady on left side today (VAS 2/10).',
          },
          {
            id: 'elena-2',
            exerciseId: 'hip-bridge',
            dosing: d(3, 12, 4, 2),
            cue: 'Drive through heels; avoid rib flare at the top.',
            schedule: 'Daily',
          },
          {
            id: 'elena-3',
            exerciseId: 'lumb-bug',
            dosing: d(2, 8, 3, 3, 'tempo'),
            cue: 'Press low back gently into the mat on each exhale.',
            schedule: 'Daily',
          },
        ],
      },
    },
    {
      id: 'marcus-vance',
      name: 'Marcus Vance',
      avatarColor: '#006A61',
      condition: 'ACL return to run',
      birthYear: 1994,
      phone: '+852 9610 4471',
      email: 'marcus.vance@example.com',
      planCode: 'marcus-w8',
      adherence: 92,
      avgPain: 1,
      painTrend: [4, 3, 3, 2, 2, 1, 1, 1],
      precaution: 'No cutting or pivoting drills yet',
      weekLog: ['done', 'done', 'missed', 'done', 'done', 'pending', 'pending'],
      checkIns: [],
      completions: {},
      plan: {
        title: 'ACL return to run',
        week: 8,
        totalWeeks: 12,
        sessionsPerDay: 1,
        status: 'draft',
        hasUnsharedChanges: true,
        noteForPatient:
          'Hi Marcus, Week 8 adds A-skips. Keep landings quiet and stop if knee pain rises above 3/10.',
        items: [
          {
            id: 'marcus-1',
            exerciseId: 'knee-step',
            dosing: d(3, 10, 3, 3, 'tempo'),
            cue: 'Track knee over second toe; lower slowly with control.',
            schedule: 'Daily',
          },
          {
            id: 'marcus-2',
            exerciseId: 'hip-rdl',
            dosing: d(3, 8, 3, 3, 'tempo'),
            cue: 'Hinge at the hip; keep pelvis square to the floor.',
            schedule: 'Daily',
          },
          {
            id: 'marcus-3',
            exerciseId: 'knee-split',
            dosing: d(3, 10, 2, 3, 'tempo'),
            cue: 'Drop the back knee straight down; keep front heel planted.',
            schedule: 'Mon • Wed • Fri',
          },
          {
            id: 'marcus-4',
            exerciseId: 'ankl-calf',
            dosing: d(3, 15, 2, 3),
            cue: 'Rise tall over the big toe; lower steadily over 3 seconds.',
            schedule: 'Daily',
          },
          {
            id: 'marcus-5',
            exerciseId: 'sport-a-skip',
            dosing: d(3, 16, 0, 2),
            cue: 'Land under the hips; keep contacts quick and quiet.',
            schedule: 'Tue • Thu • Sat',
            progression: 'New',
          },
        ],
      },
    },
    {
      id: 'priya-nair',
      name: 'Priya Nair',
      avatarColor: '#872D00',
      condition: 'Rotator cuff phase 2',
      birthYear: 1979,
      phone: '+852 9382 1190',
      email: 'priya.nair@example.com',
      planCode: 'priya-w4',
      adherence: 74,
      avgPain: 3,
      painTrend: [6, 5, 4, 3],
      precaution: 'No overhead loading above 90°',
      weekLog: ['done', 'missed', 'done', 'partial', 'done', 'pending', 'pending'],
      checkIns: [],
      completions: {},
      plan: {
        title: 'Rotator cuff phase 2',
        week: 4,
        totalWeeks: 4,
        sessionsPerDay: 1,
        status: 'shared',
        hasUnsharedChanges: false,
        shareChannel: 'email',
        sharedAt: '2026-11-28T15:30:00.000Z',
        noteForPatient:
          'Hi Priya, last week of phase 2. Keep the band light and stop if shoulder pain goes above 2/10.',
        items: [
          {
            id: 'priya-1',
            exerciseId: 'shld-er',
            dosing: d(3, 12, 2, 2),
            cue: 'Tuck a towel under the elbow; rotate outward without leaning back.',
            schedule: 'Daily',
          },
          {
            id: 'priya-2',
            exerciseId: 'shld-wall',
            dosing: d(3, 10, 2, 2, 'tempo'),
            cue: 'Keep forearms on the wall; slide up without shrugging.',
            schedule: 'Daily',
          },
          {
            id: 'priya-3',
            exerciseId: 'sport-prone-yt',
            dosing: d(2, 10, 3, 2),
            cue: 'Thumbs up; lift from the shoulder blades, not the neck.',
            schedule: 'Mon • Wed • Fri',
          },
          {
            id: 'priya-4',
            exerciseId: 'shld-push',
            dosing: d(3, 12, 1, 2),
            cue: 'Keep elbows straight; let shoulder blades glide together, then press apart.',
            schedule: 'Daily',
          },
        ],
      },
    },
    {
      id: 'david-kowalski',
      name: 'David Kowalski',
      avatarColor: '#444653',
      condition: 'Cervical mobility',
      birthYear: 1971,
      phone: '+852 9907 3324',
      email: 'david.kowalski@example.com',
      planCode: 'david-w1',
      adherence: 0,
      avgPain: 4,
      painTrend: [4],
      weekLog: ['pending', 'pending', 'pending', 'pending', 'pending', 'pending', 'pending'],
      checkIns: [],
      completions: {},
      plan: {
        title: 'Cervical mobility',
        week: 1,
        totalWeeks: 4,
        sessionsPerDay: 1,
        status: 'none',
        hasUnsharedChanges: false,
        noteForPatient: '',
        items: [],
      },
    },
  ];
}
