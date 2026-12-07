import { useId } from 'react';
import rawPoseLibrary from '../../database/nhs_pose_library.json';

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

export const POSE_MAP = rawPoseLibrary as unknown as Record<string, PosePair>;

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
