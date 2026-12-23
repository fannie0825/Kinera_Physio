import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, X } from 'lucide-react';
import { formatDosingLong, formatDuration, formatPainLimit, getExercise } from '@/data/helpers';
import type { Dosing } from '@/data/types';
import { ExerciseIllustration } from './ExerciseIllustration';

export interface DemoPlayerModalProps {
  exerciseId: string | null;
  dosing?: Dosing;
  cue?: string;
  onClose: () => void;
}

export function DemoPlayerModal({ exerciseId, dosing, cue, onClose }: DemoPlayerModalProps) {
  if (!exerciseId) return null;

  return (
    <DemoPlayerModalInner
      key={exerciseId}
      exerciseId={exerciseId}
      dosing={dosing}
      cue={cue}
      onClose={onClose}
    />
  );
}

function DemoPlayerModalInner({
  exerciseId,
  dosing,
  cue,
  onClose,
}: {
  exerciseId: string;
  dosing?: Dosing;
  cue?: string;
  onClose: () => void;
}) {
  const exercise = getExercise(exerciseId);
  const total = exercise.videoSeconds;
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= total) {
          setPlaying(false);
          return total;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  const activeDosing = dosing ?? exercise.defaultDosing;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-player-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 p-4 backdrop-blur-[2px]"
      onClick={onClose}>
      <div
        className="w-full max-w-lg overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 border-b border-outline-variant/40 px-5 py-4">
          <div>
            <h2 id="demo-player-title" className="font-headline text-xl font-semibold text-on-surface">
              {exercise.name}
            </h2>
            <p className="text-xs font-medium text-on-surface-variant">{exercise.nameZh}</p>
            <p className="mt-0.5 font-mono text-xs font-medium text-primary tabular-nums">
              {formatDosingLong(activeDosing)} • {formatPainLimit(activeDosing.painLimit)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-surface-container-low text-on-surface-variant transition hover:bg-surface-container hover:text-on-surface">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <ExerciseIllustration
            exerciseId={exercise.id}
            showDuration={false}
            animated={playing}
            className="h-56 w-full rounded-lg"
          />

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (elapsed >= total) {
                  setElapsed(0);
                  setPlaying(true);
                } else {
                  setPlaying((p) => !p);
                }
              }}
              aria-label={playing ? 'Pause demo' : 'Play demo'}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm transition hover:bg-primary-container">
              {playing ? (
                <Pause className="h-4 w-4" />
              ) : elapsed >= total ? (
                <RotateCcw className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
            </button>

            <input
              type="range"
              min={0}
              max={total}
              value={elapsed}
              aria-label="Seek demo timeline"
              onChange={(e) => setElapsed(Number(e.target.value))}
              className="h-2 flex-1 cursor-pointer accent-secondary"
            />

            <span className="font-mono text-xs font-medium text-on-surface-variant tabular-nums">
              {formatDuration(elapsed)} / {formatDuration(total)}
            </span>
          </div>

          <div className="rounded-md bg-surface-container-low p-3.5">
            <p className="text-xs font-semibold text-secondary">
              Key form cue
            </p>
            <p className="mt-1 text-sm text-on-surface">{cue ?? exercise.defaultCue}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
