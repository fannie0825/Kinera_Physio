import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  MessageSquare,
  Minus,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClinicianLayout } from '@/components/ClinicianLayout';
import { DemoPlayerModal } from '@/components/DemoPlayerModal';
import { ExerciseIllustration } from '@/components/ExerciseIllustration';
import {
  estimatePlanMinutes,
  formatDosingLong,
  getExercise,
  initials,
  planPainLimit,
} from '@/data/helpers';
import { useAppStore, usePatient } from '@/data/store';
import type { PlanItem } from '@/data/types';

const SCHEDULE_OPTIONS = [
  'Daily',
  'Mon–Sun • 1× daily',
  'Mon • Wed • Fri',
  'Tue • Thu • Sat',
  'Every other day',
] as const;

interface InlineStepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  warning?: boolean;
  labelAccessory?: React.ReactNode;
  onChange: (next: number) => void;
}

function InlineStepper({
  label,
  value,
  min,
  max,
  suffix = '',
  warning = false,
  labelAccessory,
  onChange,
}: InlineStepperProps) {
  return (
    <div
      className={`rounded-md border p-2.5 transition ${
        warning
          ? 'border-warning/60 bg-warning-container/60'
          : 'border-outline-variant/60 bg-surface-container-low'
      }`}>
      <div className="flex items-center justify-between gap-1">
        <span
          className={`text-[11px] font-semibold uppercase tracking-wide ${
            warning ? 'text-warning' : 'text-on-surface-variant'
          }`}>
          {label}
        </span>
        {labelAccessory}
      </div>
      <div className="mt-1.5 flex items-center justify-between gap-1.5">
        <button
          type="button"
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Decrease ${label}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-outline-variant/70 bg-surface-container-lowest text-on-surface transition hover:border-primary disabled:opacity-35">
          <Minus className="h-3.5 w-3.5" />
        </button>

        <span
          className={`font-mono text-sm font-semibold tabular-nums ${
            warning ? 'text-warning' : 'text-on-surface'
          }`}>
          {value}
          {suffix}
        </span>

        <button
          type="button"
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`Increase ${label}`}
          className="inline-flex h-7 w-7 items-center justify-center rounded-sm border border-outline-variant/70 bg-surface-container-lowest text-on-surface transition hover:border-primary disabled:opacity-35">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function DosingPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const patients = useAppStore((s) => s.patients);
  const patientFromParam = usePatient(id);
  const patient = patientFromParam ?? patients[0];

  const updateDosing = useAppStore((s) => s.updateDosing);
  const updatePlanItem = useAppStore((s) => s.updatePlanItem);
  const updatePlanMeta = useAppStore((s) => s.updatePlanMeta);
  const updatePatientPrecaution = useAppStore((s) => s.updatePatientPrecaution);
  const removePlanItem = useAppStore((s) => s.removePlanItem);
  const movePlanItem = useAppStore((s) => s.movePlanItem);
  const saveDraft = useAppStore((s) => s.saveDraft);

  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);
  const [savedToast, setSavedToast] = useState(false);

  if (!patient) return null;

  const { plan } = patient;
  const estMinutes = estimatePlanMinutes(plan.items);
  const strictestLimit = planPainLimit(plan.items);

  const handleSaveDraft = () => {
    saveDraft(patient.id);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <ClinicianLayout activeStep={3}>
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6">
        {/* Header + Plan Metadata Card */}
        <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-title text-sm font-semibold text-white"
                style={{ backgroundColor: patient.avatarColor }}>
                {initials(patient.name)}
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                  Step 3 of 4 • Inline Dosing Editor
                </p>
                <h1 className="font-headline text-xl font-semibold text-on-surface sm:text-2xl">
                  {patient.name} — Week {plan.week} Dosing
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
              <span className="rounded-md bg-surface-container-low px-3 py-1.5 font-semibold text-on-surface">
                {plan.items.length} exercises
              </span>
              <span className="rounded-md bg-secondary-container/75 px-3 py-1.5 font-semibold text-on-secondary-container">
                ~{estMinutes} min/day
              </span>
              {strictestLimit !== undefined ? (
                <span className="rounded-md bg-warning-container px-3 py-1.5 font-semibold text-warning">
                  VAS ≤ {strictestLimit}/10
                </span>
              ) : null}
              <Link
                to={`/clients/${patient.id}/library`}
                className="inline-flex items-center gap-1 rounded-md border border-primary/30 bg-surface-container-lowest px-3 py-1.5 font-body text-xs font-semibold text-primary hover:bg-surface-container-low">
                <Plus className="h-3.5 w-3.5" />
                Add Exercises
              </Link>
            </div>
          </div>

          {/* Plan Meta Controls */}
          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-outline-variant/40 pt-4 sm:grid-cols-2 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <label htmlFor="plan-title-input" className="block text-xs font-semibold text-on-surface-variant">
                Plan title / clinical focus
              </label>
              <input
                id="plan-title-input"
                type="text"
                value={plan.title}
                onChange={(e) => updatePlanMeta(patient.id, { title: e.target.value })}
                className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm font-medium text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 lg:col-span-4">
              <div>
                <label htmlFor="plan-week-input" className="block text-xs font-semibold text-on-surface-variant">
                  Week
                </label>
                <input
                  id="plan-week-input"
                  type="number"
                  min={1}
                  max={52}
                  value={plan.week}
                  onChange={(e) =>
                    updatePlanMeta(patient.id, { week: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-2 font-mono text-sm font-semibold text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="plan-total-weeks-input" className="block text-xs font-semibold text-on-surface-variant">
                  Of weeks
                </label>
                <input
                  id="plan-total-weeks-input"
                  type="number"
                  min={1}
                  max={52}
                  value={plan.totalWeeks}
                  onChange={(e) =>
                    updatePlanMeta(patient.id, { totalWeeks: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-2 font-mono text-sm font-semibold text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="plan-sessions-input" className="block text-xs font-semibold text-on-surface-variant">
                  Sessions/day
                </label>
                <input
                  id="plan-sessions-input"
                  type="number"
                  min={1}
                  max={4}
                  value={plan.sessionsPerDay}
                  onChange={(e) =>
                    updatePlanMeta(patient.id, {
                      sessionsPerDay: Math.min(4, Math.max(1, Number(e.target.value) || 1)),
                    })
                  }
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-2 font-mono text-sm font-semibold text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-4">
              <label htmlFor="plan-precaution-input" className="flex items-center gap-1 text-xs font-semibold text-on-error-container">
                <AlertTriangle className="h-3.5 w-3.5" />
                Clinical precaution / red flag
              </label>
              <input
                id="plan-precaution-input"
                type="text"
                value={patient.precaution ?? ''}
                onChange={(e) => updatePatientPrecaution(patient.id, e.target.value)}
                placeholder="e.g. Avoid loaded lumbar flexion"
                className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Inline Exercise Dosing Cards */}
        {plan.items.length === 0 ? (
          <div className="mt-6 rounded-lg border border-dashed border-outline-variant bg-surface-container-lowest p-10 text-center shadow-clinical">
            <h2 className="font-headline text-lg font-semibold text-on-surface">
              No exercises in this plan yet
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              Head back to the Exercise Library to select exercises or apply a clinical protocol.
            </p>
            <Link
              to={`/clients/${patient.id}/library`}
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm hover:bg-primary-container">
              <ArrowLeft className="h-4 w-4" />
              Select Exercises in Library
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {plan.items.map((item, idx) => {
              const ex = getExercise(item.exerciseId);
              const scheduleValues = SCHEDULE_OPTIONS.includes(
                item.schedule as (typeof SCHEDULE_OPTIONS)[number],
              )
                ? SCHEDULE_OPTIONS
                : [item.schedule, ...SCHEDULE_OPTIONS];

              return (
                <article
                  key={item.id}
                  className="rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-5 shadow-clinical">
                  {/* Top Row: Identity + Order + Schedule + Progression + Delete */}
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div className="flex flex-col items-center gap-1 pt-0.5">
                        <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => movePlanItem(patient.id, item.id, 'up')}
                          aria-label={`Move ${ex.name} up`}
                          className="rounded-sm p-0.5 text-on-surface-variant hover:bg-surface-container-low disabled:opacity-25">
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === plan.items.length - 1}
                          onClick={() => movePlanItem(patient.id, item.id, 'down')}
                          aria-label={`Move ${ex.name} down`}
                          className="rounded-sm p-0.5 text-on-surface-variant hover:bg-surface-container-low disabled:opacity-25">
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <ExerciseIllustration
                        exerciseId={item.exerciseId}
                        onClick={() => setDemoItem(item)}
                        className="h-20 w-28 shrink-0"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-title text-lg font-semibold text-on-surface">
                            {ex.name}
                          </h2>
                          {ex.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-sm bg-surface-container-low px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
                              {tag}
                            </span>
                          ))}
                        </div>
                        <p className="mt-0.5 font-mono text-xs font-medium text-primary tabular-nums">
                          {formatDosingLong(item.dosing)}
                        </p>
                        <p className="mt-0.5 text-xs text-on-surface-variant">{ex.summary}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
                      <div>
                        <label htmlFor={`schedule-${item.id}`} className="sr-only">
                          Schedule for {ex.name}
                        </label>
                        <select
                          id={`schedule-${item.id}`}
                          value={item.schedule}
                          onChange={(e) =>
                            updatePlanItem(patient.id, item.id, { schedule: e.target.value })
                          }
                          className="rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none">
                          {scheduleValues.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>

                      <input
                        type="text"
                        value={item.progression ?? ''}
                        aria-label={`Progression badge for ${ex.name}`}
                        onChange={(e) =>
                          updatePlanItem(patient.id, item.id, {
                            progression: e.target.value || undefined,
                          })
                        }
                        placeholder="Progression tag (e.g. +2s hold)"
                        className="w-40 rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-1.5 text-xs font-medium text-secondary placeholder:text-outline focus:border-primary focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => removePlanItem(patient.id, item.id)}
                        aria-label={`Remove ${ex.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant/60 text-error transition hover:border-error hover:bg-error-container/60">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Inline 4-Parameter Tabular Dosing Steppers */}
                  <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    <InlineStepper
                      label="Sets"
                      value={item.dosing.sets}
                      min={1}
                      max={10}
                      onChange={(sets) => updateDosing(patient.id, item.id, { sets })}
                    />
                    <InlineStepper
                      label="Reps"
                      value={item.dosing.reps}
                      min={1}
                      max={30}
                      onChange={(reps) => updateDosing(patient.id, item.id, { reps })}
                    />
                    <InlineStepper
                      label={item.dosing.timeMode === 'tempo' ? 'Tempo' : 'Hold'}
                      value={item.dosing.seconds}
                      min={0}
                      max={60}
                      suffix="s"
                      labelAccessory={
                        <button
                          type="button"
                          onClick={() =>
                            updateDosing(patient.id, item.id, {
                              timeMode: item.dosing.timeMode === 'hold' ? 'tempo' : 'hold',
                            })
                          }
                          className="rounded-sm bg-surface-container-lowest px-1.5 py-0.5 text-[10px] font-semibold text-primary shadow-sm hover:bg-primary hover:text-on-primary">
                          Switch to {item.dosing.timeMode === 'hold' ? 'Tempo' : 'Hold'}
                        </button>
                      }
                      onChange={(seconds) => updateDosing(patient.id, item.id, { seconds })}
                    />
                    <InlineStepper
                      label="VAS Pain Limit ≤"
                      value={item.dosing.painLimit}
                      min={0}
                      max={10}
                      suffix="/10"
                      warning={item.dosing.painLimit > 4}
                      onChange={(painLimit) => updateDosing(patient.id, item.id, { painLimit })}
                    />
                  </div>

                  {/* Inline Form Cue + Patient Note */}
                  <div className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-12">
                    <div className={item.patientNote ? 'lg:col-span-8' : 'lg:col-span-12'}>
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor={`cue-${item.id}`}
                          className="text-xs font-semibold text-on-surface-variant">
                          Form cue shown to patient
                        </label>
                        {item.cue !== ex.defaultCue ? (
                          <button
                            type="button"
                            onClick={() =>
                              updatePlanItem(patient.id, item.id, { cue: ex.defaultCue })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline">
                            <RotateCcw className="h-3 w-3" />
                            Reset default cue
                          </button>
                        ) : null}
                      </div>
                      <input
                        id={`cue-${item.id}`}
                        type="text"
                        value={item.cue}
                        onChange={(e) =>
                          updatePlanItem(patient.id, item.id, { cue: e.target.value })
                        }
                        className="mt-1 w-full rounded-md border border-outline-variant/60 bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                      />
                    </div>

                    {item.patientNote ? (
                      <div className="rounded-md border border-secondary/30 bg-secondary-container/25 px-3 py-2 lg:col-span-4">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-secondary">
                          <MessageSquare className="h-3 w-3" />
                          Latest patient note
                        </span>
                        <p className="mt-0.5 text-xs text-on-surface">{item.patientNote}</p>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Sticky Bottom Workflow Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/80 bg-surface-container-lowest/95 shadow-[0_-4px_20px_rgba(26,27,34,0.08)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            to={`/clients/${patient.id}/library`}
            className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-low">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Library
          </Link>

          <div className="flex flex-1 items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 text-xs font-semibold text-primary hover:bg-surface-container-low">
              {savedToast ? <Check className="h-3.5 w-3.5 text-secondary" /> : <Save className="h-3.5 w-3.5" />}
              {savedToast ? 'Draft saved' : 'Save Draft'}
            </button>

            <button
              type="button"
              disabled={plan.items.length === 0}
              onClick={() => navigate(`/clients/${patient.id}/share`)}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-45">
              Preview Print PDF &amp; Share
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <DemoPlayerModal
        exerciseId={demoItem?.exerciseId ?? null}
        dosing={demoItem?.dosing}
        cue={demoItem?.cue}
        onClose={() => setDemoItem(null)}
      />
    </ClinicianLayout>
  );
}
