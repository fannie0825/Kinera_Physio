import { useId } from 'react';
import rawPoseLibrary from '../../database/pose_library.json';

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
  prop?:
    | 'mat'
    | 'chair'
    | 'wall'
    | 'step'
    | 'roller'
    | 'band-r'
    | 'band-l'
    | 'table'
    | 'dumbbell'
    | 'chair-dumbbell'
    | 'chair-ball'
    | 'chair-towel'
    | 'bench'
    | 'box'
    | 'slider'
    | 'anchor'
    | 'loop'
    | 'strap'
    | 'band-foot'
    | 'wand';
  /** Optional hand glyph drawn at the front hand (hand, wrist & nerve-glide exercises). */
  hand?: 'open' | 'fist' | 'pinch';
  arrow?: string;
  /** Optional override for spine curve (quadratic control point). */
  spineCtrl?: Pt;
}

export interface PosePair {
  start: PoseFrame;
  end: PoseFrame;
}

export const POSE_MAP = rawPoseLibrary as unknown as Record<string, PosePair>;

function capsulePath(a: Pt, b: Pt, r1: number, r2: number): string {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 0.5) {
    const r = Math.max(r1, r2);
    return `M${(a[0] - r).toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 1 0 ${(a[0] + r).toFixed(1)},${a[1].toFixed(1)} A${r},${r} 0 1 0 ${(a[0] - r).toFixed(1)},${a[1].toFixed(1)} Z`;
  }
  const nx = -dy / len;
  const ny = dx / len;
  const p1x = (a[0] + nx * r1).toFixed(1);
  const p1y = (a[1] + ny * r1).toFixed(1);
  const p2x = (b[0] + nx * r2).toFixed(1);
  const p2y = (b[1] + ny * r2).toFixed(1);
  const p3x = (b[0] - nx * r2).toFixed(1);
  const p3y = (b[1] - ny * r2).toFixed(1);
  const p4x = (a[0] - nx * r1).toFixed(1);
  const p4y = (a[1] - ny * r1).toFixed(1);
  return `M${p1x},${p1y} L${p2x},${p2y} A${r2},${r2} 0 0 0 ${p3x},${p3y} L${p4x},${p4y} A${r1},${r1} 0 0 0 ${p1x},${p1y} Z`;
}

function renderChairSvg() {
  return (
    <g stroke="#94A3B8" strokeWidth="2.1" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <line x1="57" y1="36" x2="57" y2="99" />
      <line x1="57" y1="73" x2="90" y2="73" />
      <line x1="88" y1="73" x2="88" y2="99" />
      <line x1="57" y1="39" x2="62" y2="39" strokeWidth="3" />
    </g>
  );
}

function renderProp(prop: PoseFrame['prop'], f: PoseFrame) {
  switch (prop) {
    case 'chair':
      return renderChairSvg();
    case 'chair-dumbbell':
      return (
        <g>
          {renderChairSvg()}
          <rect x="82" y="65" width="24" height="7" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
          <line x1="94" y1="72" x2="94" y2="99" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x={f.armF[2][0] - 2} y={f.armF[2][1] - 4.5} width="4" height="9" rx="1.5" fill="#0D9488" />
          <circle cx={f.armF[2][0] + 3} cy={f.armF[2][1]} r="4.2" fill="#0D9488" />
        </g>
      );
    case 'wall':
      return (
        <g>
          <line x1="118" y1="10" x2="118" y2="102" stroke="#94A3B8" strokeWidth="3.2" strokeLinecap="round" />
          {[18, 38, 58, 78].map((y) => (
            <line key={y} x1="119" y1={y} x2="124" y2={y + 6} stroke="#CBD5E1" strokeWidth="1.2" />
          ))}
        </g>
      );
    case 'step':
      return (
        <g>
          <rect x="48" y="85" width="42" height="17" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
          <rect x="48" y="85" width="42" height="3.5" rx="1.2" fill="#94A3B8" />
        </g>
      );
    case 'roller':
      return (
        <g>
          <circle cx="80" cy="91" r="7.5" fill="#CCFBF1" stroke="#0D9488" strokeWidth="2" />
          <circle cx="80" cy="91" r="2.2" fill="#0D9488" />
        </g>
      );
    case 'table':
      return (
        <g stroke="#94A3B8" strokeWidth="1.8" fill="#F1F5F9">
          <rect x="112" y="56" width="28" height="45" rx="2" />
          <line x1="112" y1="62" x2="140" y2="62" stroke="#CBD5E1" strokeWidth="1.5" />
        </g>
      );
    case 'band-r':
      return (
        <g>
          <circle cx="150" cy={f.armF[2][1] + 2} r="2.5" fill="#0D9488" />
          <line
            x1={f.armF[2][0]}
            y1={f.armF[2][1]}
            x2="150"
            y2={f.armF[2][1] + 2}
            stroke="#0D9488"
            strokeWidth="2.1"
            strokeDasharray="3.2 2.6"
          />
        </g>
      );
    case 'band-l':
      return (
        <g>
          <circle cx="24" cy="82" r="2.5" fill="#0D9488" />
          <line
            x1="24"
            y1="82"
            x2={f.legF[1][0]}
            y2={f.legF[1][1]}
            stroke="#0D9488"
            strokeWidth="2.1"
            strokeDasharray="3.2 2.6"
          />
        </g>
      );
    case 'wand':
      return (
        <line
          x1={f.armF[2][0] - 8}
          y1={f.armF[2][1] + 6}
          x2={f.armF[2][0] + 10}
          y2={f.armF[2][1] - 8}
          stroke="#64748B"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      );
    case 'dumbbell':
      return (
        <g>
          <rect x="82" y="65" width="24" height="7" rx="2" fill="#E2E8F0" />
          <circle cx={f.armF[2][0] + 2} cy={f.armF[2][1]} r="4.6" fill="#0D9488" />
        </g>
      );
    case 'chair-ball': {
      const [hx, hy] = f.armF[2];
      const [ex, ey] = f.armF[1];
      const l = Math.hypot(hx - ex, hy - ey) || 1;
      return (
        <g>
          {renderChairSvg()}
          <circle
            cx={hx + ((hx - ex) / l) * 2.6}
            cy={hy + ((hy - ey) / l) * 2.6}
            r="4.6"
            fill="#CCFBF1"
            stroke="#0D9488"
            strokeWidth="1.4"
          />
        </g>
      );
    }
    case 'chair-towel':
      return (
        <g>
          {renderChairSvg()}
          <rect x="92" y="99.4" width="38" height="2.8" rx="1.2" fill="#CCFBF1" stroke="#0D9488" strokeWidth="0.8" />
        </g>
      );
    case 'bench':
      return (
        <g stroke="#94A3B8" strokeLinecap="round">
          <line x1="24" y1="75" x2="24" y2="101" strokeWidth="2" />
          <line x1="112" y1="75" x2="112" y2="101" strokeWidth="2" />
          <rect x="16" y="70" width="104" height="5" rx="1.5" fill="#E2E8F0" strokeWidth="1.2" />
        </g>
      );
    case 'box':
      return (
        <g>
          <rect x="122" y="79" width="40" height="23" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.4" />
          <rect x="122" y="79" width="40" height="3.5" rx="1.2" fill="#94A3B8" />
        </g>
      );
    case 'slider': {
      const foot = f.legB?.[2] ?? f.legF[2];
      return <ellipse cx={foot[0]} cy="101.2" rx="6.5" ry="1.8" fill="#0D9488" opacity="0.8" />;
    }
    case 'anchor':
      return (
        <g>
          <line x1="16" y1="99" x2={f.legF[2][0]} y2={f.legF[2][1]} stroke="#0D9488" strokeWidth="2.1" strokeDasharray="3.2 2.6" />
          <rect x="12" y="94" width="7" height="8" rx="1.5" fill="#94A3B8" />
          <circle cx={f.legF[2][0]} cy={f.legF[2][1]} r="4" fill="none" stroke="#0D9488" strokeWidth="1.8" />
        </g>
      );
    case 'loop': {
      const legB = f.legB ?? f.legF;
      const a: Pt = [(legB[1][0] + legB[2][0]) / 2, (legB[1][1] + legB[2][1]) / 2];
      const b: Pt = [(f.legF[1][0] + f.legF[2][0]) / 2, (f.legF[1][1] + f.legF[2][1]) / 2];
      return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#0D9488" strokeWidth="2.4" strokeLinecap="round" />;
    }
    case 'strap':
      return (
        <g>
          <line x1="150" y1="40" x2="150" y2="102" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <line
            x1={f.legF[1][0]}
            y1={f.legF[1][1]}
            x2="150"
            y2={f.legF[1][1]}
            stroke="#0D9488"
            strokeWidth="2.1"
            strokeDasharray="3.2 2.6"
          />
        </g>
      );
    case 'band-foot': {
      const toe = f.legF[3] ?? f.legF[2];
      return (
        <g>
          <circle cx="150" cy="90" r="2.5" fill="#0D9488" />
          <line x1={toe[0]} y1={toe[1]} x2="150" y2="90" stroke="#0D9488" strokeWidth="2.1" strokeDasharray="3.2 2.6" />
        </g>
      );
    }
    default:
      return null;
  }
}

/** Small hand glyph (open palm, fist, or thumb–finger pinch) for hand & nerve-glide poses. */
function renderHand(f: PoseFrame, color: string) {
  if (!f.hand) return null;
  const [hx, hy] = f.armF[2];
  const [ex, ey] = f.armF[1];
  const l = Math.hypot(hx - ex, hy - ey) || 1;
  const ux = (hx - ex) / l;
  const uy = (hy - ey) / l;
  const rot = (deg: number, len: number): Pt => {
    const r = (deg * Math.PI) / 180;
    return [hx + (ux * Math.cos(r) - uy * Math.sin(r)) * len, hy + (ux * Math.sin(r) + uy * Math.cos(r)) * len];
  };
  if (f.hand === 'fist') {
    return <circle cx={hx + ux * 1.8} cy={hy + uy * 1.8} r="3.9" fill={color} stroke="#FFFFFF" strokeWidth="0.8" />;
  }
  if (f.hand === 'pinch') {
    const tip = rot(0, 6);
    const thumb = rot(70, 3.2);
    return (
      <g stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none">
        <line x1={hx} y1={hy} x2={tip[0]} y2={tip[1]} />
        <line x1={thumb[0]} y1={thumb[1]} x2={tip[0]} y2={tip[1]} />
        <circle cx={tip[0]} cy={tip[1]} r="1.3" fill={color} stroke="none" />
      </g>
    );
  }
  return (
    <g stroke={color} strokeWidth="1.4" strokeLinecap="round">
      {[-24, -8, 8, 24].map((deg) => {
        const p = rot(deg, 6);
        return <line key={deg} x1={hx} y1={hy} x2={p[0]} y2={p[1]} />;
      })}
      {(() => {
        const t = rot(68, 4.6);
        return <line x1={hx} y1={hy} x2={t[0]} y2={t[1]} />;
      })()}
    </g>
  );
}

export function MannequinSvg({
  frame,
  isEnd,
  uid,
  primaryColor = '#1E40AF',
  distalColor = '#0D9488',
}: {
  frame: PoseFrame;
  isEnd: boolean;
  uid: string;
  primaryColor?: string;
  distalColor?: string;
}) {
  const cTorso = primaryColor;
  const cDistal = distalColor;
  const cBack = '#94A3B8';
  const [hx, hy] = frame.head;
  const [sx, sy] = frame.sh;
  const [px, py] = frame.hip;

  const spineD = frame.spineCtrl
    ? `M${sx},${sy} Q${frame.spineCtrl[0]},${frame.spineCtrl[1]} ${px},${py}`
    : `M${sx},${sy} L${px},${py}`;

  const neckX = sx + (hx - sx) * 0.36;
  const neckY = sy + (hy - sy) * 0.36;
  const midX = Math.round((sx + px) / 2);

  const faceDx = frame.face === 'r' ? 7.8 : frame.face === 'l' ? -7.8 : 0;
  const faceDy = frame.face === 'u' ? -7.8 : frame.face === 'd' ? 7.8 : 0;

  const needsPillow =
    (frame.prop === 'mat' || frame.prop === 'wand') &&
    hy >= 72 &&
    hy <= 90 &&
    frame.face !== 'd';
  const pillowTop = hy + 7.2;
  const pillowH = Math.max(3.5, 100 - pillowTop);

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
          <path d="M0,0.5 L5,3 L0,5.5 Z" fill={cDistal} />
        </marker>
      </defs>

      {/* Subtle clinical posture plumb line & ground shadow */}
      <line x1={midX} y1="10" x2={midX} y2="101" stroke="#E2E8F0" strokeWidth="0.9" strokeDasharray="2 3" />
      <rect x="14" y="102" width="152" height="5" rx="2.5" fill="#E8EEFF" opacity="0.65" />

      {/* Floor / Exercise Mat */}
      {frame.prop === 'mat' ? (
        <rect x="16" y="100" width="148" height="3.5" rx="1.75" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="0.8" />
      ) : (
        <line x1="14" y1="102" x2="166" y2="102" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
      )}

      {/* Low-profile head pillow for supine & side-lying poses */}
      {needsPillow ? (
        <rect
          x={hx - 11}
          y={pillowTop}
          width="22"
          height={pillowH}
          rx="2"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="0.8"
        />
      ) : null}

      {renderProp(frame.prop, frame)}

      {/* Far/Back Leg & Arm (tapered capsules in neutral slate for anatomical depth) */}
      {frame.legB ? (
        <g fill={cBack}>
          <path d={capsulePath(frame.legB[0], frame.legB[1], 3.5, 2.5)} />
          <path d={capsulePath(frame.legB[1], frame.legB[2], 2.5, 1.8)} />
          {frame.legB[3] ? <path d={capsulePath(frame.legB[2], frame.legB[3], 1.9, 1.2)} /> : null}
        </g>
      ) : null}

      {frame.armB ? (
        <g fill={cBack}>
          <path d={capsulePath(frame.armB[0], frame.armB[1], 2.8, 2.1)} />
          <path d={capsulePath(frame.armB[1], frame.armB[2], 2.1, 1.5)} />
          <circle cx={frame.armB[2][0]} cy={frame.armB[2][1]} r="2.2" />
        </g>
      ) : null}

      {/* Neck & Tapered Contoured Torso */}
      <path d={capsulePath([sx, sy], [neckX, neckY], 3.0, 2.4)} fill={cTorso} />
      {frame.spineCtrl ? (
        <g>
          <path d={spineD} fill="none" stroke={cTorso} strokeWidth="10.2" strokeLinecap="round" />
          <circle cx={px} cy={py} r="5.1" fill={cTorso} />
          <path d={spineD} fill="none" stroke="#93C5FD" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />
        </g>
      ) : (
        <g>
          <path d={capsulePath([sx, sy], [px, py], 6.0, 4.7)} fill={cTorso} />
          <line x1={sx} y1={sy} x2={px} y2={py} stroke="#93C5FD" strokeWidth="1.1" strokeLinecap="round" opacity="0.45" />
        </g>
      )}

      {/* Cranium + subtle gaze/orientation marker */}
      <circle cx={hx} cy={hy} r="8" fill="#EEF2FF" stroke={cTorso} strokeWidth="2.4" />
      <circle cx={hx} cy={hy} r="1.2" fill={cTorso} opacity="0.45" />
      {faceDx !== 0 || faceDy !== 0 ? (
        <line
          x1={hx + faceDx * 0.72}
          y1={hy + faceDy * 0.72}
          x2={hx + faceDx * 1.15}
          y2={hy + faceDy * 1.15}
          stroke={cTorso}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      ) : null}

      {/* Front Leg (Tapered thigh Cobalt, Tapered shin & foot wedge Mineral Teal) */}
      <path d={capsulePath(frame.legF[0], frame.legF[1], 4.2, 3.0)} fill={cTorso} />
      <path d={capsulePath(frame.legF[1], frame.legF[2], 3.1, 2.1)} fill={cDistal} />
      {frame.legF[3] ? <path d={capsulePath(frame.legF[2], frame.legF[3], 2.3, 1.4)} fill={cDistal} /> : null}
      <circle cx={frame.legF[0][0]} cy={frame.legF[0][1]} r="1.9" fill="#93C5FD" opacity="0.55" />
      <circle cx={frame.legF[1][0]} cy={frame.legF[1][1]} r="2.4" fill="#FFFFFF" stroke={cTorso} strokeWidth="1.4" />

      {/* Front Arm (Tapered upper arm Cobalt, Tapered forearm & hand Mineral Teal) */}
      <path d={capsulePath(frame.armF[0], frame.armF[1], 3.4, 2.4)} fill={cTorso} />
      <path d={capsulePath(frame.armF[1], frame.armF[2], 2.5, 1.8)} fill={cDistal} />
      <circle cx={frame.armF[0][0]} cy={frame.armF[0][1]} r="1.8" fill="#93C5FD" opacity="0.65" />
      <circle cx={frame.armF[1][0]} cy={frame.armF[1][1]} r="2.2" fill="#FFFFFF" stroke={cTorso} strokeWidth="1.3" />
      <circle cx={frame.armF[2][0]} cy={frame.armF[2][1]} r="2.7" fill={cDistal} />
      {renderHand(frame, cDistal)}

      {/* Movement arrow in END frame (with subtle white halo for legibility over limbs) */}
      {isEnd && frame.arrow ? (
        <g>
          <path d={frame.arrow} fill="none" stroke="#FFFFFF" strokeWidth="4.2" strokeLinecap="round" opacity="0.85" />
          <path
            d={frame.arrow}
            fill="none"
            stroke={cDistal}
            strokeWidth="2.2"
            strokeLinecap="round"
            markerEnd={`url(#${uid})`}
          />
        </g>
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
    <div className="grid grid-cols-2 divide-x divide-outline-variant/60 overflow-hidden rounded-md border border-outline-variant/60 bg-[#F8FAFF]">
      <div>
        <div className="flex items-center justify-between border-b border-outline-variant/40 bg-surface-container-low/75 px-2.5 py-1 text-xs font-bold leading-none text-on-surface-variant">
          <span>{startLabel}</span>
          <span className="text-accent" aria-hidden="true">→</span>
        </div>
        <div className={heightClass}>
          <MannequinSvg frame={pair.start} isEnd={false} uid={`arr-${uid}-s`} />
        </div>
      </div>
      <div>
        <div className="border-b border-outline-variant/40 bg-secondary-container/30 px-2.5 py-1 text-xs font-bold leading-none text-secondary">
          <span>{endLabel}</span>
        </div>
        <div className={heightClass}>
          <MannequinSvg frame={pair.end} isEnd={true} uid={`arr-${uid}-e`} />
        </div>
      </div>
    </div>
  );
}
