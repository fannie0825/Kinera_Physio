import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  ExternalLink,
  FileText,
  Plus,
  Search,
  SlidersHorizontal,
  X,
  XCircle,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ClinicianLayout } from '@/components/ClinicianLayout';
import { DemoPlayerModal } from '@/components/DemoPlayerModal';
import { ExerciseIllustration } from '@/components/ExerciseIllustration';
import {
  completedDays,
  estimatePlanMinutes,
  formatDosingShort,
  formatPainLimit,
  getExercise,
  initials,
  planPainLimit,
  rosterStatus,
  WEEKDAY_LETTERS,
  weekdayIndex,
} from '@/data/helpers';
import { useAppStore } from '@/data/store';
import type { DayStatus, PlanItem } from '@/data/types';

type FilterTab = 'all' | 'shared' | 'needs-action';

function statusBadgeClasses(tone: 'secondary' | 'neutral' | 'error' | 'warning') {
  switch (tone) {
    case 'secondary':
      return 'bg-secondary-container text-on-secondary-container';
    case 'warning':
      return 'bg-warning-container text-warning';
    case 'error':
      return 'bg-error-container/70 text-on-error-container';
    default:
      return 'bg-surface-container text-on-surface-variant';
  }
}

function DayBadge({ status, letter, isToday }: { status: DayStatus; letter: string; isToday: boolean }) {
  const Icon =
    status === 'done'
      ? CheckCircle2
      : status === 'partial'
        ? Clock
        : status === 'missed'
          ? XCircle
          : Circle;

  const style =
    isToday && status !== 'done'
      ? 'bg-primary text-on-primary border-primary'
      : status === 'done'
        ? 'bg-secondary-container/75 text-on-secondary-container border-transparent'
        : status === 'partial'
          ? 'bg-warning-container text-warning border-warning/25'
          : status === 'missed'
            ? 'bg-error-container/65 text-on-error-container border-error/25'
            : 'bg-surface-container-low text-on-surface-variant border-outline-variant/60';

  return (
    <div
      title={`${letter}: ${status}`}
      className={`flex flex-col items-center justify-center gap-1 rounded-md border py-2 ${style}`}>
      <span className="text-[11px] font-semibold">{letter}</span>
      <Icon className="h-3.5 w-3.5" />
    </div>
  );
}

export function ClientsPage() {
  const navigate = useNavigate();
  const patients = useAppStore((s) => s.patients);
  const addPatient = useAppStore((s) => s.addPatient);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedId, setSelectedId] = useState<string>(patients[0]?.id ?? '');
  const [demoItem, setDemoItem] = useState<PlanItem | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  // New Client Modal state
  const [newName, setNewName] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [newBirthYear, setNewBirthYear] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      const status = rosterStatus(p);
      if (filter !== 'all' && status.filter !== filter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.plan.title.toLowerCase().includes(q) ||
        p.planCode.toLowerCase().includes(q)
      );
    });
  }, [patients, query, filter]);

  const focused =
    filtered.find((p) => p.id === selectedId) ??
    patients.find((p) => p.id === selectedId) ??
    filtered[0] ??
    patients[0];

  const todayIdx = weekdayIndex();

  const handleCreateClient = (e: FormEvent) => {
    e.preventDefault();
    const yearNum = Number.parseInt(newBirthYear.trim(), 10);
    if (!newName.trim()) {
      setFormError("Enter the client's full name.");
      return;
    }
    if (!newCondition.trim()) {
      setFormError('Enter the presenting condition or rehab focus.');
      return;
    }
    if (!Number.isFinite(yearNum) || yearNum < 1920 || yearNum > 2025) {
      setFormError('Enter a valid 4-digit birth year (1920–2025).');
      return;
    }
    setFormError(null);
    const createdId = addPatient({
      name: newName.trim(),
      condition: newCondition.trim(),
      birthYear: yearNum,
      phone: newPhone.trim() || '+1 (555) 010-0000',
      email: newEmail.trim(),
    });
    setShowNewModal(false);
    setNewName('');
    setNewCondition('');
    setNewBirthYear('');
    setNewPhone('');
    setNewEmail('');
    navigate(`/clients/${createdId}/library`);
  };

  return (
    <ClinicianLayout activeStep={1}>
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Step 1 of 4 • Client Roster
            </p>
            <h1 className="mt-1 font-headline text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
              Clients &amp; Active Rehab Plans
            </h1>
            <p className="mt-1 text-sm text-on-surface-variant">
              Select a client to prescribe exercises in the library, tune dosing inline, or export a print-ready PDF.
            </p>
          </div>
          <button
            type="button"
            id="btn-new-client"
            onClick={() => setShowNewModal(true)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container">
            <Plus className="h-4 w-4" />
            New Client
          </button>
        </div>

        {/* Search + Status Filters */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
            <input
              id="client-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search clients, conditions, or plan codes..."
              aria-label="Search clients"
              className="w-full rounded-md border border-outline-variant bg-surface-container-lowest py-2.5 pl-10 pr-9 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-sm p-1 text-outline hover:text-on-surface">
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${patients.length})` },
                { id: 'shared', label: 'Shared Plans' },
                { id: 'needs-action', label: 'Needs Action' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                  filter === tab.id
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
                }`}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2-Column Master-Detail Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Client Roster Cards */}
          <section aria-label="Client roster" className="space-y-4 lg:col-span-7">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-8 text-center shadow-clinical">
                <p className="font-title text-base font-semibold text-on-surface">
                  No matching clients
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Clear your search query or switch back to all clients.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                  className="mt-4 rounded-md bg-surface-container-low px-4 py-2 text-xs font-semibold text-primary hover:bg-surface-container">
                  Show all clients
                </button>
              </div>
            ) : (
              filtered.map((p) => {
                const status = rosterStatus(p);
                const isSelected = focused?.id === p.id;
                const hasItems = p.plan.items.length > 0;
                const estMins = estimatePlanMinutes(p.plan.items);

                return (
                  <article
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`cursor-pointer rounded-lg border bg-surface-container-lowest p-5 shadow-clinical transition ${
                      isSelected
                        ? 'border-primary ring-2 ring-primary/10'
                        : 'border-outline-variant/60 hover:border-primary/50'
                    }`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-title text-sm font-semibold text-white"
                          style={{ backgroundColor: p.avatarColor }}>
                          {initials(p.name)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-title text-base font-semibold text-on-surface">
                              {p.name}
                            </h2>
                            <span
                              className={`inline-flex items-center rounded-sm px-2 py-0.5 text-[11px] font-semibold ${statusBadgeClasses(
                                status.tone,
                              )}`}>
                              {status.label}
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-on-surface-variant">
                            {hasItems
                              ? `${p.plan.title} • Week ${p.plan.week} of ${p.plan.totalWeeks}`
                              : `${p.condition} • New intake`}
                          </p>
                        </div>
                      </div>

                      <div className="text-right font-mono text-xs tabular-nums">
                        <p className={status.filter === 'shared' ? 'font-semibold text-secondary' : 'text-on-surface-variant'}>
                          {hasItems ? `${p.adherence}% adherence` : 'No exercises yet'}
                        </p>
                        <p className="mt-0.5 text-on-surface-variant">
                          {hasItems ? `${p.plan.items.length} exercises • ~${estMins}m/day` : `Code: ${p.planCode}`}
                        </p>
                      </div>
                    </div>

                    {p.precaution ? (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-sm bg-error-container/55 px-2.5 py-1 text-xs font-medium text-on-error-container">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        {p.precaution}
                      </div>
                    ) : null}

                    <div
                      className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/40 pt-3.5"
                      onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/clients/${p.id}/library`}
                          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-sm transition hover:bg-primary-container">
                          {hasItems ? 'Select & Exercise Library' : 'Build Plan in Library'}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        {hasItems ? (
                          <>
                            <Link
                              to={`/clients/${p.id}/dosing`}
                              className="inline-flex items-center gap-1.5 rounded-md bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-surface-container">
                              <SlidersHorizontal className="h-3.5 w-3.5" />
                              Inline Dosing
                            </Link>
                            <Link
                              to={`/clients/${p.id}/share`}
                              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant/70 bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-on-surface transition hover:border-primary/40">
                              <FileText className="h-3.5 w-3.5" />
                              PDF &amp; Share
                            </Link>
                          </>
                        ) : null}
                      </div>

                      {p.plan.status === 'shared' ? (
                        <Link
                          to={`/p/${p.planCode}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:underline">
                          /p/{p.planCode}
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </section>

          {/* Right: Clinical Snapshot Inspector */}
          {focused ? (
            <aside aria-label="Selected client overview" className="space-y-4 lg:sticky lg:top-24 lg:col-span-5">
              <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-12 w-12 items-center justify-center rounded-full font-title text-base font-semibold text-white"
                      style={{ backgroundColor: focused.avatarColor }}>
                      {initials(focused.name)}
                    </span>
                    <div>
                      <h2 className="font-headline text-lg font-semibold text-on-surface">
                        {focused.name}
                      </h2>
                      <p className="text-xs text-on-surface-variant">
                        {focused.plan.title} • Born {focused.birthYear} • Code{' '}
                        <span className="font-mono font-medium text-on-surface">{focused.planCode}</span>
                      </p>
                    </div>
                  </div>

                  {focused.plan.items.length > 0 ? (
                    <Link
                      to={`/p/${focused.planCode}`}
                      className="inline-flex items-center gap-1 rounded-md bg-secondary-container/75 px-2.5 py-1 text-xs font-semibold text-on-secondary-container hover:bg-secondary-container">
                      Patient View
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  ) : null}
                </div>

                {/* 3 Clinical Stat Tiles */}
                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-md bg-surface-container-low p-3">
                    <span className="block text-[11px] font-medium text-on-surface-variant">
                      Adherence
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-secondary tabular-nums">
                      {focused.adherence}%
                    </span>
                  </div>
                  <div className="rounded-md bg-surface-container-low p-3">
                    <span className="block text-[11px] font-medium text-on-surface-variant">
                      Avg Pain
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-on-surface tabular-nums">
                      {focused.avgPain}/10
                    </span>
                  </div>
                  <div className="rounded-md bg-surface-container-low p-3">
                    <span className="block text-[11px] font-medium text-on-surface-variant">
                      Pain Limit
                    </span>
                    <span className="mt-1 block font-mono text-base font-semibold text-warning tabular-nums">
                      ≤ {planPainLimit(focused.plan.items) ?? 3}/10
                    </span>
                  </div>
                </div>

                {/* 7-Day Schedule Strip */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-sm font-semibold text-on-surface">
                      Daily Schedule
                    </h3>
                    <span className="font-mono text-xs font-medium text-secondary tabular-nums">
                      {completedDays(focused.weekLog)}/7 days completed
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-7 gap-1.5">
                    {WEEKDAY_LETTERS.map((letter, idx) => (
                      <DayBadge
                        key={`${letter}-${idx}`}
                        letter={letter}
                        status={focused.weekLog[idx] ?? 'pending'}
                        isToday={idx === todayIdx}
                      />
                    ))}
                  </div>
                </div>

                {/* Pain Trend Bar Chart */}
                {focused.painTrend.length > 0 ? (
                  <div className="mt-5 rounded-md border border-outline-variant/50 bg-surface-container-low/60 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="font-title text-sm font-semibold text-on-surface">
                          Pain Trend (VAS)
                        </h3>
                        <p className="text-xs text-on-surface-variant">
                          {focused.painTrend.length >= 2
                            ? `From ${focused.painTrend[0]}/10 in W1 to ${focused.painTrend[focused.painTrend.length - 1]}/10`
                            : `Intake baseline: ${focused.painTrend[0]}/10`}
                        </p>
                      </div>
                      {focused.painTrend.length >= 2 ? (
                        <span className="rounded-sm bg-secondary-container px-2 py-0.5 font-mono text-xs font-semibold text-on-secondary-container tabular-nums">
                          {focused.painTrend[focused.painTrend.length - 1] - focused.painTrend[0] > 0 ? '+' : ''}
                          {Math.round(focused.painTrend[focused.painTrend.length - 1] - focused.painTrend[0])} pts
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 flex h-24 items-end gap-2">
                      {focused.painTrend.map((score, i) => {
                        const isLast = i === focused.painTrend.length - 1;
                        const pct = Math.max(15, Math.min(100, (score / 10) * 100));
                        return (
                          <div key={`trend-${i}`} className="flex h-full flex-1 flex-col items-center gap-1">
                            <span className="font-mono text-[11px] font-medium text-on-surface-variant tabular-nums">
                              {score}
                            </span>
                            <div className="flex w-full max-w-[28px] flex-1 items-end overflow-hidden rounded-sm bg-surface-container">
                              <div
                                className={`w-full rounded-sm transition-all ${
                                  isLast ? 'bg-primary' : 'bg-secondary'
                                }`}
                                style={{ height: `${pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-[11px] font-medium text-on-surface-variant">
                              W{i + 1}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}

                {/* Current Plan Preview */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-title text-sm font-semibold text-on-surface">
                      Active Plan ({focused.plan.items.length})
                    </h3>
                    <Link
                      to={`/clients/${focused.id}/dosing`}
                      className="text-xs font-semibold text-primary hover:underline">
                      Edit inline →
                    </Link>
                  </div>

                  {focused.plan.items.length === 0 ? (
                    <div className="mt-2.5 rounded-md border border-dashed border-outline-variant bg-surface-container-low/60 p-4 text-center">
                      <p className="text-xs text-on-surface-variant">
                        No exercises assigned yet. Start from the exercise library or clinical protocol templates.
                      </p>
                      <Link
                        to={`/clients/${focused.id}/library`}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-2 text-xs font-semibold text-on-primary">
                        Open Exercise Library
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="mt-2.5 space-y-2.5">
                      {focused.plan.items.map((item) => {
                        const ex = getExercise(item.exerciseId);
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 rounded-md border border-outline-variant/50 bg-surface-container-low/50 p-2.5">
                            <ExerciseIllustration
                              exerciseId={item.exerciseId}
                              onClick={() => setDemoItem(item)}
                              className="h-14 w-20 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="truncate font-title text-sm font-semibold text-on-surface">
                                  {ex.name}
                                </p>
                                {item.progression ? (
                                  <span className="shrink-0 rounded-sm bg-secondary-container/80 px-1.5 py-0.5 text-[10px] font-semibold text-on-secondary-container">
                                    {item.progression}
                                  </span>
                                ) : null}
                              </div>
                              <p className="font-mono text-xs text-primary tabular-nums">
                                {formatDosingShort(item.dosing)} • {formatPainLimit(item.dosing.painLimit)}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-on-surface-variant">
                                {item.cue}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      {/* New Client Modal */}
      {showNewModal ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-client-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/55 p-4 backdrop-blur-[2px]"
          onClick={() => setShowNewModal(false)}>
          <form
            onSubmit={handleCreateClient}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3">
              <div>
                <h2 id="new-client-title" className="font-headline text-lg font-semibold text-on-surface">
                  New Client Intake
                </h2>
                <p className="text-xs text-on-surface-variant">
                  Add client details, then choose exercises in Step 2.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container-low">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5">
              <div>
                <label htmlFor="new-name" className="block text-xs font-semibold text-on-surface">
                  Full name
                </label>
                <input
                  id="new-name"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Jordan Lee"
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="new-condition" className="block text-xs font-semibold text-on-surface">
                  Presenting condition / rehab focus
                </label>
                <input
                  id="new-condition"
                  type="text"
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  placeholder="e.g. Cervical Mobility, Lumbar Stabilization"
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="new-birth-year" className="block text-xs font-semibold text-on-surface">
                    Birth year
                  </label>
                  <input
                    id="new-birth-year"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    value={newBirthYear}
                    onChange={(e) => setNewBirthYear(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="1985"
                    className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="new-phone" className="block text-xs font-semibold text-on-surface">
                    Mobile number
                  </label>
                  <input
                    id="new-phone"
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="new-email" className="block text-xs font-semibold text-on-surface">
                  Email address
                </label>
                <input
                  id="new-email"
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="jordan.lee@example.com"
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              {formError ? (
                <p role="alert" className="text-xs font-medium text-error">
                  {formError}
                </p>
              ) : null}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-md border border-outline-variant px-4 py-2 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low">
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-sm hover:bg-primary-container">
                Create &amp; Open Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <DemoPlayerModal
        exerciseId={demoItem?.exerciseId ?? null}
        dosing={demoItem?.dosing}
        cue={demoItem?.cue}
        onClose={() => setDemoItem(null)}
      />
    </ClinicianLayout>
  );
}
