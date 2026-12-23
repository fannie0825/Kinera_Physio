import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  CheckSquare,
  LogOut,
  Play,
  Send,
  Square,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DemoPlayerModal } from '@/components/DemoPlayerModal';
import { ExerciseIllustration } from '@/components/ExerciseIllustration';
import {
  completedToday,
  formatDosingLong,
  formatDuration,
  formatPainLimit,
  getExercise,
  planPainLimit,
  preventWidow,
  shortName,
  todaysCheckIn,
} from '@/data/helpers';
import { CLINICIAN, useAppStore, usePatientByCode } from '@/data/store';
import type { PlanItem } from '@/data/types';

const VAS_OPTIONS = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
  { value: 3, label: '3' },
  { value: 4, label: '4' },
  { value: 5, label: '5+' },
] as const;

export function PatientPortalPage() {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const patient = usePatientByCode(code);
  const toggleExerciseDone = useAppStore((s) => s.toggleExerciseDone);
  const submitCheckIn = useAppStore((s) => s.submitCheckIn);
  const signOut = useAppStore((s) => s.signOut);

  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);
  const [selectedPain, setSelectedPain] = useState<number | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [editingCheckIn, setEditingCheckIn] = useState(false);

  if (!patient || patient.plan.items.length === 0) {
    return (
      <div className="min-h-screen bg-background px-4 py-12">
        <div className="mx-auto max-w-md rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-6 shadow-clinical">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary">
              <Activity className="h-5 w-5" />
            </span>
            <span className="font-headline text-lg font-semibold text-on-surface">
              Kinera Physio
            </span>
          </div>
          <h1 className="mt-5 font-headline text-xl font-semibold text-on-surface">
            Plan link unavailable
          </h1>
          <p className="mt-1.5 text-sm text-on-surface-variant">
            This plan code (<span className="font-mono">{code}</span>) could not be found or has no assigned exercises yet.
          </p>
          <div className="mt-5 flex gap-2.5">
            <Link
              to="/login"
              className="flex-1 rounded-md bg-primary px-4 py-2.5 text-center text-sm font-semibold text-on-primary">
              Back to Sign In
            </Link>
            <Link
              to="/clients"
              className="rounded-md border border-outline-variant px-4 py-2.5 text-sm font-semibold text-on-surface">
              Clients
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { plan } = patient;
  const doneIds = completedToday(patient);
  const total = plan.items.length;
  const limit = planPainLimit(plan.items) ?? 3;
  const progressPct = total ? Math.round((doneIds.length / total) * 100) : 0;
  const existingCheckIn = todaysCheckIn(patient);
  const effectivePain = selectedPain ?? existingCheckIn?.pain ?? null;
  const showSentBanner = !!existingCheckIn && !editingCheckIn;

  const handleSubmitCheckIn = () => {
    if (effectivePain === null) return;
    submitCheckIn(patient.id, effectivePain, noteInput);
    setEditingCheckIn(false);
  };

  return (
    <div className="min-h-screen bg-background pb-14 text-on-background">
      {/* Portal Header */}
      <header className="sticky top-0 z-30 border-b border-outline-variant/50 bg-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
              <Activity className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h1 className="truncate font-headline text-base font-semibold text-on-surface sm:text-lg">
                Your Week {plan.week} Plan
              </h1>
              <p className="truncate text-xs text-on-surface-variant">
                By {CLINICIAN.displayName}, {CLINICIAN.credentials} • {plan.title}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="rounded-sm bg-secondary-container px-2.5 py-1 text-xs font-semibold text-on-secondary-container">
              {shortName(patient.name)}
            </span>
            <Link
              to={`/clients/${patient.id}/share`}
              className="hidden items-center gap-1 rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface-variant hover:text-on-surface sm:inline-flex">
              <ArrowLeft className="h-3.5 w-3.5" />
              Clinician View
            </Link>
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/login');
              }}
              aria-label="Sign out"
              title="Sign out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant/70 bg-surface-container-low text-on-surface-variant hover:text-on-surface">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-4 pt-6 sm:px-6">
        {plan.status !== 'shared' ? (
          <div className="flex items-center justify-between gap-3 rounded-md border border-primary/25 bg-primary/5 px-4 py-2.5 text-xs text-primary">
            <span className="font-medium">
              Previewing draft plan ({plan.status}) — publish in Step 4 to activate for patient sign-in.
            </span>
            <Link to={`/clients/${patient.id}/share`} className="shrink-0 font-semibold underline">
              Go to Share →
            </Link>
          </div>
        ) : null}

        {/* Daily Progress & Clinician Note */}
        <section
          aria-label="Daily progress and clinician guidance"
          className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-base font-semibold text-secondary tabular-nums">
              {doneIds.length} of {total} completed today
            </span>
            <span className="inline-flex items-center gap-1 rounded-sm bg-warning-container px-2.5 py-1 text-xs font-semibold text-warning tabular-nums">
              <AlertTriangle className="h-3.5 w-3.5" />
              Stop if pain &gt; {limit}/10
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={doneIds.length}
            className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-surface-container-high">
            <div
              className="h-full rounded-full bg-secondary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {patient.precaution ? (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-sm bg-error-container/60 px-3 py-1 text-xs font-semibold text-on-error-container">
              <AlertTriangle className="h-3.5 w-3.5" />
              {patient.precaution}
            </div>
          ) : null}

          {plan.noteForPatient ? (
            <div className="mt-4 rounded-md bg-surface-container-low p-3.5">
              <p className="text-xs font-semibold text-primary">
                Note from {CLINICIAN.displayName}
              </p>
              <p className="mt-1 text-sm text-on-surface">{preventWidow(plan.noteForPatient)}</p>
            </div>
          ) : null}
        </section>

        {total > 0 && doneIds.length === total ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-secondary/30 bg-secondary-container/45 p-4 text-on-secondary-container">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">All exercises completed today</p>
              <p className="text-xs">
                Great consistency — log your peak pain score below before wrapping up.
              </p>
            </div>
          </div>
        ) : null}

        {/* Today's Exercises Grid */}
        <section aria-label="Today's exercises" className="space-y-4">
          <h2 className="font-headline text-xl font-semibold text-on-surface">
            Today’s Exercises
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {plan.items.map((item) => {
              const ex = getExercise(item.exerciseId);
              const isDone = doneIds.includes(item.id);

              return (
                <article
                  key={item.id}
                  className={`flex flex-col overflow-hidden rounded-lg border bg-surface-container-lowest shadow-clinical transition ${
                    isDone ? 'border-secondary ring-2 ring-secondary/15' : 'border-outline-variant/60'
                  }`}>
                  <div className="relative border-b border-outline-variant/40">
                    <ExerciseIllustration
                      exerciseId={item.exerciseId}
                      showDuration={false}
                      showPlayOverlay
                      onClick={() => setDemoItem(item)}
                      className="h-44 w-full rounded-none border-0"
                    />
                    <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-inverse-surface/90 px-2.5 py-1 font-mono text-xs font-medium text-inverse-on-surface shadow-sm tabular-nums">
                      <Play className="h-3 w-3 fill-current" />
                      Watch demo • {formatDuration(ex.videoSeconds)}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-title text-base font-semibold text-on-surface">
                            {ex.name}
                          </h3>
                          <p className="text-xs font-medium text-on-surface-variant">{ex.nameZh}</p>
                          <p className="mt-0.5 font-mono text-xs font-semibold text-primary tabular-nums">
                            {formatDosingLong(item.dosing)}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-sm bg-warning-container px-2 py-1 font-mono text-xs font-semibold text-warning tabular-nums">
                          {formatPainLimit(item.dosing.painLimit)}
                        </span>
                      </div>

                      <p className="mt-2.5 text-sm text-on-surface-variant">
                        <span className="font-semibold text-on-surface">Form cue: </span>
                        {preventWidow(item.cue)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleExerciseDone(patient.id, item.id)}
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold transition ${
                        isDone
                          ? 'bg-secondary text-on-secondary shadow-sm'
                          : 'border border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container'
                      }`}>
                      {isDone ? (
                        <CheckSquare className="h-4 w-4" />
                      ) : (
                        <Square className="h-4 w-4" />
                      )}
                      {isDone ? 'Completed' : 'Mark done'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Daily VAS Pain Check-In */}
        <section
          aria-label="Daily pain check-in"
          className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
          <h2 className="font-title text-lg font-semibold text-on-surface">
            How did today feel?
          </h2>
          <p className="mt-0.5 text-sm text-on-surface-variant">
            Log your peak pain score (0 = none, 10 = severe)
          </p>

          <div
            role="radiogroup"
            aria-label="Pain score"
            className="mt-4 grid grid-cols-6 gap-2">
            {VAS_OPTIONS.map((opt) => {
              const selected = effectivePain === opt.value;
              const aboveLimit = opt.value > limit;
              return (
                <button
                  key={opt.label}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setSelectedPain(opt.value);
                    if (existingCheckIn) setEditingCheckIn(true);
                  }}
                  className={`rounded-md py-2.5 font-mono text-sm font-semibold tabular-nums transition ${
                    selected
                      ? aboveLimit
                        ? 'bg-warning text-white shadow-sm'
                        : 'bg-secondary text-on-secondary shadow-sm'
                      : `border border-outline-variant/60 bg-surface-container-low hover:border-primary/40 ${
                          opt.value >= 5
                            ? 'text-error'
                            : aboveLimit
                              ? 'text-warning'
                              : 'text-on-surface'
                        }`
                  }`}>
                  {opt.label}
                </button>
              );
            })}
          </div>

          {effectivePain !== null && effectivePain > limit ? (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-md border border-warning/30 bg-warning-container p-3 text-xs text-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Above your pain limit (VAS {limit}/10)</p>
                <p className="mt-0.5 text-on-surface-variant">
                  Pause remaining exercises above VAS {limit}/10 and let {CLINICIAN.displayName} know.
                </p>
              </div>
            </div>
          ) : null}

          <textarea
            rows={2}
            value={noteInput}
            onChange={(e) => {
              setNoteInput(e.target.value);
              if (existingCheckIn) setEditingCheckIn(true);
            }}
            placeholder={`Optional note for ${CLINICIAN.displayName}...`}
            aria-label={`Optional note for ${CLINICIAN.displayName}`}
            className="mt-3 w-full rounded-md border border-outline-variant/70 bg-surface-container-low p-3 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
          />

          <div className="mt-3">
            {showSentBanner && existingCheckIn ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-secondary/30 bg-secondary-container/45 px-4 py-3 text-on-secondary-container">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Check className="h-4 w-4" />
                  <span>
                    Check-in sent to {CLINICIAN.displayName} (VAS{' '}
                    {existingCheckIn.pain >= 5 ? '5+' : existingCheckIn.pain}/10)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingCheckIn(true)}
                  className="rounded-sm border border-secondary/40 bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-secondary">
                  Edit
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={effectivePain === null}
                onClick={handleSubmitCheckIn}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-45">
                <Send className="h-4 w-4" />
                Submit today’s check-in
              </button>
            )}
          </div>
        </section>
      </main>

      <DemoPlayerModal
        exerciseId={demoItem?.exerciseId ?? null}
        dosing={demoItem?.dosing}
        cue={demoItem?.cue}
        onClose={() => setDemoItem(null)}
      />
    </div>
  );
}
