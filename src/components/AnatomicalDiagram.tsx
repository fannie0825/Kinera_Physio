import { useId } from 'react';

export type LangMode = 'bi' | 'zh' | 'en';

export type Pt = [number, number];

export interface PoseFrame {
  head: Pt;
  face?: 'r' | 'l' | 'f' | 'u' | 'd';
  sh: Pt;
  hip: Pt;
  armB?: [Pt, Pt, Pt];
  armF: [Pt, Pt, Pt];
  legB?: [Pt, Pt, Pt, Pt?];
  legF: [Pt, Pt, Pt, Pt?];
  prop?: 'mat' | 'chair' | 'wall' | 'step' | 'roller' | 'band-r' | 'band-l' | 'table' | 'dumbbell' | 'wand';
  arrow?: string;
  /** Optional override for spine curve (quadratic control point). */
  spineCtrl?: Pt;
}

export interface PosePair {
  start: PoseFrame;
  end: PoseFrame;
}

const standingBase = {
  sh: [84, 38] as Pt,
  hip: [84, 65] as Pt,
  legB: [[82, 65], [80, 84], [78, 102], [85, 102]] as [Pt, Pt, Pt, Pt],
  legF: [[86, 65], [86, 84], [86, 102], [93, 102]] as [Pt, Pt, Pt, Pt],
};

const sittingChair = {
  sh: [76, 40] as Pt,
  hip: [76, 68] as Pt,
  legB: [[76, 68], [98, 69], [98, 98], [105, 98]] as [Pt, Pt, Pt, Pt],
  legF: [[78, 68], [102, 70], [102, 99], [109, 99]] as [Pt, Pt, Pt, Pt],
  prop: 'chair' as const,
};

export const POSE_MAP: Record<string, PosePair> = {
  'chin-tuck': {
    start: {
      ...sittingChair,
      head: [88, 22],
      face: 'r',
      armF: [[76, 43], [78, 59], [94, 64]],
    },
    end: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [78, 59], [94, 64]],
      arrow: 'M103,22 L90,22',
    },
  },
  'neck-tilt': {
    start: {
      ...sittingChair,
      head: [78, 22],
      face: 'f',
      armB: [[66, 42], [62, 62], [64, 74]],
      armF: [[88, 42], [92, 60], [88, 72]],
    },
    end: {
      ...sittingChair,
      head: [66, 24],
      face: 'f',
      armB: [[66, 42], [62, 62], [64, 74]],
      armF: [[88, 42], [92, 30], [74, 18]],
      arrow: 'M82,14 Q68,12 60,20',
    },
  },
  'neck-rot': {
    start: {
      ...sittingChair,
      head: [76, 22],
      face: 'f',
      armF: [[78, 43], [80, 60], [95, 65]],
    },
    end: {
      ...sittingChair,
      head: [76, 22],
      face: 'l',
      armF: [[78, 43], [80, 60], [95, 65]],
      arrow: 'M90,15 Q76,10 62,16',
    },
  },
  'thoracic-roller': {
    start: {
      head: [48, 70],
      face: 'u',
      sh: [64, 74],
      hip: [104, 88],
      armF: [[64, 74], [52, 60], [46, 66]],
      legF: [[104, 88], [126, 68], [138, 98], [146, 98]],
      prop: 'roller',
    },
    end: {
      head: [42, 86],
      face: 'u',
      sh: [64, 76],
      hip: [104, 88],
      spineCtrl: [82, 72],
      armF: [[64, 76], [50, 70], [40, 82]],
      legF: [[104, 88], [126, 68], [138, 98], [146, 98]],
      prop: 'roller',
      arrow: 'M52,64 Q40,72 38,82',
    },
  },
  'band-er': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armB: [[82, 41], [80, 56], [82, 66]],
      armF: [[86, 41], [86, 57], [104, 57]],
      prop: 'band-r',
    },
    end: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armB: [[82, 41], [80, 56], [82, 66]],
      armF: [[86, 41], [86, 57], [118, 46]],
      prop: 'band-r',
      arrow: 'M106,62 Q122,56 122,44',
    },
  },
  'wall-slide': {
    start: {
      ...standingBase,
      head: [86, 21],
      face: 'r',
      sh: [84, 38],
      armF: [[86, 40], [108, 48], [116, 30]],
      prop: 'wall',
    },
    end: {
      ...standingBase,
      head: [86, 21],
      face: 'r',
      sh: [84, 38],
      armF: [[86, 40], [110, 26], [116, 12]],
      prop: 'wall',
      arrow: 'M128,44 L128,16',
    },
  },
  'scap-row': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[86, 40], [106, 41], [124, 42]],
      prop: 'band-r',
    },
    end: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[86, 40], [66, 50], [88, 50]],
      prop: 'band-r',
      arrow: 'M112,34 L76,34',
    },
  },
  pendulum: {
    start: {
      head: [98, 38],
      face: 'd',
      sh: [88, 44],
      hip: [58, 56],
      armB: [[88, 44], [106, 50], [118, 56]],
      armF: [[88, 46], [88, 66], [88, 86]],
      legF: [[58, 56], [56, 78], [56, 100], [64, 100]],
      prop: 'table',
    },
    end: {
      head: [98, 38],
      face: 'd',
      sh: [88, 44],
      hip: [58, 56],
      armB: [[88, 44], [106, 50], [118, 56]],
      armF: [[88, 46], [96, 65], [104, 83]],
      legF: [[58, 56], [56, 78], [56, 100], [64, 100]],
      prop: 'table',
      arrow: 'M76,84 Q88,92 102,84',
    },
  },
  'wall-pushup': {
    start: {
      head: [78, 22],
      face: 'r',
      sh: [74, 39],
      hip: [66, 68],
      armF: [[76, 41], [96, 41], [116, 41]],
      legF: [[66, 68], [62, 85], [58, 101], [66, 101]],
      prop: 'wall',
    },
    end: {
      head: [92, 24],
      face: 'r',
      sh: [88, 40],
      hip: [74, 68],
      armF: [[88, 42], [104, 48], [116, 41]],
      legF: [[74, 68], [66, 85], [58, 101], [66, 101]],
      prop: 'wall',
      arrow: 'M72,32 L92,32',
    },
  },
  'wand-flex': {
    start: {
      head: [40, 84],
      face: 'u',
      sh: [56, 88],
      hip: [102, 88],
      armF: [[56, 86], [76, 86], [96, 86]],
      legF: [[102, 88], [122, 68], [136, 98], [144, 98]],
      prop: 'wand',
    },
    end: {
      head: [40, 84],
      face: 'u',
      sh: [56, 88],
      hip: [102, 88],
      armF: [[56, 86], [42, 66], [30, 50]],
      legF: [[102, 88], [122, 68], [136, 98], [144, 98]],
      prop: 'wand',
      arrow: 'M86,74 Q58,42 36,48',
    },
  },
  'bird-dog': {
    start: {
      head: [44, 44],
      face: 'd',
      sh: [58, 54],
      hip: [108, 54],
      armB: [[60, 54], [60, 76], [60, 98]],
      armF: [[56, 54], [56, 76], [56, 98]],
      legB: [[110, 54], [110, 78], [110, 98], [122, 98]],
      legF: [[106, 54], [106, 78], [106, 98], [118, 98]],
      prop: 'mat',
    },
    end: {
      head: [44, 44],
      face: 'd',
      sh: [58, 54],
      hip: [108, 54],
      armB: [[60, 54], [60, 76], [60, 98]],
      armF: [[56, 54], [38, 49], [20, 46]],
      legB: [[110, 54], [110, 78], [110, 98], [122, 98]],
      legF: [[108, 54], [132, 50], [156, 48], [158, 41]],
      prop: 'mat',
      arrow: 'M34,38 L18,38 M142,40 L158,40',
    },
  },
  'dead-bug': {
    start: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [102, 88],
      armB: [[56, 86], [56, 68], [56, 50]],
      armF: [[54, 86], [54, 68], [54, 50]],
      legB: [[102, 86], [104, 62], [132, 62]],
      legF: [[100, 86], [100, 60], [128, 60]],
      prop: 'mat',
    },
    end: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [102, 88],
      armB: [[56, 86], [56, 68], [56, 50]],
      armF: [[54, 86], [36, 82], [20, 80]],
      legB: [[102, 86], [104, 62], [132, 62]],
      legF: [[102, 86], [126, 83], [150, 82], [152, 75]],
      prop: 'mat',
      arrow: 'M44,62 Q28,66 22,74 M134,68 Q146,72 150,78',
    },
  },
  'cat-cow': {
    start: {
      head: [44, 42],
      face: 'r',
      sh: [58, 54],
      hip: [108, 54],
      spineCtrl: [84, 66],
      armF: [[58, 54], [58, 76], [58, 98]],
      legF: [[108, 54], [108, 78], [108, 98], [120, 98]],
      prop: 'mat',
    },
    end: {
      head: [46, 60],
      face: 'd',
      sh: [58, 54],
      hip: [108, 54],
      spineCtrl: [84, 30],
      armF: [[58, 54], [58, 76], [58, 98]],
      legF: [[108, 54], [108, 78], [108, 98], [120, 98]],
      prop: 'mat',
      arrow: 'M84,38 L84,22',
    },
  },
  'curl-up': {
    start: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [100, 88],
      armF: [[54, 88], [76, 94], [96, 93]],
      legB: [[100, 88], [126, 92], [150, 95], [152, 88]],
      legF: [[100, 88], [116, 62], [130, 97], [138, 97]],
      prop: 'mat',
    },
    end: {
      head: [46, 68],
      face: 'r',
      sh: [60, 74],
      hip: [100, 88],
      armF: [[60, 74], [76, 94], [96, 93]],
      legB: [[100, 88], [126, 92], [150, 95], [152, 88]],
      legF: [[100, 88], [116, 62], [130, 97], [138, 97]],
      prop: 'mat',
      arrow: 'M42,74 Q44,62 52,58',
    },
  },
  'side-plank': {
    start: {
      head: [46, 66],
      face: 'f',
      sh: [60, 72],
      hip: [102, 86],
      armF: [[60, 72], [58, 95], [76, 95]],
      legF: [[102, 86], [132, 84], [118, 96]],
      prop: 'mat',
    },
    end: {
      head: [48, 50],
      face: 'f',
      sh: [60, 58],
      hip: [104, 68],
      armF: [[60, 58], [58, 95], [76, 95]],
      legF: [[104, 68], [136, 80], [118, 96]],
      prop: 'mat',
      arrow: 'M102,60 L102,44',
    },
  },
  'prone-pressup': {
    start: {
      head: [132, 82],
      face: 'd',
      sh: [116, 88],
      hip: [66, 90],
      armF: [[116, 88], [108, 96], [128, 96]],
      legF: [[66, 90], [42, 92], [20, 94], [18, 99]],
      prop: 'mat',
    },
    end: {
      head: [128, 42],
      face: 'r',
      sh: [116, 52],
      hip: [66, 88],
      spineCtrl: [94, 78],
      armF: [[116, 52], [116, 74], [118, 96]],
      legF: [[66, 88], [42, 91], [20, 94], [18, 99]],
      prop: 'mat',
      arrow: 'M122,68 L122,48',
    },
  },
  'knee-to-chest': {
    start: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [102, 88],
      armF: [[54, 86], [72, 90], [88, 90]],
      legB: [[102, 88], [128, 92], [150, 95]],
      legF: [[102, 88], [118, 64], [132, 96], [139, 96]],
      prop: 'mat',
    },
    end: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [102, 88],
      armF: [[54, 86], [70, 68], [86, 56]],
      legB: [[102, 88], [128, 92], [150, 95]],
      legF: [[102, 88], [82, 56], [104, 68]],
      prop: 'mat',
      arrow: 'M106,56 Q90,48 78,54',
    },
  },
  'glute-bridge': {
    start: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [100, 88],
      armF: [[54, 88], [76, 94], [96, 94]],
      legF: [[100, 88], [118, 60], [132, 97], [140, 97]],
      prop: 'mat',
    },
    end: {
      head: [38, 84],
      face: 'u',
      sh: [54, 88],
      hip: [98, 62],
      armF: [[54, 88], [76, 94], [96, 94]],
      legF: [[98, 62], [120, 60], [132, 97], [140, 97]],
      prop: 'mat',
      arrow: 'M98,54 L98,36',
    },
  },
  clamshell: {
    start: {
      head: [42, 76],
      face: 'f',
      sh: [56, 80],
      hip: [98, 82],
      armF: [[56, 80], [42, 68], [46, 76]],
      legB: [[98, 82], [124, 83], [108, 95]],
      legF: [[98, 80], [124, 81], [108, 94]],
      prop: 'mat',
    },
    end: {
      head: [42, 76],
      face: 'f',
      sh: [56, 80],
      hip: [98, 82],
      armF: [[56, 80], [42, 68], [46, 76]],
      legB: [[98, 82], [124, 83], [108, 95]],
      legF: [[98, 80], [118, 56], [108, 94]],
      prop: 'mat',
      arrow: 'M126,74 Q128,58 116,52',
    },
  },
  'hip-flexor': {
    start: {
      head: [78, 22],
      face: 'r',
      sh: [78, 38],
      hip: [78, 64],
      armF: [[78, 41], [82, 54], [78, 62]],
      legB: [[78, 64], [74, 96], [56, 96]],
      legF: [[78, 64], [106, 66], [106, 98], [114, 98]],
      prop: 'mat',
    },
    end: {
      head: [92, 22],
      face: 'r',
      sh: [92, 38],
      hip: [92, 64],
      armF: [[92, 41], [96, 54], [92, 62]],
      legB: [[92, 64], [72, 96], [54, 96]],
      legF: [[92, 64], [116, 65], [116, 98], [124, 98]],
      prop: 'mat',
      arrow: 'M78,48 L96,48',
    },
  },
  'standing-rdl': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[84, 41], [86, 58], [88, 72]],
    },
    end: {
      head: [128, 46],
      face: 'd',
      sh: [116, 52],
      hip: [78, 60],
      armF: [[116, 52], [114, 70], [112, 86]],
      legB: [[78, 60], [56, 58], [34, 56]],
      legF: [[78, 60], [80, 81], [80, 102], [88, 102]],
      arrow: 'M98,28 Q120,30 128,42',
    },
  },
  'step-down': {
    start: {
      head: [78, 18],
      face: 'r',
      sh: [78, 34],
      hip: [78, 58],
      armF: [[78, 38], [86, 50], [78, 56]],
      legB: [[76, 58], [76, 72], [76, 84], [84, 84]],
      legF: [[82, 58], [88, 70], [92, 84]],
      prop: 'step',
    },
    end: {
      head: [80, 28],
      face: 'r',
      sh: [78, 42],
      hip: [74, 65],
      armF: [[78, 45], [86, 55], [78, 62]],
      legB: [[74, 65], [82, 74], [76, 84], [84, 84]],
      legF: [[76, 65], [90, 82], [96, 101], [103, 101]],
      prop: 'step',
      arrow: 'M102,78 L102,96',
    },
  },
  'band-tke': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[84, 41], [82, 56], [84, 68]],
      legF: [[86, 65], [98, 82], [90, 102], [98, 102]],
      prop: 'band-l',
    },
    end: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[84, 41], [82, 56], [84, 68]],
      legF: [[86, 65], [86, 84], [86, 102], [94, 102]],
      prop: 'band-l',
      arrow: 'M102,82 L88,82',
    },
  },
  'split-squat': {
    start: {
      head: [84, 20],
      face: 'r',
      sh: [84, 36],
      hip: [84, 62],
      armF: [[84, 40], [88, 52], [84, 60]],
      legB: [[82, 62], [68, 80], [58, 98], [64, 101]],
      legF: [[86, 62], [102, 80], [104, 102], [112, 102]],
    },
    end: {
      head: [84, 32],
      face: 'r',
      sh: [84, 48],
      hip: [84, 72],
      armF: [[84, 52], [88, 62], [84, 70]],
      legB: [[82, 72], [68, 94], [54, 98], [58, 102]],
      legF: [[86, 72], [110, 74], [110, 102], [118, 102]],
      arrow: 'M68,26 L68,46',
    },
  },
  'wall-sit': {
    start: {
      head: [74, 21],
      face: 'r',
      sh: [72, 38],
      hip: [72, 66],
      armF: [[72, 42], [74, 56], [76, 68]],
      legF: [[74, 66], [80, 84], [84, 102], [92, 102]],
      prop: 'wall',
    },
    end: {
      head: [74, 42],
      face: 'r',
      sh: [72, 56],
      hip: [72, 78],
      armF: [[72, 60], [74, 72], [78, 80]],
      legF: [[74, 78], [98, 78], [98, 102], [106, 102]],
      prop: 'wall',
      arrow: 'M86,38 L86,60',
    },
  },
  'seated-knee-ext': {
    start: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [78, 59], [92, 65]],
    },
    end: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [78, 59], [92, 65]],
      legF: [[78, 68], [102, 68], [128, 68], [130, 61]],
      arrow: 'M106,92 Q126,86 130,72',
    },
  },
  'calf-raise': {
    start: {
      ...standingBase,
      head: [84, 22],
      face: 'r',
      armF: [[86, 40], [102, 42], [116, 42]],
      prop: 'wall',
    },
    end: {
      head: [84, 16],
      face: 'r',
      sh: [84, 32],
      hip: [84, 59],
      armF: [[86, 34], [102, 38], [116, 38]],
      legB: [[82, 59], [80, 78], [80, 94], [88, 102]],
      legF: [[86, 59], [86, 78], [86, 94], [93, 102]],
      prop: 'wall',
      arrow: 'M68,38 L68,20',
    },
  },
  'wall-calf-stretch': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'r',
      armF: [[86, 40], [102, 42], [116, 42]],
      prop: 'wall',
    },
    end: {
      head: [96, 25],
      face: 'r',
      sh: [92, 40],
      hip: [80, 66],
      armF: [[92, 42], [104, 44], [116, 44]],
      legB: [[80, 66], [66, 84], [54, 102], [62, 102]],
      legF: [[82, 66], [98, 82], [98, 102], [106, 102]],
      prop: 'wall',
      arrow: 'M78,34 L94,38',
    },
  },
  'sl-balance': {
    start: {
      ...standingBase,
      head: [84, 21],
      face: 'f',
      armB: [[70, 40], [64, 56], [62, 70]],
      armF: [[98, 40], [104, 56], [106, 70]],
    },
    end: {
      head: [84, 21],
      face: 'f',
      sh: [84, 38],
      hip: [84, 65],
      armB: [[70, 40], [54, 44], [40, 44]],
      armF: [[98, 40], [114, 44], [128, 44]],
      legB: [[78, 65], [64, 76], [64, 92], [58, 94]],
      legF: [[88, 65], [88, 84], [88, 102], [95, 102]],
      arrow: 'M52,80 Q54,68 62,64',
    },
  },
  'wrist-curl': {
    start: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [88, 62], [114, 54]],
      prop: 'dumbbell',
    },
    end: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [88, 62], [114, 70]],
      prop: 'dumbbell',
      arrow: 'M126,50 L126,72',
    },
  },
  'wrist-stretch': {
    start: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armF: [[76, 43], [96, 44], [114, 44]],
    },
    end: {
      ...sittingChair,
      head: [76, 22],
      face: 'r',
      armB: [[74, 43], [94, 50], [114, 52]],
      armF: [[76, 43], [96, 44], [114, 54]],
      arrow: 'M122,38 Q126,48 120,58',
    },
  },
};

function renderProp(prop: PoseFrame['prop'], f: PoseFrame) {
  switch (prop) {
    case 'chair':
      return (
        <g stroke="#94A3B8" strokeWidth="2.2" fill="none" strokeLinecap="round">
          <line x1="58" y1="36" x2="58" y2="99" />
          <line x1="58" y1="73" x2="90" y2="73" />
          <line x1="88" y1="73" x2="88" y2="99" />
        </g>
      );
    case 'wall':
      return <line x1="118" y1="10" x2="118" y2="103" stroke="#94A3B8" strokeWidth="3.5" />;
    case 'step':
      return (
        <rect
          x="48"
          y="85"
          width="42"
          height="17"
          rx="2"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1.5"
        />
      );
    case 'roller':
      return (
        <circle
          cx="80"
          cy="91"
          r="7.5"
          fill="#CCFBF1"
          stroke="#0D9488"
          strokeWidth="2"
        />
      );
    case 'table':
      return (
        <g stroke="#94A3B8" strokeWidth="2" fill="#F1F5F9">
          <rect x="112" y="56" width="28" height="45" rx="2" />
        </g>
      );
    case 'band-r':
      return (
        <line
          x1={f.armF[2][0]}
          y1={f.armF[2][1]}
          x2="150"
          y2={f.armF[2][1] + 2}
          stroke="#0D9488"
          strokeWidth="2.2"
          strokeDasharray="3 3"
        />
      );
    case 'band-l':
      return (
        <line
          x1="24"
          y1="82"
          x2={f.legF[1][0]}
          y2={f.legF[1][1]}
          stroke="#0D9488"
          strokeWidth="2.2"
          strokeDasharray="3 3"
        />
      );
    case 'wand':
      return (
        <line
          x1={f.armF[2][0] - 8}
          y1={f.armF[2][1] + 6}
          x2={f.armF[2][0] + 10}
          y2={f.armF[2][1] - 8}
          stroke="#64748B"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      );
    case 'dumbbell':
      return (
        <g>
          <rect x="82" y="66" width="24" height="8" rx="2" fill="#E2E8F0" />
          <circle cx={f.armF[2][0] + 2} cy={f.armF[2][1]} r="5" fill="#0D9488" />
        </g>
      );
    default:
      return null;
  }
}

function MannequinSvg({ frame, isEnd, uid }: { frame: PoseFrame; isEnd: boolean; uid: string }) {
  const cTorso = '#1E40AF';
  const cDistal = '#0D9488';
  const cBack = '#94A3B8';
  const [hx, hy] = frame.head;
  const [sx, sy] = frame.sh;
  const [px, py] = frame.hip;

  const spineD = frame.spineCtrl
    ? `M${sx},${sy} Q${frame.spineCtrl[0]},${frame.spineCtrl[1]} ${px},${py}`
    : `M${sx},${sy} L${px},${py}`;

  const neckX = sx + (hx - sx) * 0.35;
  const neckY = sy + (hy - sy) * 0.35;

  const faceDx = frame.face === 'r' ? 8 : frame.face === 'l' ? -8 : 0;
  const faceDy = frame.face === 'u' ? -8 : frame.face === 'd' ? 8 : 0;

  return (
    <svg viewBox="0 0 180 112" className="block h-full w-full" aria-hidden="true">
      <defs>
        <marker
          id={uid}
          markerWidth="6"
          markerHeight="6"
          refX="4"
          refY="3"
          orient="auto">
          <path d="M0,0.5 L5,3 L0,5.5 Z" fill="#0D9488" />
        </marker>
      </defs>

      {/* Clinical floor / mat line */}
      <line
        x1="14"
        y1="102"
        x2="166"
        y2="102"
        stroke={frame.prop === 'mat' ? '#94A3B8' : '#CBD5E1'}
        strokeWidth={frame.prop === 'mat' ? '2.5' : '1.5'}
        strokeDasharray={frame.prop === 'mat' ? undefined : '3 3'}
      />

      {renderProp(frame.prop, frame)}

      {/* Back leg & back arm for anatomical depth */}
      {frame.legB ? (
        <g stroke={cBack} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline
            points={`${frame.legB[0][0]},${frame.legB[0][1]} ${frame.legB[1][0]},${frame.legB[1][1]} ${frame.legB[2][0]},${frame.legB[2][1]}${
              frame.legB[3] ? ` ${frame.legB[3][0]},${frame.legB[3][1]}` : ''
            }`}
            strokeWidth="5.5"
          />
        </g>
      ) : null}

      {frame.armB ? (
        <g stroke={cBack} strokeLinecap="round" strokeLinejoin="round" fill="none">
          <polyline
            points={`${frame.armB[0][0]},${frame.armB[0][1]} ${frame.armB[1][0]},${frame.armB[1][1]} ${frame.armB[2][0]},${frame.armB[2][1]}`}
            strokeWidth="4.5"
          />
          <circle cx={frame.armB[2][0]} cy={frame.armB[2][1]} r="2.8" fill={cBack} />
        </g>
      ) : null}

      {/* Neck & Contoured Torso */}
      <line x1={sx} y1={sy} x2={neckX} y2={neckY} stroke={cTorso} strokeWidth="5.5" strokeLinecap="round" />
      <path d={spineD} fill="none" stroke={cTorso} strokeWidth="10.5" strokeLinecap="round" />
      <circle cx={px} cy={py} r="5.5" fill={cTorso} />

      {/* Head with subtle face direction marker */}
      <circle cx={hx} cy={hy} r="8.2" fill="#E8EEFF" stroke={cTorso} strokeWidth="2.8" />
      {faceDx !== 0 || faceDy !== 0 ? (
        <line
          x1={hx + faceDx * 0.7}
          y1={hy + faceDy * 0.7}
          x2={hx + faceDx * 1.15}
          y2={hy + faceDy * 1.15}
          stroke={cTorso}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : null}

      {/* Front Leg (Upper thigh Cobalt, Lower leg Mineral Teal) */}
      <line
        x1={frame.legF[0][0]}
        y1={frame.legF[0][1]}
        x2={frame.legF[1][0]}
        y2={frame.legF[1][1]}
        stroke={cTorso}
        strokeWidth="6.2"
        strokeLinecap="round"
      />
      <polyline
        points={`${frame.legF[1][0]},${frame.legF[1][1]} ${frame.legF[2][0]},${frame.legF[2][1]}${
          frame.legF[3] ? ` ${frame.legF[3][0]},${frame.legF[3][1]}` : ''
        }`}
        fill="none"
        stroke={cDistal}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={frame.legF[1][0]} cy={frame.legF[1][1]} r="3" fill="#FFFFFF" stroke={cTorso} strokeWidth="1.5" />

      {/* Front Arm (Upper arm Cobalt, Forearm Mineral Teal) */}
      <line
        x1={frame.armF[0][0]}
        y1={frame.armF[0][1]}
        x2={frame.armF[1][0]}
        y2={frame.armF[1][1]}
        stroke={cTorso}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <line
        x1={frame.armF[1][0]}
        y1={frame.armF[1][1]}
        x2={frame.armF[2][0]}
        y2={frame.armF[2][1]}
        stroke={cDistal}
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <circle cx={frame.armF[1][0]} cy={frame.armF[1][1]} r="2.6" fill="#FFFFFF" stroke={cTorso} strokeWidth="1.4" />
      <circle cx={frame.armF[2][0]} cy={frame.armF[2][1]} r="3.2" fill={cDistal} />

      {/* Movement arrow in END frame */}
      {isEnd && frame.arrow ? (
        <path
          d={frame.arrow}
          fill="none"
          stroke={cDistal}
          strokeWidth="2.3"
          strokeLinecap="round"
          markerEnd={`url(#${uid})`}
        />
      ) : null}
    </svg>
  );
}

export interface AnatomicalDiagramProps {
  pose: string;
  lang: LangMode;
  heightClass?: string;
}

export function AnatomicalDiagram({ pose, lang, heightClass = 'h-28' }: AnatomicalDiagramProps) {
  const uid = useId().replace(/:/g, '');
  const pair = POSE_MAP[pose] ?? POSE_MAP['bird-dog'];
  const startLabel = lang === 'en' ? 'START' : lang === 'zh' ? '起始' : '起始 START';
  const endLabel = lang === 'en' ? 'END' : lang === 'zh' ? '終點' : '終點 END';

  return (
    <div className="grid grid-cols-[1fr_20px_1fr] items-center overflow-hidden rounded-md border border-outline-variant/60 bg-[#F8FAFF]">
      <div className={`relative ${heightClass}`}>
        <MannequinSvg frame={pair.start} isEnd={false} uid={`arr-${uid}-s`} />
        <span className="absolute left-1.5 top-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-on-surface-variant">
          {startLabel}
        </span>
      </div>
      <div className="text-center text-xs font-bold text-accent">→</div>
      <div className={`relative border-l border-dashed border-outline-variant/70 ${heightClass}`}>
        <MannequinSvg frame={pair.end} isEnd={true} uid={`arr-${uid}-e`} />
        <span className="absolute left-1.5 top-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-secondary">
          {endLabel}
        </span>
      </div>
    </div>
  );
}
