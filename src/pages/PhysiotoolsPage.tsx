import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  ExternalLink,
  FileDown,
  FileText,
  Layers,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { type ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnatomicalDiagram } from '@/components/AnatomicalDiagram';
import {
  DEFAULT_NHS_DATABASE,
  formatAmountParts,
  parseCustomNhsDatabase,
  type BilingualExercise,
  type FreqKey,
  type GoalSpec,
  type LangMode,
  type NhsExerciseDatabase,
  type RegionSpec,
  type SideKey,
} from '@/data/physiotoolsCatalog';

interface HandoutItem {
  exerciseId: string;
  sets: number;
  reps: number;
  holdSec: number;
  freqKey: FreqKey;
  sideKey: SideKey;
}

function t(lang: LangMode, zh: string, en: string) {
  if (lang === 'zh') return zh;
  if (lang === 'en') return en;
  return `${zh} / ${en}`;
}

function triggerBlobDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function PhysiotoolsPage() {
  const [db, setDb] = useState<NhsExerciseDatabase>(DEFAULT_NHS_DATABASE);
  const [dbStatus, setDbStatus] = useState<string | null>(null);

  const [lang, setLang] = useState<LangMode>('bi');
  const [tab, setTab] = useState<'selector' | 'handout'>('selector');
  const [cols, setCols] = useState<2 | 3>(2);
  const [autoPop, setAutoPop] = useState(false);

  const [region, setRegion] = useState<RegionSpec>('all');
  const [goal, setGoal] = useState<GoalSpec>('all');
  const [protocolId, setProtocolId] = useState<string>('all');
  const [query, setQuery] = useState('');

  const [handout, setHandout] = useState<HandoutItem[]>([]);
  const [modalDraft, setModalDraft] = useState<HandoutItem | null>(null);

  const [patientName, setPatientName] = useState('陳詠詩 / Elena Chan');
  const [physioName, setPhysioName] = useState('林思雅 物理治療師 / Dr. Maya Lin, PT');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));

  const activeProtocol = useMemo(
    () => (protocolId === 'all' ? null : db.protocols.find((p) => p.id === protocolId) ?? null),
    [db.protocols, protocolId],
  );

  const activeProtocolSource = activeProtocol ? db.sources[activeProtocol.sourceId] ?? null : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const orderMap = activeProtocol
      ? new Map(activeProtocol.exerciseIds.map((eid, idx) => [eid, idx]))
      : null;

    const list = db.exercises.filter((ex) => {
      if (orderMap && !orderMap.has(ex.id)) return false;
      if (region !== 'all' && ex.region !== region) return false;
      if (goal !== 'all' && ex.goal !== goal) return false;
      if (!q) return true;
      return (
        ex.nameZh.toLowerCase().includes(q) ||
        ex.nameEn.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q)
      );
    });

    if (orderMap) {
      return [...list].sort((a, b) => (orderMap.get(a.id) ?? 999) - (orderMap.get(b.id) ?? 999));
    }
    return list;
  }, [db.exercises, activeProtocol, region, goal, query]);

  const openModal = (ex: BilingualExercise) => {
    const existing = handout.find((h) => h.exerciseId === ex.id);
    setModalDraft(
      existing
        ? { ...existing }
        : {
            exerciseId: ex.id,
            sets: ex.sets,
            reps: ex.reps,
            holdSec: ex.holdSec,
            freqKey: ex.freqKey,
            sideKey: ex.sideKey,
          },
    );
  };

  const handleSelectRegion = (next: RegionSpec) => {
    setRegion(next);
    setProtocolId('all');
    if (autoPop) {
      const first = db.exercises.find(
        (ex) => (next === 'all' || ex.region === next) && (goal === 'all' || ex.goal === goal),
      );
      if (first) openModal(first);
    }
  };

  const handleSelectProtocol = (nextId: string) => {
    setProtocolId(nextId);
    if (nextId !== 'all') {
      const proto = db.protocols.find((p) => p.id === nextId);
      if (proto) {
        setRegion('all');
        setGoal('all');
        if (autoPop) {
          const firstEx = db.exercises.find((e) => e.id === proto.exerciseIds[0]);
          if (firstEx) openModal(firstEx);
        }
      }
    }
  };

  const applyActiveProtocol = () => {
    if (!activeProtocol) return;
    setHandout((prev) => {
      const existingIds = new Set(prev.map((h) => h.exerciseId));
      const additions: HandoutItem[] = [];
      for (const eid of activeProtocol.exerciseIds) {
        if (existingIds.has(eid)) continue;
        const ex = db.exercises.find((e) => e.id === eid);
        if (ex) {
          additions.push({
            exerciseId: ex.id,
            sets: ex.sets,
            reps: ex.reps,
            holdSec: ex.holdSec,
            freqKey: ex.freqKey,
            sideKey: ex.sideKey,
          });
        }
      }
      return [...prev, ...additions];
    });
  };

  const toggleQuickAdd = (ex: BilingualExercise) => {
    setHandout((prev) => {
      if (prev.some((h) => h.exerciseId === ex.id)) {
        return prev.filter((h) => h.exerciseId !== ex.id);
      }
      return [
        ...prev,
        {
          exerciseId: ex.id,
          sets: ex.sets,
          reps: ex.reps,
          holdSec: ex.holdSec,
          freqKey: ex.freqKey,
          sideKey: ex.sideKey,
        },
      ];
    });
  };

  const saveModalToHandout = () => {
    if (!modalDraft) return;
    setHandout((prev) => {
      const exists = prev.some((h) => h.exerciseId === modalDraft.exerciseId);
      if (exists) {
        return prev.map((h) => (h.exerciseId === modalDraft.exerciseId ? modalDraft : h));
      }
      return [...prev, modalDraft];
    });
    setModalDraft(null);
  };

  const stepModal = (delta: number) => {
    if (!modalDraft || filtered.length === 0) return;
    const idx = filtered.findIndex((e) => e.id === modalDraft.exerciseId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + filtered.length) % filtered.length;
    openModal(filtered[nextIdx]);
  };

  useEffect(() => {
    if (!modalDraft) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setModalDraft(null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (filtered.length === 0) return;
        const idx = filtered.findIndex((item) => item.id === modalDraft.exerciseId);
        const nextIdx = idx < 0 ? 0 : (idx - 1 + filtered.length) % filtered.length;
        const ex = filtered[nextIdx];
        const existing = handout.find((h) => h.exerciseId === ex.id);
        setModalDraft(
          existing
            ? { ...existing }
            : {
                exerciseId: ex.id,
                sets: ex.sets,
                reps: ex.reps,
                holdSec: ex.holdSec,
                freqKey: ex.freqKey,
                sideKey: ex.sideKey,
              },
        );
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (filtered.length === 0) return;
        const idx = filtered.findIndex((item) => item.id === modalDraft.exerciseId);
        const nextIdx = idx < 0 ? 0 : (idx + 1) % filtered.length;
        const ex = filtered[nextIdx];
        const existing = handout.find((h) => h.exerciseId === ex.id);
        setModalDraft(
          existing
            ? { ...existing }
            : {
                exerciseId: ex.id,
                sets: ex.sets,
                reps: ex.reps,
                holdSec: ex.holdSec,
                freqKey: ex.freqKey,
                sideKey: ex.sideKey,
              },
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalDraft, filtered, handout]);

  const handleLoadJsonDb = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const nextDb = parseCustomNhsDatabase(String(reader.result ?? ''));
        setDb(nextDb);
        setProtocolId('all');
        setRegion('all');
        setGoal('all');
        setHandout((prev) => prev.filter((h) => nextDb.exercises.some((ex) => ex.id === h.exerciseId)));
        setDbStatus(
          t(
            lang,
            `已載入 ${file.name} (${nextDb.protocols.length} 方案 / ${nextDb.exercises.length} 運動)`,
            `Loaded ${file.name} (${nextDb.protocols.length} protocols / ${nextDb.exercises.length} exercises)`,
          ),
        );
      } catch (err) {
        setDbStatus(err instanceof Error ? err.message : 'Invalid JSON database file');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleDownloadJsonDb = () => {
    triggerBlobDownload('nhs_exercise_database.json', JSON.stringify(db, null, 2), 'application/json;charset=utf-8');
  };

  const handleExportPatientHtml = () => {
    const el = document.getElementById('pic-amount-print-sheet');
    if (!el) return;
    const doc = `<!DOCTYPE html><html lang="zh-HK"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${patientName} — 運動處方</title><script src="https://cdn.tailwindcss.com"></script><style>.no-print{display:none!important}@media print{@page{size:A4 portrait;margin:10mm}body{background:#fff}}</style></head><body class="bg-slate-50 p-4 text-slate-900"><div class="mx-auto max-w-4xl rounded-xl border border-slate-300 bg-white p-6">${el.innerHTML}</div></body></html>`;
    triggerBlobDownload('kinera_exercise_sheet.html', doc, 'text/html;charset=utf-8');
  };

  const modalExercise = modalDraft
    ? db.exercises.find((e) => e.id === modalDraft.exerciseId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-outline-variant/60 bg-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-headline text-lg font-bold text-on-surface sm:text-xl">
                {t(lang, 'Kinera × NHS 物理治療運動圖表', 'Kinera × NHS Physio Exercise Sheet')}
              </h1>
              <p className="text-xs font-medium text-on-surface-variant tabular-nums">
                NHS MSK Protocols ({db.protocols.length}) • {db.exercises.length}{' '}
                {t(lang, '組運動', 'Exercises')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Way Language Switch */}
            <div role="group" aria-label="Language" className="inline-flex rounded-md bg-surface-container p-1">
              {(
                [
                  { id: 'bi', label: '中英雙語' },
                  { id: 'zh', label: '香港繁中' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={`rounded-sm px-2.5 py-1 text-xs font-semibold transition ${
                    lang === opt.id
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}>
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTab('selector')}
              className={`rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                tab === 'selector'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'border border-outline-variant bg-surface-container-lowest text-on-surface'
              }`}>
              {t(lang, '1. 選擇運動', '1. Select Spec')}
            </button>

            <button
              type="button"
              onClick={() => setTab('handout')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
                tab === 'handout'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'border border-outline-variant bg-surface-container-lowest text-on-surface'
              }`}>
              <FileText className="h-3.5 w-3.5" />
              {t(lang, '2. 處方圖表', '2. Sheet')}
              <span className="rounded-sm bg-secondary-container px-1.5 py-0.5 font-mono text-xs font-bold text-on-secondary-container tabular-nums">
                {handout.length}
              </span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJsonDb}
              className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs font-semibold text-on-surface hover:border-primary"
              title="Download NHS JSON Database">
              <Database className="h-3.5 w-3.5 text-primary" />
              <span>JSON</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs font-semibold text-on-surface hover:border-primary">
              <Upload className="h-3.5 w-3.5 text-secondary" />
              <span>{t(lang, '載入', 'Load')}</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleLoadJsonDb}
                className="sr-only"
              />
            </label>

            <a
              href="/kinera_physiotools_standalone.html"
              download="kinera_physiotools_standalone.html"
              className="inline-flex items-center gap-1.5 rounded-md border border-secondary/40 bg-secondary-container/40 px-3 py-2 text-xs font-semibold text-on-secondary-container hover:bg-secondary-container">
              <Download className="h-3.5 w-3.5" />
              {t(lang, '離線 HTML', 'Offline HTML')}
            </a>

            <Link
              to="/clients"
              className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
              title="Client workflow">
              <Users className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {dbStatus ? (
          <div className="no-print mb-3 flex items-center justify-between rounded-md border border-secondary/40 bg-secondary-container/40 px-3 py-2 text-xs font-semibold text-on-secondary-container">
            <span>{dbStatus}</span>
            <button type="button" onClick={() => setDbStatus(null)} aria-label="Dismiss">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}

        {tab === 'selector' ? (
          <>
            {/* Compact Spec Selector */}
            <section className="no-print space-y-3 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              {/* NHS Clinical Protocol Selector Row */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-outline-variant/40 pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                    <Layers className="h-3.5 w-3.5" />
                    {t(lang, 'NHS 臨床方案', 'NHS Protocol')}
                  </span>
                  <select
                    aria-label="NHS Clinical Protocol"
                    value={protocolId}
                    onChange={(e) => handleSelectProtocol(e.target.value)}
                    className="max-w-full rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface focus:border-primary focus:outline-none">
                    <option value="all">
                      {t(lang, `全部運動 (${db.exercises.length})`, `All Exercises (${db.exercises.length})`)}
                    </option>
                    {db.protocols.map((p) => (
                      <option key={p.id} value={p.id}>
                        [{p.code}] {t(lang, p.nameZh, p.nameEn)} ({p.exerciseIds.length})
                      </option>
                    ))}
                  </select>
                </div>

                {activeProtocol ? (
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProtocolSource ? (
                      <a
                        href={activeProtocolSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-primary hover:border-primary">
                        <span>{activeProtocolSource.org}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                    <button
                      type="button"
                      onClick={applyActiveProtocol}
                      className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-on-secondary shadow-sm hover:opacity-95">
                      ＋{' '}
                      {t(
                        lang,
                        `套用整套方案 (${activeProtocol.exerciseIds.length})`,
                        `Apply Protocol (${activeProtocol.exerciseIds.length})`,
                      )}
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {db.regions.map((r) => {
                  const cnt =
                    r.id === 'all'
                      ? db.exercises.length
                      : db.exercises.filter((ex) => ex.region === r.id).length;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleSelectRegion(r.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                        region === r.id && !activeProtocol
                          ? 'bg-primary text-on-primary shadow-sm'
                          : 'border border-outline-variant/80 bg-surface-container-low text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
                      }`}>
                      {t(lang, r.zh, r.en)} ({cnt})
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-outline-variant/40 pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {db.goals.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGoal(g.id)}
                      className={`rounded-sm px-2.5 py-1 text-xs font-semibold transition ${
                        goal === g.id
                          ? 'bg-secondary text-on-secondary'
                          : 'border border-outline-variant/70 bg-surface-container-lowest text-on-surface-variant hover:border-secondary/40'
                      }`}>
                      {t(lang, g.zh, g.en)}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-outline" />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t(lang, '搜尋運動...', 'Search...')}
                      className="w-44 rounded-md border border-outline-variant bg-surface-container-low py-1.5 pl-8 pr-2.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>

                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs font-semibold text-on-surface-variant">
                    <input
                      type="checkbox"
                      checked={autoPop}
                      onChange={(e) => setAutoPop(e.target.checked)}
                      className="accent-primary"
                    />
                    {t(lang, '自動彈出', 'Auto-pop')}
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setProtocolId('all');
                      setRegion('all');
                      setGoal('all');
                      setQuery('');
                    }}
                    title="Reset"
                    className="rounded-md border border-outline-variant bg-surface-container-lowest p-1.5 text-on-surface-variant hover:text-on-surface">
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* Exercise Grid: JUST THE PIC + THE AMOUNT */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((ex) => {
                const saved = handout.find((h) => h.exerciseId === ex.id);
                const sets = saved?.sets ?? ex.sets;
                const reps = saved?.reps ?? ex.reps;
                const holdSec = saved?.holdSec ?? ex.holdSec;
                const freqKey = saved?.freqKey ?? ex.freqKey;
                const sideKey = saved?.sideKey ?? ex.sideKey;
                const amt = formatAmountParts(
                  sets,
                  reps,
                  holdSec,
                  freqKey,
                  sideKey,
                  lang,
                  db.frequencies,
                  db.sides,
                );
                const isAdded = !!saved;

                return (
                  <article
                    key={ex.id}
                    onClick={() => openModal(ex)}
                    className={`flex cursor-pointer flex-col justify-between gap-2.5 rounded-lg border bg-surface-container-lowest p-3 shadow-clinical transition hover:border-primary ${
                      isAdded ? 'border-secondary ring-2 ring-secondary/20' : 'border-outline-variant/60'
                    }`}>
                    <div>
                      <AnatomicalDiagram pose={ex.pose} lang={lang} heightClass="h-28" />

                      <div className="mt-2.5">
                        {lang === 'bi' ? (
                          <>
                            <h2 className="font-title text-sm font-bold text-on-surface">{ex.nameZh}</h2>
                            <p className="text-xs font-medium text-on-surface-variant">{ex.nameEn}</p>
                          </>
                        ) : (
                          <h2 className="font-title text-sm font-bold text-on-surface">
                            {lang === 'zh' ? ex.nameZh : ex.nameEn}
                          </h2>
                        )}
                      </div>

                      {/* Pure Exercise Amount Badges */}
                      <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                        <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-bold text-primary">
                          {amt.setsReps}
                        </span>
                        {amt.hold ? (
                          <span className="rounded-sm bg-secondary-container/75 px-2 py-0.5 font-bold text-on-secondary-container">
                            {amt.hold}
                          </span>
                        ) : null}
                        <span className="rounded-sm bg-surface-container px-2 py-0.5 font-semibold text-on-surface-variant">
                          {amt.freq}
                        </span>
                      </div>
                    </div>

                    <div
                      className="flex gap-1.5 border-t border-outline-variant/40 pt-2"
                      onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => openModal(ex)}
                        className="flex-1 rounded-md border border-outline-variant bg-surface-container-low py-1.5 text-xs font-semibold text-on-surface hover:border-primary">
                        {t(lang, '調校數量', 'Adjust')}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleQuickAdd(ex)}
                        className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition ${
                          isAdded
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-primary text-on-primary hover:bg-primary-container'
                        }`}>
                        {isAdded ? t(lang, '✓ 已選', '✓ Added') : t(lang, '+ 選取', '+ Add')}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          /* PRINTABLE PICTURE + AMOUNT HANDOUT SHEET */
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  aria-label="Patient Name"
                  placeholder="Patient"
                  className="w-44 rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs font-semibold"
                />
                <input
                  value={physioName}
                  onChange={(e) => setPhysioName(e.target.value)}
                  aria-label="Physiotherapist"
                  placeholder="Physiotherapist"
                  className="w-56 rounded-md border border-outline-variant bg-surface-container-low px-3 py-1.5 text-xs"
                />
                <input
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  aria-label="Date"
                  className="w-28 rounded-md border border-outline-variant bg-surface-container-low px-2.5 py-1.5 font-mono text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab('selector')}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold">
                  ← {t(lang, '繼續選運動', 'More')}
                </button>
                <button
                  type="button"
                  onClick={() => setCols((c) => (c === 2 ? 3 : 2))}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold">
                  {cols} {t(lang, '欄排版', 'Cols')}
                </button>
                <button
                  type="button"
                  onClick={handleExportPatientHtml}
                  disabled={handout.length === 0}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-on-secondary disabled:opacity-45">
                  <FileDown className="h-3.5 w-3.5" />
                  {t(lang, '匯出 HTML', 'Export HTML')}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={handout.length === 0}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary disabled:opacity-45">
                  <Printer className="h-3.5 w-3.5" />
                  {t(lang, '列印 PDF', 'Print PDF')}
                </button>
              </div>
            </div>

            <div
              id="pic-amount-print-sheet"
              className="print-sheet rounded-lg border border-outline-variant/80 bg-white p-6 shadow-clinical">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-primary pb-3">
                <h2 className="font-headline text-lg font-bold text-primary">
                  {t(lang, 'Kinera 物理治療運動處方', 'Kinera Physio Exercise Sheet')}
                </h2>
                <div className="flex flex-wrap gap-4 text-xs text-on-surface-variant">
                  <span>
                    <strong className="text-on-surface">{t(lang, '姓名：', 'Name: ')}</strong>
                    {patientName}
                  </span>
                  <span>{physioName}</span>
                  <span className="font-mono tabular-nums">{issueDate}</span>
                </div>
              </div>

              {handout.length === 0 ? (
                <div className="mt-6 rounded-lg border border-dashed border-outline-variant p-10 text-center">
                  <p className="text-sm font-bold text-on-surface">
                    {t(lang, '尚未選取任何運動', 'No exercises selected')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('selector')}
                    className="no-print mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                    {t(lang, '前往選擇運動', 'Select Exercises')}
                  </button>
                </div>
              ) : (
                <div
                  className={`mt-4 grid gap-3 ${
                    cols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
                  }`}>
                  {handout.map((item, idx) => {
                    const ex = db.exercises.find((e) => e.id === item.exerciseId);
                    if (!ex) return null;
                    const amt = formatAmountParts(
                      item.sets,
                      item.reps,
                      item.holdSec,
                      item.freqKey,
                      item.sideKey,
                      lang,
                      db.frequencies,
                      db.sides,
                    );
                    return (
                      <div
                        key={ex.id}
                        className="print-avoid-break rounded-md border border-outline-variant/75 p-3">
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <div>
                            {lang === 'bi' ? (
                              <>
                                <h3 className="font-title text-sm font-bold text-on-surface">
                                  {idx + 1}. {ex.nameZh}
                                </h3>
                                <p className="text-xs font-semibold text-on-surface-variant">
                                  {ex.nameEn}
                                </p>
                              </>
                            ) : (
                              <h3 className="font-title text-sm font-bold text-on-surface">
                                {idx + 1}. {lang === 'zh' ? ex.nameZh : ex.nameEn}
                              </h3>
                            )}
                          </div>
                          <div className="no-print flex gap-1">
                            <button
                              type="button"
                              onClick={() => openModal(ex)}
                              className="rounded border border-outline-variant px-2 py-0.5 text-xs font-semibold text-primary">
                              {t(lang, '改', 'Edit')}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHandout((prev) => prev.filter((h) => h.exerciseId !== ex.id))
                              }
                              aria-label="Remove"
                              className="rounded border border-error/30 px-1.5 py-0.5 text-xs text-error">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <AnatomicalDiagram pose={ex.pose} lang={lang} heightClass="h-28" />

                        <div className="mt-2.5 flex flex-wrap gap-1.5 font-mono text-xs tabular-nums">
                          <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-bold text-primary">
                            {amt.setsReps}
                          </span>
                          {amt.hold ? (
                            <span className="rounded-sm bg-secondary-container/75 px-2 py-0.5 font-bold text-on-secondary-container">
                              {amt.hold}
                            </span>
                          ) : null}
                          <span className="rounded-sm bg-surface-container px-2 py-0.5 font-semibold text-on-surface">
                            {amt.freq}
                          </span>
                          <span className="rounded-sm bg-surface-container px-2 py-0.5 font-semibold text-on-surface-variant">
                            {amt.side}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* POP-UP MODAL: JUST PIC + AMOUNT CONTROLS */}
      {modalExercise && modalDraft ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pt-pop-title"
          onClick={() => setModalDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 p-4 backdrop-blur-[2px]">
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-outline-variant/50 bg-background/70 px-5 py-3.5">
              <div>
                <span className="font-mono text-xs font-semibold text-primary">
                  {modalExercise.code}
                </span>
                <h2 id="pt-pop-title" className="font-headline text-lg font-bold text-on-surface">
                  {t(lang, modalExercise.nameZh, modalExercise.nameEn)}
                </h2>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  aria-label="Previous"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-1.5 hover:bg-surface-container-low">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  aria-label="Next"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-1.5 hover:bg-surface-container-low">
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalDraft(null)}
                  aria-label="Close"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-1.5 hover:bg-surface-container-low">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              {/* THE PIC */}
              <AnatomicalDiagram pose={modalExercise.pose} lang={lang} heightClass="h-44" />

              {/* THE AMOUNT */}
              <div className="grid grid-cols-3 gap-2.5">
                {(
                  [
                    { key: 'sets', label: t(lang, '組數 Sets', 'Sets'), min: 1, max: 10, suf: '' },
                    { key: 'reps', label: t(lang, '次數 Reps', 'Reps'), min: 1, max: 30, suf: '' },
                    { key: 'holdSec', label: t(lang, '維持秒數 Hold', 'Hold (s)'), min: 0, max: 60, suf: 's' },
                  ] as const
                ).map((cfg) => (
                  <div
                    key={cfg.key}
                    className="rounded-md bg-surface-container-low p-2.5 text-center">
                    <span className="block text-xs font-semibold text-on-surface-variant">
                      {cfg.label}
                    </span>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        aria-label={`Decrease ${cfg.label}`}
                        onClick={() =>
                          setModalDraft((d) =>
                            d ? { ...d, [cfg.key]: Math.max(cfg.min, d[cfg.key] - 1) } : d,
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-outline-variant bg-surface-container-lowest">
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-mono text-base font-bold text-on-surface tabular-nums">
                        {modalDraft[cfg.key]}
                        {cfg.suf}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${cfg.label}`}
                        onClick={() =>
                          setModalDraft((d) =>
                            d ? { ...d, [cfg.key]: Math.min(cfg.max, d[cfg.key] + 1) } : d,
                          )
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-outline-variant bg-surface-container-lowest">
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <div>
                  <span className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '頻率 Frequency', 'Frequency')}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {(Object.keys(db.frequencies) as FreqKey[]).map((fk) => (
                      <button
                        key={fk}
                        type="button"
                        onClick={() => setModalDraft((d) => (d ? { ...d, freqKey: fk } : d))}
                        className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${
                          modalDraft.freqKey === fk
                            ? 'bg-primary text-on-primary'
                            : 'border border-outline-variant bg-surface-container-low text-on-surface-variant'
                        }`}>
                        {t(lang, db.frequencies[fk].zh, db.frequencies[fk].en)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '側別 Side', 'Side')}
                  </span>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {(Object.keys(db.sides) as SideKey[]).map((sk) => (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => setModalDraft((d) => (d ? { ...d, sideKey: sk } : d))}
                        className={`rounded-sm px-2.5 py-1 text-xs font-semibold ${
                          modalDraft.sideKey === sk
                            ? 'bg-secondary text-on-secondary'
                            : 'border border-outline-variant bg-surface-container-low text-on-surface-variant'
                        }`}>
                        {t(lang, db.sides[sk].zh, db.sides[sk].en)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-outline-variant/50 bg-background/70 px-5 py-3.5">
              {handout.some((h) => h.exerciseId === modalExercise.id) ? (
                <button
                  type="button"
                  onClick={() => {
                    setHandout((prev) => prev.filter((h) => h.exerciseId !== modalExercise.id));
                    setModalDraft(null);
                  }}
                  className="rounded-md border border-error/40 px-3 py-2 text-xs font-semibold text-error">
                  {t(lang, '移除', 'Remove')}
                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalDraft(null)}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 text-xs font-semibold">
                  {t(lang, '關閉', 'Close')}
                </button>
                <button
                  type="button"
                  onClick={saveModalToHandout}
                  className="rounded-md bg-primary px-5 py-2 text-xs font-semibold text-on-primary shadow-sm hover:bg-primary-container">
                  {handout.some((h) => h.exerciseId === modalExercise.id)
                    ? t(lang, '✓ 更新數量', '✓ Update')
                    : t(lang, '＋ 加入處方圖表', '+ Add to Sheet')}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
