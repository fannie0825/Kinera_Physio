import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bolt,
  Check,
  Filter,
  Plus,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ClinicianLayout } from '@/components/ClinicianLayout';
import { DemoPlayerModal } from '@/components/DemoPlayerModal';
import { ExerciseIllustration } from '@/components/ExerciseIllustration';
import type { CategorySpec } from '@/data/exerciseCatalog';
import {
  estimatePlanMinutes,
  firstName,
  formatDosingMedium,
  formatDosingShort,
  formatPainLimit,
  getExercise,
  initials,
  planPainLimit,
  preventWidow,
} from '@/data/helpers';
import { EXERCISES, TEMPLATES } from '@/data/seed';
import { useAppStore, usePatient } from '@/data/store';
import type { GoalTag, Region } from '@/data/types';

type QuickScope = 'all' | 'favorites' | 'in-plan';

const SPECIALTIES: { id: CategorySpec; label: string }[] = [
  { id: 'all', label: 'All specialties' },
  { id: 'msk', label: 'MSK & pain' },
  { id: 'sports', label: 'Sports therapy' },
  { id: 'postop', label: 'Post-op & joint' },
  { id: 'neuro-hand', label: 'Hand, nerve & senior' },
];

const REGIONS: Region[] = [
  'Cervical',
  'Shoulder',
  'Elbow & Hand',
  'Lumbar',
  'Hip',
  'Knee',
  'Ankle & Foot',
];

const GOALS: GoalTag[] = ['Mobility', 'Strength', 'Stability', 'Balance'];

export function LibraryPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const patients = useAppStore((s) => s.patients);
  const patientFromParam = usePatient(id);
  const patient = patientFromParam ?? patients[0];

  const favoriteExerciseIds = useAppStore((s) => s.favoriteExerciseIds);
  const toggleFavoriteExercise = useAppStore((s) => s.toggleFavoriteExercise);
  const addExerciseToPlan = useAppStore((s) => s.addExerciseToPlan);
  const removePlanItem = useAppStore((s) => s.removePlanItem);
  const applyTemplate = useAppStore((s) => s.applyTemplate);

  const [scope, setScope] = useState<QuickScope>('all');
  const [selectedSpecialty, setSelectedSpecialty] = useState<CategorySpec>('all');
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null);
  const [selectedGoals, setSelectedGoals] = useState<GoalTag[]>([]);
  const [query, setQuery] = useState('');
  const [demoId, setDemoId] = useState<string | null>(null);
  const [templateToast, setTemplateToast] = useState<string | null>(null);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const planItems = useMemo(() => patient?.plan.items ?? [], [patient?.plan.items]);
  const planExerciseIds = useMemo(
    () => new Set(planItems.map((item) => item.exerciseId)),
    [planItems],
  );
  const favoriteSet = useMemo(() => new Set(favoriteExerciseIds), [favoriteExerciseIds]);

  const templateCategoryById = useMemo(
    () => new Map(TEMPLATES.map((t) => [t.id, t.category])),
    [],
  );

  const matchesSpecialty = useMemo(
    () => (ex: (typeof EXERCISES)[number], cat: CategorySpec) => {
      if (cat === 'all') return true;
      if (ex.category === cat) return true;
      return ex.protocolIds.some((pid) => templateCategoryById.get(pid) === cat);
    },
    [templateCategoryById],
  );

  const filteredExercises = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      if (scope === 'favorites' && !favoriteSet.has(ex.id)) return false;
      if (scope === 'in-plan' && !planExerciseIds.has(ex.id)) return false;
      if (!matchesSpecialty(ex, selectedSpecialty)) return false;
      if (selectedRegion && ex.region !== selectedRegion) return false;
      if (selectedGoals.length > 0 && !selectedGoals.includes(ex.goal)) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.nameZh.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q) ||
        ex.summary.toLowerCase().includes(q) ||
        ex.defaultCue.toLowerCase().includes(q) ||
        ex.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [scope, favoriteSet, planExerciseIds, matchesSpecialty, selectedSpecialty, selectedRegion, selectedGoals, query]);

  const visibleProtocols = useMemo(
    () =>
      TEMPLATES.filter(
        (tpl) =>
          (selectedSpecialty === 'all' || tpl.category === selectedSpecialty) &&
          (!selectedRegion || tpl.region === selectedRegion),
      ),
    [selectedSpecialty, selectedRegion],
  );

  if (!patient) return null;

  const toggleGoal = (goal: GoalTag) => {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal],
    );
  };

  const clearAllFilters = () => {
    setScope('all');
    setSelectedSpecialty('all');
    setSelectedRegion(null);
    setSelectedGoals([]);
    setQuery('');
  };

  const handleApplyTemplate = (templateId: string, templateName: string, replace: boolean) => {
    applyTemplate(patient.id, templateId, { replace });
    setTemplateToast(`${replace ? 'Loaded' : 'Added'} ${templateName}`);
    window.setTimeout(() => setTemplateToast(null), 2400);
  };

  const estMinutes = estimatePlanMinutes(planItems);
  const strictestLimit = planPainLimit(planItems);
  const hasActiveFilters =
    scope !== 'all' ||
    selectedSpecialty !== 'all' ||
    selectedRegion !== null ||
    selectedGoals.length > 0 ||
    query.trim() !== '';

  const conditionHaystack = `${patient.condition} ${patient.plan.title}`.toLowerCase();

  return (
    <ClinicianLayout activeStep={2}>
      <div className="mx-auto max-w-7xl px-4 pb-36 pt-6 sm:px-6">
        {/* Client Context Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
          <div className="flex items-center gap-3">
            <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-title text-sm font-semibold text-white"
              style={{ backgroundColor: patient.avatarColor }}>
              {initials(patient.name)}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-primary">
                  Step 2 of 4 • Exercise library
                </span>
                {templateToast ? (
                  <span className="inline-flex items-center gap-1 rounded-sm bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">
                    <Check className="h-3 w-3" />
                    {templateToast}
                  </span>
                ) : null}
              </div>
              <h1 className="font-headline text-xl font-semibold text-on-surface">
                Select exercises for {patient.name}
              </h1>
              <p className="text-xs text-on-surface-variant">
                {patient.plan.title} • Week {patient.plan.week} of {patient.plan.totalWeeks}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-xs font-semibold text-on-surface lg:hidden">
              <Filter className="h-3.5 w-3.5" />
              Filters &amp; protocols
            </button>
            <Link
              to="/clients"
              className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
              ← Clients
            </Link>
          </div>
        </div>

        {/* Workspace: Left Filter Sidebar + Main Library Grid */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-start">
          {/* Left Filters Sidebar */}
          <aside
            aria-label="Library filters and protocols"
            className={`w-full shrink-0 space-y-4 lg:block lg:w-72 ${
              mobileFiltersOpen ? 'block' : 'hidden'
            }`}>
            {/* Quick Views (All / Favourites / Selected) */}
            <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <h2 className="font-title text-xs font-semibold text-primary">
                Library views
              </h2>
              <div className="mt-2.5 space-y-1">
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-semibold transition ${
                    scope === 'all'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}>
                  <span>All exercises</span>
                  <span className="font-mono text-xs tabular-nums">{EXERCISES.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScope('favorites')}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-semibold transition ${
                    scope === 'favorites'
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}>
                  <span className="inline-flex items-center gap-1.5">
                    <Star
                      className={`h-3.5 w-3.5 ${
                        scope === 'favorites' ? 'fill-on-primary text-on-primary' : 'fill-warning text-warning'
                      }`}
                    />
                    Favourites
                  </span>
                  <span className="font-mono text-xs tabular-nums">{favoriteExerciseIds.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScope('in-plan')}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs font-semibold transition ${
                    scope === 'in-plan'
                      ? 'bg-secondary text-on-secondary shadow-sm'
                      : 'text-on-surface hover:bg-surface-container-low'
                  }`}>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="h-3.5 w-3.5" />
                    In {firstName(patient.name)}’s plan
                  </span>
                  <span className="font-mono text-xs tabular-nums">{planItems.length}</span>
                </button>
              </div>

              <h2 className="mt-4 font-title text-xs font-semibold text-primary">
                Specialty
              </h2>
              <div className="mt-2 space-y-1">
                {SPECIALTIES.map((sp) => {
                  const count = EXERCISES.filter((e) => matchesSpecialty(e, sp.id)).length;
                  const active = selectedSpecialty === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => setSelectedSpecialty(sp.id)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-left text-xs font-semibold transition ${
                        active
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                      }`}>
                      <span>{sp.label}</span>
                      <span className="font-mono text-xs tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Body Region & Goal Filter */}
            <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-xs font-semibold text-primary">
                  Body region
                </h2>
                {selectedRegion ? (
                  <button
                    type="button"
                    onClick={() => setSelectedRegion(null)}
                    className="text-xs font-semibold text-primary hover:underline">
                    Reset
                  </button>
                ) : null}
              </div>
              <div className="mt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedRegion(null)}
                  className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-xs transition ${
                    selectedRegion === null
                      ? 'bg-surface-container-low font-semibold text-primary'
                      : 'text-on-surface-variant hover:bg-surface-container-low/70'
                  }`}>
                  <span>All regions</span>
                  <span className="font-mono text-xs tabular-nums">
                    {EXERCISES.filter((e) => matchesSpecialty(e, selectedSpecialty)).length}
                  </span>
                </button>
                {REGIONS.map((region) => {
                  const count = EXERCISES.filter(
                    (e) => matchesSpecialty(e, selectedSpecialty) && e.region === region,
                  ).length;
                  const active = selectedRegion === region;
                  return (
                    <button
                      key={region}
                      type="button"
                      onClick={() => setSelectedRegion(active ? null : region)}
                      className={`flex w-full items-center justify-between rounded-md px-3 py-1.5 text-xs transition ${
                        active
                          ? 'bg-primary/10 font-semibold text-primary'
                          : 'text-on-surface-variant hover:bg-surface-container-low/70'
                      }`}>
                      <span>{region}</span>
                      <span className="font-mono text-xs tabular-nums">{count}</span>
                    </button>
                  );
                })}
              </div>

              <h3 className="mt-4 font-title text-xs font-semibold text-primary">
                Goal
              </h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {GOALS.map((goal) => {
                  const active = selectedGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleGoal(goal)}
                      className={`rounded-sm px-2.5 py-1 text-xs font-semibold transition ${
                        active
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                      }`}>
                      {goal}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clinical Protocols */}
            <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Bolt className="h-4 w-4 text-secondary" />
                  <h2 className="font-title text-xs font-semibold text-primary">
                    Protocols
                  </h2>
                </span>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  {visibleProtocols.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-on-surface-variant">
                One-click clinical and sports exercise bundles.
              </p>

              <div className="mt-3 space-y-2">
                {visibleProtocols.length === 0 ? (
                  <p className="text-xs text-on-surface-variant">No protocols for this filter.</p>
                ) : (
                  visibleProtocols.map((tpl) => {
                    const recommended = conditionHaystack.includes(tpl.region.toLowerCase());
                    return (
                      <div
                        key={tpl.id}
                        className={`rounded-md p-3 ${
                          recommended ? 'bg-secondary-container/40' : 'bg-surface-container-low'
                        }`}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-xs font-bold text-primary tabular-nums">
                              {tpl.code}
                            </span>
                            <p className="font-title text-xs font-semibold text-on-surface">
                              {tpl.name}
                            </p>
                            <p className="text-xs text-on-surface-variant">{tpl.nameZh}</p>
                          </div>
                          {recommended ? (
                            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-sm bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">
                              <Sparkles className="h-3 w-3" />
                              Match
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 font-mono text-xs text-on-surface-variant tabular-nums">
                          {tpl.exerciseIds.length} exercises • {tpl.minutesPerDay}m/day • VAS ≤ {tpl.defaultPainLimit}
                        </p>
                        <div className="mt-2 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleApplyTemplate(tpl.id, tpl.name, false)}
                            className="flex-1 rounded-sm bg-primary px-2 py-1 text-xs font-semibold text-on-primary hover:bg-primary-container">
                            + Append
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApplyTemplate(tpl.id, tpl.name, true)}
                            className="rounded-sm bg-surface-container-lowest px-2 py-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
                            Replace
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>

          {/* Main Library Canvas */}
          <section aria-label="Exercise library catalog" className="min-w-0 flex-1 space-y-4">
            {/* Search & Active Filter Summary */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
                <input
                  id="library-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, Chinese title, code, or form cue..."
                  aria-label="Search exercise library"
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

              <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                <span className="font-mono font-medium tabular-nums">
                  Showing {filteredExercises.length} of {EXERCISES.length}
                </span>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="rounded-sm bg-surface-container-low px-2.5 py-1 font-semibold text-primary hover:bg-surface-container">
                    Clear filters
                  </button>
                ) : null}
              </div>
            </div>

            {/* Exercise Grid */}
            {filteredExercises.length === 0 ? (
              <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-10 text-center shadow-clinical">
                <p className="font-title text-base font-semibold text-on-surface">
                  No exercises match these filters
                </p>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Try widening your specialty, region, or goal selection.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-4 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredExercises.map((ex) => {
                  const planItem = planItems.find((i) => i.exerciseId === ex.id);
                  const isAdded = !!planItem;
                  const isFav = favoriteSet.has(ex.id);

                  return (
                    <article
                      key={ex.id}
                      className={`flex flex-col justify-between rounded-lg border bg-surface-container-lowest p-4 shadow-clinical transition ${
                        isAdded
                          ? 'border-secondary ring-2 ring-secondary/15'
                          : 'border-outline-variant/60 hover:border-primary/40'
                      }`}>
                      <div>
                        <div className="relative">
                          <ExerciseIllustration
                            exerciseId={ex.id}
                            onClick={() => setDemoId(ex.id)}
                            className="h-32 w-full"
                          />
                          <button
                            type="button"
                            onClick={() => toggleFavoriteExercise(ex.id)}
                            aria-label={isFav ? `Remove ${ex.name} from favourites` : `Favourite ${ex.name}`}
                            aria-pressed={isFav}
                            className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant/60 bg-surface-container-lowest/95 shadow-sm transition hover:scale-105">
                            <Star
                              className={`h-4 w-4 ${
                                isFav ? 'fill-warning text-warning' : 'text-on-surface-variant'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="mt-3">
                          <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                            {ex.code}
                          </span>
                          <h3 className="font-title text-base font-semibold text-on-surface">
                            {ex.name}
                          </h3>
                          <p className="text-xs font-medium text-on-surface-variant">{ex.nameZh}</p>
                        </div>

                        <p className="mt-1 font-mono text-xs font-medium text-primary tabular-nums">
                          {formatDosingMedium(ex.defaultDosing)} • {formatPainLimit(ex.defaultDosing.painLimit)}
                        </p>

                        <p className="mt-1 text-xs text-on-surface-variant">{ex.summary}</p>

                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {ex.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-sm bg-surface-container-low px-2 py-0.5 text-xs font-medium text-on-surface-variant">
                              {tag}
                            </span>
                          ))}
                        </div>

                        <p className="mt-2.5 rounded-sm bg-surface-container-low/70 px-2.5 py-1.5 text-xs text-on-surface-variant">
                          <span className="font-semibold text-on-surface">Cue: </span>
                          {preventWidow(ex.defaultCue)}
                        </p>
                      </div>

                      <div className="mt-4 border-t border-outline-variant/40 pt-3">
                        {isAdded && planItem ? (
                          <button
                            type="button"
                            onClick={() => removePlanItem(patient.id, planItem.id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-secondary-container px-3 py-2 text-xs font-semibold text-on-secondary-container transition hover:bg-secondary hover:text-on-secondary">
                            <Check className="h-4 w-4" />
                            Added to plan (remove)
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addExerciseToPlan(patient.id, ex.id)}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-primary/30 bg-surface-container-low px-3 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-on-primary">
                            <Plus className="h-4 w-4" />
                            Add to plan
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Sticky Bottom Selection Tray */}
      <div
        role="region"
        aria-label="Selected exercises tray"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/80 bg-surface-container-lowest/95 shadow-[0_-4px_20px_rgba(26,27,34,0.08)] backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-title text-sm font-semibold text-on-surface">
                Selection tray ({planItems.length})
              </span>
              <span className="font-mono text-on-surface-variant tabular-nums">
                • ~{estMinutes} min/day
                {strictestLimit !== undefined ? ` • VAS ≤ ${strictestLimit}/10` : ''}
              </span>
            </div>

            {planItems.length === 0 ? (
              <p className="mt-1 text-xs text-on-surface-variant">
                Add exercises from the library or apply a protocol to start {firstName(patient.name)}’s plan.
              </p>
            ) : (
              <div className="mt-1.5 flex items-center gap-2 overflow-x-auto pb-1">
                {planItems.map((item, idx) => {
                  const ex = getExercise(item.exerciseId);
                  return (
                    <div
                      key={item.id}
                      className="inline-flex shrink-0 items-center gap-2 rounded-md border border-outline-variant/70 bg-surface-container-low py-1 pl-2.5 pr-1.5 text-xs">
                      <span className="font-mono text-xs font-semibold text-primary">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold text-on-surface">{ex.name}</span>
                      <span className="hidden font-mono text-xs text-on-surface-variant tabular-nums sm:inline">
                        {formatDosingShort(item.dosing)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removePlanItem(patient.id, item.id)}
                        aria-label={`Remove ${ex.name} from selection`}
                        className="rounded-sm p-0.5 text-on-surface-variant hover:bg-error-container hover:text-on-error-container">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              disabled={planItems.length === 0}
              onClick={() => navigate(`/clients/${patient.id}/dosing`)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto">
              Continue to inline dosing
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <DemoPlayerModal exerciseId={demoId} onClose={() => setDemoId(null)} />
    </ClinicianLayout>
  );
}
