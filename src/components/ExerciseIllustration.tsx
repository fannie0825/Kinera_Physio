import { useEffect, useId, useState } from 'react';
import { Play } from 'lucide-react';
import { formatDuration, getExercise } from '@/data/helpers';
import { MannequinSvg, POSE_MAP } from './AnatomicalDiagram';

export interface ExerciseIllustrationProps {
  exerciseId: string;
  className?: string;
  showDuration?: boolean;
  showPlayOverlay?: boolean;
  animated?: boolean;
  onClick?: () => void;
}

const SEED_POSE_MAP: Record<string, string> = {
  'cat-cow': 'cat-cow',
  'bird-dog': 'bird-dog',
  'dead-bug': 'dead-bug',
  'glute-bridge': 'glute-bridge',
  'mcgill-curl-up': 'curl-up',
  'side-plank-mod': 'side-plank',
  'pallof-press': 'pallof-press',
  'hip-90-90': 'hip-90-90',
  clamshell: 'clamshell',
  'hip-flexor-stretch': 'hip-flexor',
  'step-down': 'step-down',
  'sl-rdl': 'standing-rdl',
  'a-skip': 'a-skip',
  'split-squat': 'split-squat',
  'calf-raise': 'calf-raise',
  'chin-tuck': 'chin-tuck',
  'upper-trap-stretch': 'neck-tilt',
  'thoracic-extension': 'thoracic-roller',
  'scap-retraction': 'scap-row',
  'band-er': 'band-er',
  'wall-slide': 'wall-slide',
  'prone-yt': 'prone-yt',
  'scap-push-up': 'wall-pushup',
};

function regionPalette(tags: string[]) {
  if (tags.includes('Lumbar')) return { bg: '#EEF3FD', primary: '#1E40AF', accent: '#0D9488' };
  if (tags.includes('Hip')) return { bg: '#E6F7F4', primary: '#006A61', accent: '#1E40AF' };
  if (tags.includes('Knee')) return { bg: '#EAF5F3', primary: '#0F766E', accent: '#00288E' };
  if (tags.includes('Cervical')) return { bg: '#F1EFFA', primary: '#1E40AF', accent: '#0D9488' };
  if (tags.includes('Shoulder')) return { bg: '#FDF0EA', primary: '#872D00', accent: '#0D9488' };
  return { bg: '#F4F2FC', primary: '#1E40AF', accent: '#0D9488' };
}

export function ExerciseIllustration({
  exerciseId,
  className = '',
  showDuration = true,
  showPlayOverlay = false,
  animated = false,
  onClick,
}: ExerciseIllustrationProps) {
  const uid = useId().replace(/:/g, '');
  const ex = getExercise(exerciseId);
  const poseKey = SEED_POSE_MAP[exerciseId] ?? 'bird-dog';
  const pair = POSE_MAP[poseKey] ?? POSE_MAP['bird-dog'];
  const palette = regionPalette(ex.tags);

  const [activePhase, setActivePhase] = useState<'start' | 'end'>('end');

  useEffect(() => {
    if (!animated) {
      setActivePhase('end');
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActivePhase((prev) => (prev === 'start' ? 'end' : 'start'));
    }, 1400);
    return () => window.clearInterval(timer);
  }, [animated]);

  const isCompact = /\bh-1[0-6]\b|\bw-20\b/.test(className);

  const content = (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden"
      style={{ backgroundColor: palette.bg }}>
      {!isCompact ? (
        <div className="grid shrink-0 grid-cols-2 divide-x divide-outline-variant/30 border-b border-outline-variant/30 bg-white/55 text-xs font-bold leading-none">
          <div className="flex items-center justify-between px-2 py-1 text-on-surface-variant">
            <span>START</span>
            <span style={{ color: palette.accent }} aria-hidden="true">→</span>
          </div>
          <div className="px-2 py-1" style={{ color: palette.primary }}>
            <span>END</span>
          </div>
        </div>
      ) : null}

      <div className="grid min-h-0 flex-1 grid-cols-2 divide-x divide-outline-variant/30">
        <div
          className={`h-full transition-colors duration-300 ${
            animated && activePhase === 'start'
              ? 'bg-white/65 ring-2 ring-inset ring-primary/35'
              : ''
          }`}>
          <MannequinSvg
            frame={pair.start}
            isEnd={false}
            uid={`ill-${uid}-s`}
            primaryColor={palette.primary}
            distalColor={palette.accent}
          />
        </div>
        <div
          className={`h-full transition-colors duration-300 ${
            animated && activePhase === 'end'
              ? 'bg-white/65 ring-2 ring-inset ring-secondary/45'
              : ''
          }`}>
          <MannequinSvg
            frame={pair.end}
            isEnd={true}
            uid={`ill-${uid}-e`}
            primaryColor={palette.primary}
            distalColor={palette.accent}
          />
        </div>
      </div>

      {showPlayOverlay ? (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-inverse-surface/5 transition-colors group-hover:bg-inverse-surface/15">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-primary/90 text-on-primary shadow-md transition-transform group-hover:scale-105">
            <Play className="h-5 w-5 fill-current" />
          </span>
        </span>
      ) : null}

      {animated ? (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-sm bg-white/90 px-2 py-0.5 text-xs font-semibold text-on-surface shadow-sm">
          {activePhase === 'start' ? '1. Start Position' : '2. End Position'}
        </span>
      ) : null}

      {showDuration ? (
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-sm bg-inverse-surface/85 px-1.5 py-0.5 font-mono text-xs font-medium text-inverse-on-surface tabular-nums">
          <Play className="h-3 w-3 fill-current" />
          {formatDuration(ex.videoSeconds)}
        </span>
      ) : null}
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Watch ${ex.name} demo (${formatDuration(ex.videoSeconds)})`}
        className={`group relative block overflow-hidden rounded-md text-left transition focus:outline-none focus:ring-2 focus:ring-primary/40 ${className}`}>
        {content}
      </button>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-md ${className}`}>
      {content}
    </div>
  );
}
