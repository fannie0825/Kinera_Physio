import { Play } from 'lucide-react';
import { formatDuration, getExercise } from '@/data/helpers';

export interface ExerciseIllustrationProps {
  exerciseId: string;
  className?: string;
  showDuration?: boolean;
  showPlayOverlay?: boolean;
  animated?: boolean;
  onClick?: () => void;
}

type PoseFamily =
  | 'quadruped'
  | 'supine-bridge'
  | 'supine-core'
  | 'side-plank'
  | 'kneeling'
  | 'hip-seated'
  | 'standing-hinge'
  | 'standing-squat'
  | 'cervical'
  | 'shoulder-er'
  | 'shoulder-wall'
  | 'prone';

function poseForExercise(id: string): PoseFamily {
  switch (id) {
    case 'bird-dog':
    case 'cat-cow':
      return 'quadruped';
    case 'glute-bridge':
      return 'supine-bridge';
    case 'dead-bug':
    case 'mcgill-curl-up':
    case 'thoracic-extension':
      return 'supine-core';
    case 'side-plank-mod':
    case 'clamshell':
      return 'side-plank';
    case 'pallof-press':
    case 'hip-flexor-stretch':
      return 'kneeling';
    case 'hip-90-90':
      return 'hip-seated';
    case 'sl-rdl':
      return 'standing-hinge';
    case 'step-down':
    case 'split-squat':
    case 'calf-raise':
    case 'a-skip':
      return 'standing-squat';
    case 'chin-tuck':
    case 'upper-trap-stretch':
      return 'cervical';
    case 'band-er':
    case 'scap-retraction':
      return 'shoulder-er';
    case 'wall-slide':
    case 'scap-push-up':
      return 'shoulder-wall';
    case 'prone-yt':
      return 'prone';
    default:
      return 'quadruped';
  }
}

function regionPalette(tags: string[]) {
  if (tags.includes('Lumbar')) return { bg: '#EEF3FD', grid: '#D9E4FA', primary: '#1E40AF', accent: '#0D9488' };
  if (tags.includes('Hip')) return { bg: '#E6F7F4', grid: '#C8EDE7', primary: '#006A61', accent: '#1E40AF' };
  if (tags.includes('Knee')) return { bg: '#EAF5F3', grid: '#CEE8E3', primary: '#0F766E', accent: '#00288E' };
  if (tags.includes('Cervical')) return { bg: '#F1EFFA', grid: '#DFDCF2', primary: '#1E40AF', accent: '#0D9488' };
  if (tags.includes('Shoulder')) return { bg: '#FDF0EA', grid: '#F7DCD0', primary: '#872D00', accent: '#0D9488' };
  return { bg: '#F4F2FC', grid: '#E1E1F2', primary: '#1E40AF', accent: '#0D9488' };
}

function PoseFigure({ pose, primary, accent }: { pose: PoseFamily; primary: string; accent: string }) {
  switch (pose) {
    case 'quadruped':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="34" y1="98" x2="186" y2="98" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4 4" />
          {/* Torso + extended leg + extended arm */}
          <line x1="78" y1="62" x2="130" y2="60" stroke={primary} strokeWidth="7" />
          <line x1="130" y1="60" x2="168" y2="54" stroke={accent} strokeWidth="5.5" />
          <line x1="78" y1="62" x2="46" y2="54" stroke={accent} strokeWidth="5.5" />
          {/* Support arm & knee */}
          <line x1="84" y1="64" x2="84" y2="95" stroke={primary} strokeWidth="5.5" />
          <polyline points="128,62 128,95 142,95" fill="none" stroke={primary} strokeWidth="5.5" />
          <circle cx="67" cy="54" r="8" fill={primary} />
          {/* Form vector arrows */}
          <path d="M164 44 L176 44 M172 40 L176 44 L172 48" fill="none" stroke={accent} strokeWidth="2.2" />
          <path d="M52 44 L40 44 M44 40 L40 44 L44 48" fill="none" stroke={accent} strokeWidth="2.2" />
        </g>
      );
    case 'supine-bridge':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="30" y1="98" x2="190" y2="98" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="56" cy="86" r="8" fill={primary} />
          <line x1="65" y1="88" x2="112" y2="62" stroke={primary} strokeWidth="7.5" />
          <polyline points="112,62 140,60 148,95" fill="none" stroke={primary} strokeWidth="6" />
          <line x1="74" y1="92" x2="116" y2="92" stroke={accent} strokeWidth="4.5" />
          {/* Lift arrow */}
          <path d="M112 50 L112 34 M107 40 L112 34 L117 40" fill="none" stroke={accent} strokeWidth="2.5" />
        </g>
      );
    case 'supine-core':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="28" y1="96" x2="192" y2="96" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="54" cy="84" r="8" fill={primary} />
          <line x1="63" y1="88" x2="124" y2="88" stroke={primary} strokeWidth="7.5" />
          {/* Raised arm & tabletop/extended legs */}
          <line x1="72" y1="84" x2="72" y2="52" stroke={accent} strokeWidth="5" />
          <polyline points="124,86 124,56 156,56" fill="none" stroke={primary} strokeWidth="5.5" />
          <line x1="126" y1="86" x2="168" y2="76" stroke={accent} strokeWidth="5" />
          <path d="M168 64 L178 68" fill="none" stroke={accent} strokeWidth="2.2" />
        </g>
      );
    case 'side-plank':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="30" y1="98" x2="190" y2="98" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="62" cy="54" r="8" fill={primary} />
          <polyline points="68,66 64,95 82,95" fill="none" stroke={primary} strokeWidth="5.5" />
          <line x1="70" y1="62" x2="132" y2="78" stroke={primary} strokeWidth="7.5" />
          <polyline points="132,78 158,95 138,95" fill="none" stroke={accent} strokeWidth="5.5" />
          <path d="M104 54 L104 40 M99 45 L104 40 L109 45" fill="none" stroke={accent} strokeWidth="2.4" />
        </g>
      );
    case 'kneeling':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="38" y1="100" x2="182" y2="100" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="102" cy="30" r="8" fill={primary} />
          <line x1="102" y1="39" x2="102" y2="72" stroke={primary} strokeWidth="7" />
          {/* Half-kneeling legs */}
          <polyline points="102,72 132,72 132,98" fill="none" stroke={primary} strokeWidth="5.5" />
          <polyline points="102,72 94,98 76,98" fill="none" stroke={primary} strokeWidth="5.5" />
          {/* Arms + resistance band */}
          <line x1="104" y1="48" x2="144" y2="48" stroke={accent} strokeWidth="5" />
          <line x1="144" y1="48" x2="176" y2="48" stroke={accent} strokeWidth="2" strokeDasharray="3 3" />
          <rect x="174" y="28" width="6" height="72" rx="2" fill="#94A3B8" opacity="0.4" />
        </g>
      );
    case 'hip-seated':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="36" y1="98" x2="184" y2="98" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="106" cy="34" r="8" fill={primary} />
          <line x1="106" y1="44" x2="104" y2="84" stroke={primary} strokeWidth="7" />
          <polyline points="104,84 140,80 156,95" fill="none" stroke={accent} strokeWidth="5.5" />
          <polyline points="104,84 70,84 58,96" fill="none" stroke={primary} strokeWidth="5.5" />
          <path d="M132 64 A16 16 0 0 1 148 76" fill="none" stroke={accent} strokeWidth="2.4" />
        </g>
      );
    case 'standing-hinge':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="40" y1="102" x2="180" y2="102" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="146" cy="48" r="8" fill={primary} />
          <line x1="138" y1="52" x2="94" y2="58" stroke={primary} strokeWidth="7" />
          <line x1="94" y1="58" x2="50" y2="54" stroke={accent} strokeWidth="5.5" />
          <line x1="96" y1="60" x2="96" y2="100" stroke={primary} strokeWidth="6" />
          <line x1="130" y1="55" x2="132" y2="82" stroke={accent} strokeWidth="4.5" />
          <path d="M98 40 A22 22 0 0 1 124 42" fill="none" stroke={accent} strokeWidth="2.2" />
        </g>
      );
    case 'standing-squat':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="40" y1="102" x2="180" y2="102" stroke="#94A3B8" strokeWidth="2" />
          <rect x="64" y="88" width="44" height="12" rx="3" fill="#94A3B8" opacity="0.35" />
          <circle cx="108" cy="24" r="8" fill={primary} />
          <line x1="108" y1="33" x2="104" y2="62" stroke={primary} strokeWidth="7" />
          <polyline points="104,62 88,74 88,88" fill="none" stroke={primary} strokeWidth="5.5" />
          <polyline points="106,62 126,76 130,98" fill="none" stroke={accent} strokeWidth="5.5" />
          <polyline points="108,40 128,48 142,40" fill="none" stroke={primary} strokeWidth="4.5" />
        </g>
      );
    case 'cervical':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="60" y1="100" x2="160" y2="100" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="108" cy="34" r="10" fill={primary} />
          <line x1="108" y1="45" x2="108" y2="82" stroke={primary} strokeWidth="8" />
          <polyline points="90,52 108,48 126,52" fill="none" stroke={primary} strokeWidth="6" />
          {/* Alignment axis & gentle retraction arrow */}
          <line x1="108" y1="16" x2="108" y2="94" stroke={accent} strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M132 34 L120 34 M124 30 L120 34 L124 38" fill="none" stroke={accent} strokeWidth="2.4" />
        </g>
      );
    case 'shoulder-er':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="40" y1="102" x2="180" y2="102" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="100" cy="24" r="8" fill={primary} />
          <line x1="100" y1="33" x2="100" y2="68" stroke={primary} strokeWidth="7" />
          <line x1="96" y1="68" x2="90" y2="100" stroke={primary} strokeWidth="5.5" />
          <line x1="104" y1="68" x2="112" y2="100" stroke={primary} strokeWidth="5.5" />
          {/* Elbow pinned at side + forearm rotating out with band */}
          <polyline points="104,40 108,58 134,54" fill="none" stroke={accent} strokeWidth="5" />
          <line x1="134" y1="54" x2="166" y2="58" stroke={accent} strokeWidth="2.2" strokeDasharray="3 3" />
          <path d="M124 42 A18 18 0 0 1 140 50" fill="none" stroke={accent} strokeWidth="2.2" />
        </g>
      );
    case 'shoulder-wall':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="42" y1="102" x2="178" y2="102" stroke="#94A3B8" strokeWidth="2" />
          <line x1="146" y1="14" x2="146" y2="102" stroke="#94A3B8" strokeWidth="4" opacity="0.45" />
          <circle cx="114" cy="28" r="8" fill={primary} />
          <line x1="114" y1="38" x2="112" y2="72" stroke={primary} strokeWidth="7" />
          <line x1="112" y1="72" x2="106" y2="100" stroke={primary} strokeWidth="5.5" />
          <line x1="114" y1="72" x2="122" y2="100" stroke={primary} strokeWidth="5.5" />
          {/* Arms sliding up wall */}
          <polyline points="118,44 142,40 142,20" fill="none" stroke={accent} strokeWidth="5" />
          <path d="M156 42 L156 22 M152 27 L156 22 L160 27" fill="none" stroke={accent} strokeWidth="2.3" />
        </g>
      );
    case 'prone':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1="28" y1="94" x2="192" y2="94" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="152" cy="76" r="8" fill={primary} />
          <line x1="142" y1="80" x2="72" y2="86" stroke={primary} strokeWidth="7.5" />
          <line x1="72" y1="86" x2="38" y2="88" stroke={primary} strokeWidth="5.5" />
          <line x1="138" y1="76" x2="168" y2="54" stroke={accent} strokeWidth="5" />
          <path d="M164 46 L172 40" fill="none" stroke={accent} strokeWidth="2.2" />
        </g>
      );
  }
}

export function ExerciseIllustration({
  exerciseId,
  className = '',
  showDuration = true,
  showPlayOverlay = false,
  animated = false,
  onClick,
}: ExerciseIllustrationProps) {
  const ex = getExercise(exerciseId);
  const pose = poseForExercise(exerciseId);
  const palette = regionPalette(ex.tags);

  const content = (
    <>
      <svg
        viewBox="0 0 220 120"
        className={`h-full w-full ${animated ? 'animate-pulse' : ''}`}
        aria-hidden="true">
        <rect width="220" height="120" fill={palette.bg} />
        <circle cx="186" cy="24" r="34" fill={palette.grid} opacity="0.45" />
        <circle cx="34" cy="108" r="24" fill={palette.grid} opacity="0.35" />
        <PoseFigure pose={pose} primary={palette.primary} accent={palette.accent} />
      </svg>

      {showPlayOverlay ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-inverse-surface/10 transition-colors group-hover:bg-inverse-surface/20">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary/90 text-on-primary shadow-md transition-transform group-hover:scale-105">
            <Play className="h-5 w-5 fill-current" />
          </span>
        </span>
      ) : null}

      {showDuration ? (
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-sm bg-inverse-surface/85 px-1.5 py-0.5 font-mono text-[11px] font-medium text-inverse-on-surface tabular-nums">
          <Play className="h-2.5 w-2.5 fill-current" />
          {formatDuration(ex.videoSeconds)}
        </span>
      ) : null}
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Watch ${ex.name} demo (${formatDuration(ex.videoSeconds)})`}
        className={`group relative block overflow-hidden rounded-md border border-outline-variant/50 text-left transition hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 ${className}`}>
        {content}
      </button>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-md border border-outline-variant/50 ${className}`}>
      {content}
    </div>
  );
}
