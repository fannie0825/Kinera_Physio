import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Database,
  Download,
  FileDown,
  ImagePlus,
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
import { todayKey } from '@/data/helpers';
import {
  clearClinicBranding,
  DEFAULT_CLINIC_BRANDING,
  loadClinicBranding,
  processLogoFile,
  saveClinicBranding,
  type ClinicBranding,
} from '@/data/clinicBranding';
import {
  DEFAULT_EXERCISE_DATABASE,
  exerciseMatchesCategory,
  formatAmountParts,
  parseCustomExerciseDatabase,
  type BilingualExercise,
  type CategorySpec,
  type ClinicalProtocol,
  type ExerciseDatabase,
  type FreqKey,
  type GoalSpec,
  type LangMode,
  type RegionSpec,
  type SideKey,
} from '@/data/exerciseCatalog';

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

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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

export function ExerciseSelectorPage() {
  const [db, setDb] = useState<ExerciseDatabase>(DEFAULT_EXERCISE_DATABASE);
  const [dbStatus, setDbStatus] = useState<string | null>(null);

  const [lang, setLang] = useState<LangMode>('bi');
  const [tab, setTab] = useState<'selector' | 'handout'>('selector');
  const [cols, setCols] = useState<2 | 3>(2);
  const [autoPop, setAutoPop] = useState(false);

  const [category, setCategory] = useState<CategorySpec>('all');
  const [region, setRegion] = useState<RegionSpec>('all');
  const [goal, setGoal] = useState<GoalSpec>('all');
  const [protocolId, setProtocolId] = useState<string>('all');
  const [query, setQuery] = useState('');

  const [handout, setHandout] = useState<HandoutItem[]>([]);
  const [modalDraft, setModalDraft] = useState<HandoutItem | null>(null);

  const [patientName, setPatientName] = useState('');
  const [branding, setBranding] = useState<ClinicBranding>(() => loadClinicBranding());
  const [issueDate, setIssueDate] = useState(() => todayKey());

  useEffect(() => {
    saveClinicBranding(branding);
  }, [branding]);

  const activeProtocol = useMemo(
    () => (protocolId === 'all' ? null : db.protocols.find((p) => p.id === protocolId) ?? null),
    [db.protocols, protocolId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const orderMap = activeProtocol
      ? new Map(activeProtocol.exerciseIds.map((eid, idx) => [eid, idx]))
      : null;

    const list = db.exercises.filter((ex) => {
      if (orderMap && !orderMap.has(ex.id)) return false;
      if (!orderMap && !exerciseMatchesCategory(ex, category, db.protocols)) return false;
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
  }, [db.exercises, db.protocols, activeProtocol, category, region, goal, query]);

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
        (ex) =>
          exerciseMatchesCategory(ex, category, db.protocols) &&
          (next === 'all' || ex.region === next) &&
          (goal === 'all' || ex.goal === goal),
      );
      if (first) openModal(first);
    }
  };

  const visibleProtocols = useMemo(
    () =>
      db.protocols.filter(
        (p) => (category === 'all' || p.category === category) && (region === 'all' || p.region === region),
      ),
    [db.protocols, category, region],
  );

  const handleSelectCategory = (next: CategorySpec) => {
    setCategory(next);
    setProtocolId('all');
    setRegion('all');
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

  const applyProtocol = (proto: ClinicalProtocol | null) => {
    if (!proto) return;
    setHandout((prev) => {
      const existingIds = new Set(prev.map((h) => h.exerciseId));
      const additions: HandoutItem[] = [];
      for (const eid of proto.exerciseIds) {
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

  const applyActiveProtocol = () => applyProtocol(activeProtocol);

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
        const nextDb = parseCustomExerciseDatabase(String(reader.result ?? ''));
        setDb(nextDb);
        setProtocolId('all');
        setCategory('all');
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

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const logoDataUrl = await processLogoFile(file);
      setBranding((prev) => ({ ...prev, logoDataUrl }));
      setDbStatus(t(lang, '已更新診所標誌（儲存於本機）', 'Clinic logo updated (saved locally)'));
    } catch (err) {
      setDbStatus(
        err instanceof Error
          ? err.message
          : t(lang, '無法載入標誌圖片', 'Could not load logo image'),
      );
    }
  };

  const handleRemoveLogo = () => {
    setBranding((prev) => ({ ...prev, logoDataUrl: '' }));
  };

  const handleResetBranding = () => {
    clearClinicBranding();
    setBranding({ ...DEFAULT_CLINIC_BRANDING });
    setDbStatus(t(lang, '已重設診所資料', 'Clinic branding cleared'));
  };

  const hasBranding =
    branding.clinicName.trim().length > 0 ||
    branding.therapistName.trim().length > 0 ||
    branding.logoDataUrl.length > 0;

  const handleDownloadJsonDb = () => {
    triggerBlobDownload('kinera_exercise_database.json', JSON.stringify(db, null, 2), 'application/json;charset=utf-8');
  };

  const handleDownloadOfflineHtml = async () => {
    try {
      const res = await fetch('/kinera_exercise_sheet_standalone.html', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const template = await res.text();
      const exTagRe = /(<script id="kinera-exercise-db" type="application\/json">)[\s\S]*?(<\/script>)/;
      if (!exTagRe.test(template)) {
        throw new Error('Offline HTML template is missing embedded database tag');
      }
      const encodedDb = JSON.stringify(db).replace(/<\//g, '<\\/');
      const updated = template.replace(
        exTagRe,
        () => `<script id="kinera-exercise-db" type="application/json">${encodedDb}</script>`,
      );
      triggerBlobDownload('kinera_exercise_sheet_standalone.html', updated, 'text/html;charset=utf-8');
    } catch (err) {
      setDbStatus(
        t(
          lang,
          `無法下載離線 HTML：${err instanceof Error ? err.message : '載入失敗'}`,
          `Could not download offline HTML: ${err instanceof Error ? err.message : 'fetch failed'}`,
        ),
      );
    }
  };

  const handleExportPatientHtml = () => {
    const el = document.getElementById('pic-amount-print-sheet');
    if (!el || handout.length === 0) return;
    const svgs = Array.from(el.querySelectorAll('svg'));
    const sLbl = escapeHtml(lang === 'en' ? 'START' : lang === 'zh' ? '起始' : '起始 START');
    const eLbl = escapeHtml(lang === 'en' ? 'END' : lang === 'zh' ? '終點' : '終點 END');
    const clinicTrimmed = branding.clinicName.trim();
    const therapistTrimmed = branding.therapistName.trim();
    const patientTrimmed = patientName.trim();
    const headerTitle = escapeHtml(
      clinicTrimmed || t(lang, 'Kinera 物理治療運動處方', 'Kinera Physio Exercise Sheet'),
    );
    const headerSubtitle = clinicTrimmed
      ? escapeHtml(t(lang, '物理治療運動處方', 'Physiotherapy Exercise Sheet'))
      : '';
    const logoHtml = branding.logoDataUrl
      ? `<img src="${escapeHtml(branding.logoDataUrl)}" alt="" style="height:40px;width:auto;max-width:140px;object-fit:contain;display:block;"/>`
      : '';
    const nameLbl = escapeHtml(t(lang, '姓名：', 'Name: '));
    const patientValueHtml = patientTrimmed
      ? escapeHtml(patientTrimmed)
      : `<span style="display:inline-block;min-width:96px;border-bottom:1px solid #c4c5d5;">&nbsp;</span>`;
    const therapistMetaHtml = therapistTrimmed
      ? `<span>${escapeHtml(therapistTrimmed)}</span>`
      : '';
    const cardsHtml = handout
      .map((item, idx) => {
        const ex = db.exercises.find((e) => e.id === item.exerciseId);
        if (!ex) return '';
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
        const startSvg = svgs[idx * 2]?.outerHTML ?? '';
        const endSvg = svgs[idx * 2 + 1]?.outerHTML ?? '';
        const titleHtml =
          lang === 'bi'
            ? `<div style="font-size:14px;font-weight:700;">${idx + 1}. ${escapeHtml(ex.nameZh)}</div><div style="font-size:13px;font-weight:600;color:#2e303c;">${escapeHtml(ex.nameEn)}</div>`
            : `<div style="font-size:14px;font-weight:700;">${idx + 1}. ${escapeHtml(lang === 'zh' ? ex.nameZh : ex.nameEn)}</div>`;
        return (
          `<div class="print-avoid-break" style="border:1px solid #c4c5d5;border-radius:12px;padding:12px;">` +
          `<div style="margin-bottom:8px;">${titleHtml}</div>` +
          `<div class="kp-diagram">` +
          `<div class="kp-diagram-col"><div class="kp-diagram-head" style="background:#f3f5fc;color:#444653;"><span>${sLbl}</span><span style="color:#0d9488;" aria-hidden="true">→</span></div><div style="height:108px;">${startSvg}</div></div>` +
          `<div class="kp-diagram-col"><div class="kp-diagram-head" style="background:#e9f8f5;color:#006a61;"><span>${eLbl}</span></div><div style="height:108px;">${endSvg}</div></div>` +
          `</div>` +
          `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;" class="tabular-nums">` +
          `<span class="kp-badge kp-b-blue">${escapeHtml(amt.setsReps)}</span>` +
          (amt.hold ? `<span class="kp-badge kp-b-teal">${escapeHtml(amt.hold)}</span>` : '') +
          `<span class="kp-badge kp-b-gray">${escapeHtml(amt.freq)}</span>` +
          `<span class="kp-badge kp-b-gray">${escapeHtml(amt.side)}</span>` +
          `</div></div>`
        );
      })
      .join('');
    const titleParts = [patientTrimmed, clinicTrimmed || 'Kinera 運動處方'].filter(Boolean);
    const title = escapeHtml(titleParts.join(' — '));
    const body =
      `<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;border-bottom:2px solid #00288e;padding-bottom:10px;">` +
      `<div style="display:flex;align-items:center;gap:12px;">${logoHtml}` +
      `<div><div style="font-size:18px;font-weight:700;color:#00288e;">${headerTitle}</div>` +
      (headerSubtitle
        ? `<div style="font-size:12px;font-weight:600;color:#444653;">${headerSubtitle}</div>`
        : '') +
      `</div></div>` +
      `<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:14px;font-size:12px;color:#444653;">` +
      `<span><strong style="color:#1a1b22;">${nameLbl}</strong>${patientValueHtml}</span>` +
      therapistMetaHtml +
      `<span style="font-family:monospace;" class="tabular-nums">${escapeHtml(issueDate.trim())}</span>` +
      `</div></div>` +
      `<div style="display:grid;grid-template-columns:repeat(${cols},minmax(0,1fr));gap:12px;margin-top:14px;">${cardsHtml}</div>`;
    const doc =
      `<!DOCTYPE html><html lang="zh-HK"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${title}</title>` +
      `<style>*,*::before,*::after{box-sizing:border-box}body{margin:0;padding:16px;background:#f6f8fc;color:#1a1b22;font-family:"DM Sans",-apple-system,BlinkMacSystemFont,"Noto Sans HK","PingFang HK","Microsoft JhengHei",sans-serif;line-height:1.45}.wrap{max-width:920px;margin:0 auto;background:#fff;border:1px solid #c4c5d5;border-radius:16px;padding:24px}.no-print{display:none!important}.tabular-nums{font-variant-numeric:tabular-nums}.print-avoid-break{break-inside:avoid;page-break-inside:avoid}.kp-diagram{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border:1px solid #c4c5d5;border-radius:12px;overflow:hidden;background:#f8faff}.kp-diagram-col+.kp-diagram-col{border-left:1px solid #c4c5d5}.kp-diagram-head{display:flex;align-items:center;justify-content:space-between;padding:4px 10px;font-size:12px;font-weight:700;line-height:1.25;border-bottom:1px solid #e6e9f4}.kp-badge{display:inline-flex;border-radius:6px;padding:2px 8px;font-size:12px;font-weight:700}.kp-b-blue{background:#e8eeff;color:#00288e;font-family:monospace}.kp-b-teal{background:#d6f6f0;color:#006a61;font-family:monospace}.kp-b-gray{background:#eeedf7;color:#444653}@media print{@page{size:A4 portrait;margin:10mm}body{background:#fff;padding:0}.wrap{border:none;padding:0}}</style>` +
      `</head><body><div class="wrap">${body}</div></body></html>`;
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
                {t(lang, 'Kinera 物理治療及運動復康圖表', 'Kinera Physio & Sports Exercise Sheet')}
              </h1>
              <p className="text-xs font-medium text-on-surface-variant tabular-nums">
                {db.protocols.length} {t(lang, '套方案', 'protocols')} • {db.exercises.length}{' '}
                {t(lang, '組運動', 'exercises')}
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
              {t(lang, '1. 選擇運動', '1. Select exercises')}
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
              title={t(lang, '下載 JSON 資料庫', 'Download JSON database')}>
              <Database className="h-3.5 w-3.5 text-primary" />
              <span>JSON</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs font-semibold text-on-surface hover:border-primary">
              <Upload className="h-3.5 w-3.5 text-secondary" />
              <span>{t(lang, '載入 JSON', 'Load JSON')}</span>
              <input
                type="file"
                accept=".json,application/json"
                onChange={handleLoadJsonDb}
                className="sr-only"
              />
            </label>

            <button
              type="button"
              onClick={handleDownloadOfflineHtml}
              className="inline-flex items-center gap-1.5 rounded-md border border-secondary/40 bg-secondary-container/40 px-3 py-2 text-xs font-semibold text-on-secondary-container hover:bg-secondary-container">
              <Download className="h-3.5 w-3.5" />
              {t(lang, '離線 HTML', 'Offline HTML')}
            </button>

            <Link
              to="/clients"
              className="inline-flex items-center gap-1 rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
              title={t(lang, '客戶管理工作流程', 'Client workflow')}
              aria-label={t(lang, '客戶管理工作流程', 'Client workflow')}>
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
            <div className="no-print flex flex-col gap-5 lg:flex-row lg:items-start">
              {/* Left column: search, specialty, region, goal & protocols */}
              <aside
                aria-label={t(lang, '篩選', 'Filters')}
                className="w-full shrink-0 space-y-4 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:w-72 lg:overflow-y-auto lg:pb-2">
                <section className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-on-surface-variant" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        aria-label={t(lang, '搜尋運動', 'Search exercises')}
                        placeholder={t(lang, '搜尋運動...', 'Search...')}
                        className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-8 pr-2.5 text-xs text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProtocolId('all');
                        setCategory('all');
                        setRegion('all');
                        setGoal('all');
                        setQuery('');
                      }}
                      title={t(lang, '重設', 'Reset')}
                      aria-label={t(lang, '重設篩選', 'Reset filters')}
                      className="rounded-md border border-outline-variant bg-surface-container-lowest p-2 text-on-surface-variant hover:text-on-surface">
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <label className="mt-2.5 flex cursor-pointer items-center gap-2 text-xs font-semibold text-on-surface-variant">
                    <input
                      type="checkbox"
                      checked={autoPop}
                      onChange={(e) => setAutoPop(e.target.checked)}
                      className="accent-primary"
                    />
                    {t(lang, '選擇後自動彈出', 'Auto-pop on select')}
                  </label>

                  <h2 className="mb-2 mt-4 text-xs font-bold text-primary">
                    {t(lang, '專科分類', 'Specialty')}
                  </h2>
                  <div className="flex flex-col gap-1">
                    {db.categories.map((c) => {
                      const cnt = db.exercises.filter((ex) => exerciseMatchesCategory(ex, c.id, db.protocols)).length;
                      const active = category === c.id;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectCategory(c.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? 'bg-primary text-on-primary'
                              : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                          }`}>
                          <span>{t(lang, c.zh, c.en)}</span>
                          <span className="font-mono tabular-nums">{cnt}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
                  <h2 className="mb-2 text-xs font-bold text-primary">{t(lang, '身體部位', 'Body region')}</h2>
                  <div className="flex flex-col gap-1">
                    {db.regions.map((r) => {
                      const cnt = db.exercises.filter(
                        (ex) =>
                          exerciseMatchesCategory(ex, category, db.protocols) && (r.id === 'all' || ex.region === r.id),
                      ).length;
                      const active = region === r.id && !activeProtocol;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleSelectRegion(r.id)}
                          className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-xs font-semibold transition ${
                            active
                              ? 'bg-primary text-on-primary'
                              : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                          }`}>
                          <span>{t(lang, r.zh, r.en)}</span>
                          <span className="font-mono tabular-nums">{cnt}</span>
                        </button>
                      );
                    })}
                  </div>

                  <h2 className="mb-2 mt-4 text-xs font-bold text-primary">{t(lang, '訓練目標', 'Goal')}</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {db.goals.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGoal(g.id)}
                        className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition ${
                          goal === g.id
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                        }`}>
                        {t(lang, g.zh, g.en)}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
                  <h2 className="mb-2 flex items-center justify-between gap-2 text-xs font-bold text-primary">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="h-3.5 w-3.5" />
                      {t(lang, '臨床及運動方案', 'Protocols')}
                    </span>
                    <span className="font-mono tabular-nums text-on-surface-variant">{visibleProtocols.length}</span>
                  </h2>
                  {visibleProtocols.length === 0 ? (
                    <p className="text-xs text-on-surface-variant">
                      {t(lang, '此篩選沒有對應方案', 'No protocols for this filter')}
                    </p>
                  ) : (
                    <ul className="space-y-1.5">
                      {visibleProtocols.map((p) => {
                        const active = protocolId === p.id;
                        return (
                          <li
                            key={p.id}
                            className={`rounded-md p-3 transition ${
                              active ? 'bg-secondary-container/50' : 'bg-surface-container-low'
                            }`}>
                            <button
                              type="button"
                              onClick={() => handleSelectProtocol(active ? 'all' : p.id)}
                              aria-pressed={active}
                              className="block w-full text-left">
                              <span className="font-mono text-xs font-bold text-primary tabular-nums">{p.code}</span>
                              <span className="mt-0.5 block text-xs font-semibold leading-snug text-on-surface">
                                {t(lang, p.nameZh, p.nameEn)}
                              </span>
                            </button>
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <span className="text-xs text-on-surface-variant tabular-nums">
                                {p.exerciseIds.length} {t(lang, '組運動', 'exercises')}
                              </span>
                              <button
                                type="button"
                                onClick={() => applyProtocol(p)}
                                className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-on-secondary hover:opacity-95">
                                + {t(lang, '套用', 'Apply')}
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
              </aside>

              {/* Right column: Pic + Amount exercise grid */}
              <section className="min-w-0 flex-1" aria-label={t(lang, '運動', 'Exercises')}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-container-low px-4 py-2.5">
                  <p className="text-xs font-semibold text-on-surface-variant tabular-nums">
                    {t(
                      lang,
                      `顯示 ${filtered.length} / ${db.exercises.length} 組運動`,
                      `Showing ${filtered.length} of ${db.exercises.length} exercises`,
                    )}
                  </p>
                  {activeProtocol ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-primary">
                        <span className="font-mono tabular-nums">{activeProtocol.code}</span>{' '}
                        {t(lang, activeProtocol.nameZh, activeProtocol.nameEn)}
                      </span>
                      <button
                        type="button"
                        onClick={applyActiveProtocol}
                        className="rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-on-secondary hover:opacity-95">
                        +{' '}
                        {t(
                          lang,
                          `套用整套方案 (${activeProtocol.exerciseIds.length})`,
                          `Apply protocol (${activeProtocol.exerciseIds.length})`,
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setProtocolId('all')}
                        aria-label={t(lang, '清除方案', 'Clear protocol')}
                        className="rounded-md p-1.5 text-on-surface-variant hover:bg-surface-container hover:text-on-surface">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {filtered.length === 0 ? (
                  <p className="rounded-lg bg-surface-container-low px-4 py-10 text-center text-sm text-on-surface-variant">
                    {t(lang, '沒有符合的運動，請調整篩選。', 'No matching exercises. Adjust the filters.')}
                  </p>
                ) : null}

                {/* Exercise Grid: JUST THE PIC + THE AMOUNT */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
                            <p className="text-xs font-medium text-on-surface/85">{ex.nameEn}</p>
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
                        {isAdded ? t(lang, '✓ 已加入', '✓ Added') : t(lang, '+ 加入', '+ Add')}
                      </button>
                    </div>
                  </article>
                );
              })}
                </div>
              </section>
            </div>
          </>
        ) : (
          /* PRINTABLE PICTURE + AMOUNT HANDOUT SHEET */
          <div className="space-y-4">
            <div className="no-print space-y-3 rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    aria-label={t(lang, '病人姓名', 'Patient name')}
                    placeholder={t(lang, '病人姓名（選填）', 'Patient name (optional)')}
                    className="w-48 rounded-md bg-surface-container-low px-3 py-1.5 text-xs font-semibold text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <input
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    aria-label={t(lang, '日期', 'Date')}
                    className="w-28 rounded-md bg-surface-container-low px-2.5 py-1.5 font-mono text-xs text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setTab('selector')}
                    className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold">
                    ← {t(lang, '繼續選擇運動', 'More')}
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

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-outline-variant/40 pt-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    value={branding.clinicName}
                    onChange={(e) => setBranding((prev) => ({ ...prev, clinicName: e.target.value }))}
                    aria-label={t(lang, '診所名稱', 'Clinic name')}
                    placeholder={t(lang, '診所名稱（選填）', 'Clinic name (optional)')}
                    className="w-52 rounded-md bg-surface-container-low px-3 py-1.5 text-xs text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <input
                    value={branding.therapistName}
                    onChange={(e) =>
                      setBranding((prev) => ({ ...prev, therapistName: e.target.value }))
                    }
                    aria-label={t(lang, '物理治療師', 'Physiotherapist')}
                    placeholder={t(lang, '物理治療師姓名（選填）', 'Physiotherapist (optional)')}
                    className="w-52 rounded-md bg-surface-container-low px-3 py-1.5 text-xs text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-surface-container px-2.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high">
                    <ImagePlus className="h-3.5 w-3.5 text-primary" />
                    <span>{t(lang, '上載標誌', 'Logo')}</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleLogoUpload}
                      className="sr-only"
                    />
                  </label>
                  {branding.logoDataUrl ? (
                    <div className="flex items-center gap-2">
                      <img
                        src={branding.logoDataUrl}
                        alt={t(lang, '診所標誌預覽', 'Clinic logo preview')}
                        className="h-7 w-auto max-w-[96px] rounded-sm bg-white object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="rounded-md bg-error-container/60 px-2 py-1 text-xs font-semibold text-on-error-container hover:bg-error-container">
                        {t(lang, '移除標誌', 'Remove logo')}
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-on-surface-variant">
                    {t(lang, '自動儲存於本機', 'Saved locally')}
                  </span>
                  {hasBranding ? (
                    <button
                      type="button"
                      onClick={handleResetBranding}
                      className="rounded-md px-2.5 py-1 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface">
                      {t(lang, '重設診所資料', 'Reset')}
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div
              id="pic-amount-print-sheet"
              className="print-sheet rounded-lg border border-outline-variant/80 bg-white p-6 shadow-clinical">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-primary pb-3">
                <div className="flex items-center gap-3">
                  {branding.logoDataUrl ? (
                    <img
                      src={branding.logoDataUrl}
                      alt=""
                      className="h-10 w-auto max-w-[140px] object-contain"
                    />
                  ) : null}
                  <div>
                    <h2 className="font-headline text-lg font-bold text-primary">
                      {branding.clinicName.trim() ||
                        t(lang, 'Kinera 物理治療運動處方', 'Kinera Physio Exercise Sheet')}
                    </h2>
                    {branding.clinicName.trim() ? (
                      <p className="text-xs font-semibold text-on-surface-variant">
                        {t(lang, '物理治療運動處方', 'Physiotherapy Exercise Sheet')}
                      </p>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-baseline gap-4 text-xs text-on-surface-variant">
                  <span>
                    <strong className="text-on-surface">{t(lang, '姓名：', 'Name: ')}</strong>
                    {patientName.trim() ? (
                      patientName.trim()
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-block min-w-[96px] border-b border-outline-variant">
                        &nbsp;
                      </span>
                    )}
                  </span>
                  {branding.therapistName.trim() ? <span>{branding.therapistName.trim()}</span> : null}
                  <span className="font-mono tabular-nums">{issueDate}</span>
                </div>
              </div>

              {handout.length === 0 ? (
                <div className="mt-6 rounded-lg border border-dashed border-outline-variant p-10 text-center">
                  <p className="text-sm font-bold text-on-surface">
                    {t(lang, '尚未選擇任何運動', 'No exercises selected')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('selector')}
                    className="no-print mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                    {t(lang, '前往選擇運動', 'Select exercises')}
                  </button>
                </div>
              ) : (
                <div
                  className={`mt-4 grid gap-3 ${
                    cols === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 print:grid-cols-2'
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
                                <p className="text-[13px] font-semibold text-on-surface/90">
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
                              {t(lang, '編輯', 'Edit')}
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
                    { key: 'sets', label: t(lang, '組數', 'Sets'), min: 1, max: 10, suf: '' },
                    { key: 'reps', label: t(lang, '次數', 'Reps'), min: 1, max: 30, suf: '' },
                    { key: 'holdSec', label: t(lang, '維持秒數', 'Hold (s)'), min: 0, max: 60, suf: 's' },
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
                    {t(lang, '頻率', 'Frequency')}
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
                            : 'bg-surface-container-low text-on-surface-variant'
                        }`}>
                        {t(lang, db.frequencies[fk].zh, db.frequencies[fk].en)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '側別', 'Side')}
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
                            : 'bg-surface-container-low text-on-surface-variant'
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
                    : t(lang, '＋ 加入處方圖表', '+ Add to sheet')}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
