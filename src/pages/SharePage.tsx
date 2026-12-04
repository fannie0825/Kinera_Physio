import { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  MessageSquare,
  Printer,
  QrCode,
  Send,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ClinicianLayout } from '@/components/ClinicianLayout';
import { ExerciseIllustration } from '@/components/ExerciseIllustration';
import { QrCodeSvg } from '@/components/QrCodeSvg';
import {
  estimatePlanMinutes,
  firstName,
  formatPainLimit,
  formatTime,
  getExercise,
  planPainLimit,
  WEEKDAY_LETTERS,
} from '@/data/helpers';
import { CLINICIAN, useAppStore, usePatient } from '@/data/store';
import type { ShareChannel } from '@/data/types';

const CHANNELS: { id: ShareChannel; label: string; icon: typeof MessageSquare }[] = [
  { id: 'sms', label: 'SMS Link', icon: MessageSquare },
  { id: 'email', label: 'Email', icon: Mail },
  { id: 'qr', label: 'Clinic QR', icon: QrCode },
];

export function SharePage() {
  const { id } = useParams<{ id: string }>();
  const patients = useAppStore((s) => s.patients);
  const patientFromParam = usePatient(id);
  const patient = patientFromParam ?? patients[0];

  const sharePlan = useAppStore((s) => s.sharePlan);
  const setNoteForPatient = useAppStore((s) => s.setNoteForPatient);

  const [channelOverride, setChannelOverride] = useState<ShareChannel | null>(null);
  const [noteOverride, setNoteOverride] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [justSent, setJustSent] = useState(false);

  if (!patient) return null;

  const { plan } = patient;
  const limit = planPainLimit(plan.items) ?? 3;
  const estMinutes = estimatePlanMinutes(plan.items);
  const channel: ShareChannel = channelOverride ?? plan.shareChannel ?? 'sms';
  const defaultNote =
    plan.noteForPatient ||
    `Hi ${firstName(patient.name)}, here is your Week ${plan.week} plan. Focus on controlled breathing and keep any discomfort at or below ${limit}/10.`;
  const note = noteOverride ?? defaultNote;

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://kinera-physio.vercel.app';
  const sharePath = `/p/${patient.planCode}`;
  const fullShareUrl = `${origin}${sharePath}`;
  const isActiveShared = justSent || (plan.status === 'shared' && !plan.hasUnsharedChanges);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullShareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handlePublish = () => {
    sharePlan(patient.id, channel, note.trim());
    setJustSent(true);
  };

  const handlePrint = () => {
    window.print();
  };

  const printedDate = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <ClinicianLayout activeStep={4}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Top Action Toolbar (hidden when printing) */}
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Step 4 of 4 • Print-Ready PDF &amp; Patient Share Link
            </p>
            <h1 className="mt-0.5 font-headline text-2xl font-semibold text-on-surface">
              Prescription Sheet &amp; Digital Sharing
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/clients/${patient.id}/dosing`}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-low">
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dosing
            </Link>
            <button
              type="button"
              onClick={handlePrint}
              disabled={plan.items.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:opacity-45">
              <Printer className="h-4 w-4" />
              Print / Save as PDF
            </button>
            <Link
              to={sharePath}
              className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-4 py-2 text-xs font-semibold text-on-secondary shadow-sm transition hover:bg-success">
              Open {sharePath}
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT: Print-Ready Prescription Sheet (A4 / Letter) */}
          <section aria-label="Print-ready clinical prescription sheet" className="lg:col-span-7">
            <div className="print-sheet rounded-lg border border-outline-variant/80 bg-white p-6 text-on-surface shadow-clinical sm:p-8">
              {/* Clinic Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary pb-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-white">
                    <Activity className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-headline text-lg font-bold tracking-tight text-primary">
                      KINERA PHYSIO
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                      Outpatient Sports Medicine &amp; Rehabilitation
                    </p>
                  </div>
                </div>

                <div className="text-right text-xs text-on-surface-variant">
                  <p className="font-semibold text-on-surface">
                    {CLINICIAN.displayName}, {CLINICIAN.credentials}
                  </p>
                  <p>{CLINICIAN.email}</p>
                  <p className="mt-0.5 font-mono text-[11px]">Issued {printedDate}</p>
                </div>
              </div>

              {/* Patient & Plan Metadata */}
              <div className="mt-5 grid grid-cols-2 gap-3 rounded-md bg-background p-4 sm:grid-cols-4">
                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Patient
                  </span>
                  <span className="mt-0.5 block font-title text-sm font-semibold text-on-surface">
                    {patient.name}
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant">
                    DOB {patient.birthYear}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Rehab Plan
                  </span>
                  <span className="mt-0.5 block font-title text-sm font-semibold text-on-surface">
                    {plan.title}
                  </span>
                  <span className="font-mono text-[11px] text-primary">
                    Week {plan.week} of {plan.totalWeeks}
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Daily Volume
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-semibold text-on-surface tabular-nums">
                    {plan.items.length} exercises
                  </span>
                  <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                    {plan.sessionsPerDay}× daily • ~{estMinutes} min
                  </span>
                </div>

                <div>
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Pain Threshold
                  </span>
                  <span className="mt-0.5 block font-mono text-sm font-semibold text-warning tabular-nums">
                    VAS ≤ {limit}/10
                  </span>
                  <span className="text-[11px] text-on-surface-variant">Stop if sharp pain rises</span>
                </div>
              </div>

              {patient.precaution ? (
                <div className="mt-3 flex items-center gap-2 rounded-md border border-error/25 bg-error-container/50 px-3.5 py-2 text-xs font-semibold text-on-error-container">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Precaution: {patient.precaution}</span>
                </div>
              ) : null}

              {note ? (
                <div className="mt-4 rounded-md border border-outline-variant/60 bg-surface-container-low px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                    Clinician Guidance Note
                  </p>
                  <p className="mt-1 text-sm text-on-surface">{note}</p>
                </div>
              ) : null}

              {/* Prescribed Exercises Sheet */}
              <div className="mt-5 space-y-3">
                <h2 className="font-title text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
                  Prescribed Exercises ({plan.items.length})
                </h2>

                {plan.items.length === 0 ? (
                  <p className="rounded-md border border-dashed border-outline-variant p-6 text-center text-sm text-on-surface-variant">
                    No exercises in this plan yet. Add exercises in Step 2 or Step 3.
                  </p>
                ) : (
                  plan.items.map((item, idx) => {
                    const ex = getExercise(item.exerciseId);
                    const timeStr = formatTime(item.dosing);
                    return (
                      <div
                        key={item.id}
                        className="print-avoid-break rounded-md border border-outline-variant/70 p-3.5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                          <ExerciseIllustration
                            exerciseId={item.exerciseId}
                            showDuration={false}
                            className="h-20 w-32 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-title text-base font-semibold text-on-surface">
                                {idx + 1}. {ex.name}
                              </h3>
                              <span className="text-xs font-medium text-on-surface-variant">
                                {item.schedule}
                              </span>
                            </div>

                            {/* Large Tabular Dosing Pills */}
                            <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                              <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-semibold text-primary">
                                {item.dosing.sets} sets × {item.dosing.reps} reps
                              </span>
                              {timeStr ? (
                                <span className="rounded-sm bg-secondary-container/75 px-2 py-0.5 font-semibold text-on-secondary-container">
                                  {timeStr}
                                </span>
                              ) : null}
                              <span className="rounded-sm bg-warning-container px-2 py-0.5 font-semibold text-warning">
                                {formatPainLimit(item.dosing.painLimit)}
                              </span>
                            </div>

                            <p className="mt-2 text-xs text-on-surface">
                              <span className="font-semibold text-on-surface-variant">Form cue: </span>
                              {item.cue}
                            </p>

                            {/* 7-Day Paper Check-Off Grid */}
                            <div className="mt-2.5 flex items-center gap-2 border-t border-outline-variant/40 pt-2">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-on-surface-variant">
                                Weekly log:
                              </span>
                              <div className="flex items-center gap-1.5">
                                {WEEKDAY_LETTERS.map((day, dIdx) => (
                                  <span
                                    key={`${day}-${dIdx}`}
                                    className="inline-flex h-5 w-5 items-center justify-center rounded-[4px] border border-outline-variant text-[10px] font-semibold text-on-surface-variant">
                                    {day}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Print Sheet Footer with QR Code */}
              <div className="print-avoid-break mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/70 pt-4">
                <div>
                  <p className="font-title text-sm font-semibold text-on-surface">
                    Open video demos &amp; pain check-in online
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-primary">{fullShareUrl}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Scan the QR code with your phone camera or enter code{' '}
                    <span className="font-mono font-semibold text-on-surface">{patient.planCode}</span>{' '}
                    + birth year <span className="font-mono font-semibold text-on-surface">{patient.birthYear}</span>.
                  </p>
                </div>
                <QrCodeSvg value={fullShareUrl} size={96} />
              </div>
            </div>
          </section>

          {/* RIGHT: Digital Share & Link Panel (hidden when printing) */}
          <aside
            aria-label="Digital share options"
            className="no-print space-y-4 lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-lg font-semibold text-on-surface">
                  Share Digital Plan
                </h2>
                <span className="rounded-sm bg-secondary-container px-2.5 py-0.5 text-xs font-semibold text-on-secondary-container">
                  Week {plan.week} Ready
                </span>
              </div>

              <p className="mt-1 text-xs text-on-surface-variant">
                Send an interactive link with animated demos and daily pain logging to {patient.name}.
              </p>

              {/* Channel Selector */}
              <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="Share channels">
                {CHANNELS.map((ch) => {
                  const Icon = ch.icon;
                  const active = channel === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChannelOverride(ch.id)}
                      className={`flex flex-col items-center justify-center gap-1 rounded-md px-3 py-2.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
                      }`}>
                      <Icon className="h-4 w-4" />
                      {ch.label}
                    </button>
                  );
                })}
              </div>

              {/* Recipient or QR Panel */}
              <div className="mt-4 rounded-md border border-outline-variant/60 bg-surface-container-low/60 p-4">
                {channel === 'qr' ? (
                  <div className="flex flex-col items-center gap-2 text-center">
                    <QrCodeSvg value={fullShareUrl} size={160} />
                    <p className="text-xs text-on-surface-variant">
                      Ask {firstName(patient.name)} to scan with their phone camera to open Week {plan.week} immediately.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">
                        {channel === 'sms' ? 'Patient mobile' : 'Patient email'}
                      </span>
                      <span className="font-mono text-sm font-semibold text-on-surface">
                        {channel === 'sms'
                          ? patient.phone
                          : patient.email || `${firstName(patient.name).toLowerCase()}@example.com`}
                      </span>
                    </div>
                    <span className="rounded-sm bg-secondary-container px-2 py-0.5 text-[11px] font-semibold text-on-secondary-container">
                      Verified
                    </span>
                  </div>
                )}

                {/* Copyable Share Link */}
                <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-outline-variant/70 bg-surface-container-lowest py-1.5 pl-3 pr-1.5">
                  <span className="truncate font-mono text-xs text-on-surface-variant">
                    {fullShareUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex shrink-0 items-center gap-1 rounded-sm border border-outline-variant bg-surface-container-low px-2.5 py-1 text-xs font-semibold text-primary hover:bg-surface-container">
                    {copied ? <Check className="h-3.5 w-3.5 text-secondary" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              {/* Editable Note */}
              <div className="mt-4">
                <label
                  htmlFor="share-note-textarea"
                  className="block text-xs font-semibold text-on-surface">
                  Note for {firstName(patient.name)}
                </label>
                <textarea
                  id="share-note-textarea"
                  rows={3}
                  value={note}
                  onChange={(e) => {
                    setNoteOverride(e.target.value);
                    setNoteForPatient(patient.id, e.target.value);
                  }}
                  placeholder="Add encouragement or pain limit reminders..."
                  className="mt-1.5 w-full rounded-md border border-outline-variant/70 bg-surface-container-low p-3 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              {isActiveShared ? (
                <div className="mt-4 flex items-start gap-2.5 rounded-md border border-secondary/30 bg-secondary-container/40 p-3 text-on-secondary-container">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <div className="text-xs">
                    <p className="font-semibold">Plan published to {patient.name}</p>
                    <p className="mt-0.5">
                      Live at{' '}
                      <Link to={sharePath} className="font-mono underline">
                        {sharePath}
                      </Link>{' '}
                      for Week {plan.week}.
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={plan.items.length === 0}
                  onClick={handlePublish}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:opacity-45">
                  {justSent ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
                  {justSent
                    ? `Plan Sent to ${firstName(patient.name)}`
                    : `Publish & Send to ${firstName(patient.name)}`}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  disabled={plan.items.length === 0}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-5 py-2.5 text-sm font-semibold text-on-surface transition hover:bg-surface-container-low disabled:opacity-45">
                  <Printer className="h-4 w-4 text-primary" />
                  Print / Download PDF
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </ClinicianLayout>
  );
}
