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
}

export const REGION_SPECS: SpecOption<RegionSpec>[] = [
  { id: 'all', zh: '全部部位', en: 'All Parts' },
  { id: 'cervical', zh: '頸部 / 胸椎', en: 'Neck & Upper Back' },
  { id: 'shoulder', zh: '肩關節', en: 'Shoulder' },
  { id: 'lumbar', zh: '腰背部 / 核心', en: 'Lumbar & Core' },
  { id: 'hip', zh: '髖關節', en: 'Hip' },
  { id: 'knee', zh: '膝關節', en: 'Knee' },
  { id: 'ankle', zh: '足踝及小腿', en: 'Ankle & Foot' },
  { id: 'elbow', zh: '手肘及手腕', en: 'Elbow & Wrist' },
];

export const GOAL_SPECS: SpecOption<GoalSpec>[] = [
  { id: 'all', zh: '全部類別', en: 'All Goals' },
  { id: 'mobility', zh: '伸展及活動', en: 'Mobility / Stretch' },
  { id: 'strength', zh: '肌力訓練', en: 'Strength' },
  { id: 'stability', zh: '穩定控制', en: 'Stability' },
  { id: 'balance', zh: '平衡訓練', en: 'Balance' },
];

export const FREQ_LABELS: Record<FreqKey, { zh: string; en: string }> = {
  '1x': { zh: '每日 1 次', en: '1× / day' },
  '2x': { zh: '每日 2 次', en: '2× / day' },
  '3x': { zh: '每日 3 次', en: '3× / day' },
  alt: { zh: '隔日 1 次', en: 'Alt days' },
  '3wk': { zh: '每週 3 次', en: '3× / week' },
};

export const SIDE_LABELS: Record<SideKey, { zh: string; en: string }> = {
  both: { zh: '雙側', en: 'Both sides' },
  affected: { zh: '患側', en: 'Affected side' },
  left: { zh: '左側', en: 'Left side' },
  right: { zh: '右側', en: 'Right side' },
  alt: { zh: '左右交替', en: 'Alternating' },
};

function makeEx(
  id: string,
  code: string,
  region: BilingualExercise['region'],
  goal: BilingualExercise['goal'],
  pose: string,
  nameZh: string,
  nameEn: string,
  sets: number,
  reps: number,
  holdSec: number,
  freqKey: FreqKey,
  sideKey: SideKey,
): BilingualExercise {
  return { id, code, region, goal, pose, nameZh, nameEn, sets, reps, holdSec, freqKey, sideKey };
}

export const BILINGUAL_EXERCISES: BilingualExercise[] = [
  // Cervical & Thoracic (5)
  makeEx('cerv-chin', 'CERV-01', 'cervical', 'stability', 'chin-tuck', '收下巴運動', 'Cervical Chin Tuck', 3, 10, 5, '2x', 'both'),
  makeEx('cerv-trap', 'CERV-02', 'cervical', 'mobility', 'neck-tilt', '上斜方肌伸展', 'Upper Trapezius Stretch', 2, 3, 30, '2x', 'both'),
  makeEx('cerv-rot', 'CERV-03', 'cervical', 'mobility', 'neck-rot', '頸椎左右轉動活動', 'Cervical Rotation Mobility', 2, 10, 2, '2x', 'both'),
  makeEx('cerv-thor', 'CERV-04', 'cervical', 'mobility', 'thoracic-roller', '胸椎泡沫軸伸展', 'Thoracic Roller Extension', 2, 10, 3, '1x', 'both'),
  makeEx('cerv-lev', 'CERV-05', 'cervical', 'mobility', 'neck-tilt', '提肩胛肌伸展', 'Levator Scapulae Stretch', 2, 3, 30, '2x', 'both'),

  // Shoulder (6)
  makeEx('shld-er', 'SHLD-01', 'shoulder', 'strength', 'band-er', '彈力帶肩外旋', 'Band External Rotation', 3, 12, 2, '1x', 'affected'),
  makeEx('shld-wall', 'SHLD-02', 'shoulder', 'mobility', 'wall-slide', '貼牆手臂上滑', 'Shoulder Wall Slides', 3, 10, 2, '2x', 'both'),
  makeEx('shld-row', 'SHLD-03', 'shoulder', 'strength', 'scap-row', '彈力帶肩胛後收', 'Scapular Band Row', 3, 12, 3, '1x', 'both'),
  makeEx('shld-pend', 'SHLD-04', 'shoulder', 'mobility', 'pendulum', '鐘擺運動 (Codman)', 'Pendulum Exercise', 2, 15, 0, '3x', 'affected'),
  makeEx('shld-push', 'SHLD-05', 'shoulder', 'stability', 'wall-pushup', '靠牆前鋸肌推牆', 'Wall Push-Up Plus', 3, 12, 2, '1x', 'both'),
  makeEx('shld-wand', 'SHLD-06', 'shoulder', 'mobility', 'wand-flex', '仰臥木棒前舉伸展', 'Supine Wand Flexion', 2, 10, 5, '2x', 'affected'),

  // Lumbar & Core (6)
  makeEx('lumb-bird', 'LUMB-01', 'lumbar', 'stability', 'bird-dog', '鳥狗式核心穩定', 'Bird-Dog Hold', 3, 10, 6, '1x', 'alt'),
  makeEx('lumb-bug', 'LUMB-02', 'lumbar', 'stability', 'dead-bug', '仰臥死蟲式', 'Dead Bug', 2, 8, 3, '1x', 'alt'),
  makeEx('lumb-cat', 'LUMB-03', 'lumbar', 'mobility', 'cat-cow', '貓牛式脊柱活動', 'Cat-Cow Mobility', 2, 10, 3, '2x', 'both'),
  makeEx('lumb-curl', 'LUMB-04', 'lumbar', 'stability', 'curl-up', '麥吉爾改良捲腹', 'McGill Curl-Up', 3, 6, 8, '1x', 'both'),
  makeEx('lumb-plank', 'LUMB-05', 'lumbar', 'stability', 'side-plank', '改良側平板支撐', 'Modified Side Plank', 3, 5, 10, '1x', 'both'),
  makeEx('lumb-mck', 'LUMB-06', 'lumbar', 'mobility', 'prone-pressup', '俯臥撐腰伸展 (McKenzie)', 'Prone Press-Up Extension', 2, 10, 3, '3x', 'both'),
  makeEx('lumb-k2c', 'LUMB-07', 'lumbar', 'mobility', 'knee-to-chest', '仰臥抱膝拉腰伸展', 'Single Knee-to-Chest', 2, 3, 30, '2x', 'both'),

  // Hip & Pelvis (5)
  makeEx('hip-bridge', 'HIP-01', 'hip', 'strength', 'glute-bridge', '雙腿臀橋運動', 'Glute Bridge', 3, 12, 4, '1x', 'both'),
  makeEx('hip-clam', 'HIP-02', 'hip', 'strength', 'clamshell', '側臥蚌式開合', 'Side-Lying Clamshell', 3, 15, 2, '1x', 'both'),
  makeEx('hip-flex', 'HIP-03', 'hip', 'mobility', 'hip-flexor', '單膝跪髖屈肌伸展', 'Half-Kneeling Hip Stretch', 2, 3, 30, '2x', 'both'),
  makeEx('hip-rdl', 'HIP-04', 'hip', 'strength', 'standing-rdl', '單腳羅馬尼亞硬舉', 'Single-Leg RDL Hinge', 3, 8, 3, '3wk', 'both'),
  makeEx('hip-abd', 'HIP-05', 'hip', 'strength', 'clamshell', '側臥直腿抬髖', 'Side-Lying Hip Abduction', 3, 12, 2, '1x', 'both'),

  // Knee (6)
  makeEx('knee-step', 'KNEE-01', 'knee', 'strength', 'step-down', '側向落級控制訓練', 'Lateral Step-Down', 3, 10, 3, '1x', 'both'),
  makeEx('knee-tke', 'KNEE-02', 'knee', 'strength', 'band-tke', '彈力帶終末伸膝', 'Band Terminal Knee Ext', 3, 15, 3, '2x', 'affected'),
  makeEx('knee-split', 'KNEE-03', 'knee', 'strength', 'split-squat', '靜態分腿蹲', 'Split Squat', 3, 10, 2, '3wk', 'both'),
  makeEx('knee-wsit', 'KNEE-04', 'knee', 'strength', 'wall-sit', '靠牆無影凳等長訓練', 'Wall Sit Isometric', 3, 4, 30, '1x', 'both'),
  makeEx('knee-saq', 'KNEE-05', 'knee', 'strength', 'seated-knee-ext', '坐姿伸直膝蓋訓練', 'Seated Knee Extension', 3, 12, 3, '2x', 'affected'),
  makeEx('knee-slr', 'KNEE-06', 'knee', 'strength', 'curl-up', '仰臥直腿抬高訓練', 'Straight Leg Raise', 3, 12, 3, '2x', 'affected'),

  // Ankle & Foot (4)
  makeEx('ankl-calf', 'ANKL-01', 'ankle', 'strength', 'calf-raise', '單腳提踵運動', 'Single-Leg Calf Raise', 3, 15, 2, '1x', 'both'),
  makeEx('ankl-bal', 'ANKL-02', 'ankle', 'balance', 'sl-balance', '單腳站立平衡訓練', 'Single-Leg Balance', 3, 3, 30, '2x', 'affected'),
  makeEx('ankl-stretch', 'ANKL-03', 'ankle', 'mobility', 'wall-calf-stretch', '靠牆小腿腓腸肌伸展', 'Wall Calf Stretch', 2, 3, 30, '2x', 'both'),
  makeEx('ankl-soleus', 'ANKL-04', 'ankle', 'strength', 'calf-raise', '屈膝比目魚肌提踵', 'Bent-Knee Calf Raise', 3, 15, 2, '1x', 'both'),

  // Elbow & Wrist (3)
  makeEx('elbw-ext', 'ELBW-01', 'elbow', 'strength', 'wrist-curl', '伸腕肌離心訓練 (網球肘)', 'Eccentric Wrist Ext', 3, 12, 4, '1x', 'affected'),
  makeEx('elbw-flex', 'ELBW-02', 'elbow', 'strength', 'wrist-curl', '屈腕肌離心訓練 (高爾夫球肘)', 'Eccentric Wrist Flex', 3, 12, 4, '1x', 'affected'),
  makeEx('elbw-stretch', 'ELBW-03', 'elbow', 'mobility', 'wrist-stretch', '前臂伸腕肌群伸展', 'Wrist Extensor Stretch', 2, 3, 30, '2x', 'both'),
];

export function formatAmountParts(
  sets: number,
  reps: number,
  holdSec: number,
  freqKey: FreqKey,
  sideKey: SideKey,
  lang: LangMode,
) {
  const f = FREQ_LABELS[freqKey];
  const s = SIDE_LABELS[sideKey];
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
