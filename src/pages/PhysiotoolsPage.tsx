import {
  Activity,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  FileText,
  Layers,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BILINGUAL_EXERCISES,
  EQUIPMENT_SPECS,
  GOAL_SPECS,
  POSITION_SPECS,
  PROTOCOL_BUNDLES,
  REGION_SPECS,
  type BilingualExercise,
  type EquipmentSpec,
  type GoalSpec,
  type LangMode,
  type PositionSpec,
  type RegionSpec,
  type SpecOption,
} from '@/data/physiotoolsCatalog';

interface HandoutItem {
  exerciseId: string;
  sets: number;
  reps: number;
  holdSec: number;
  painLimit: number;
  freq: string;
  side: string;
  customNote: string;
}

const FREQ_OPTIONS = [
  '每日 1 次 • Once daily',
  '每日 2 次 • Twice daily',
  '每日 3 次 • 3× daily',
  '隔日 1 次 • Every other day',
  '每週 3 次 • 3× per week',
];

const SIDE_OPTIONS = [
  '雙側 • Both sides',
  '患側 • Affected side',
  '左側 • Left side',
  '右側 • Right side',
  '交替進行 • Alternating',
];

function PoseSvg({ pose, phase }: { pose: string; phase: 'start' | 'end' }) {
  const c1 = '#1E40AF';
  const c2 = '#0D9488';
  const end = phase === 'end';

  return (
    <svg viewBox="0 0 160 105" className="block h-full w-full" aria-hidden="true">
      <line x1="12" y1="92" x2="148" y2="92" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="3 3" />
      {pose === 'chin-tuck' && (
        <>
          <line x1="80" y1="14" x2="80" y2="94" stroke="#CBD5E1" strokeDasharray="3 3" strokeWidth="1.2" />
          <line x1="76" y1="48" x2="76" y2="88" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <circle cx={end ? 78 : 92} cy="30" r="10" fill="none" stroke={c1} strokeWidth="3.2" />
          {end && <path d="M104 30 L90 30 M94 26 L90 30 L94 34" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />}
        </>
      )}
      {pose === 'upper-trap' && (
        <>
          <line x1="40" y1="88" x2="120" y2="88" stroke="#94A3B8" strokeWidth="2" />
          <line x1="80" y1="46" x2="80" y2="86" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <polyline points="56,56 80,50 104,56" fill="none" stroke={c1} strokeWidth="4" strokeLinecap="round" />
          <circle cx={end ? 64 : 80} cy={end ? 32 : 28} r="10" fill="none" stroke={c1} strokeWidth="3.2" />
          {end && <path d="M84 20 Q68 18 62 24" fill="none" stroke={c2} strokeWidth="2" strokeLinecap="round" />}
        </>
      )}
      {pose === 'thoracic-ext' && (
        <>
          <circle cx="76" cy="84" r="7" fill="none" stroke={c2} strokeWidth="2.5" />
          <circle cx={end ? 40 : 42} cy={end ? 78 : 66} r="8" fill="none" stroke={c1} strokeWidth="3" />
          <path d={end ? 'M48 76 Q76 68 104 84' : 'M48 68 Q76 74 104 84'} fill="none" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <polyline points="104,84 122,64 134,90" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'band-er' && (
        <>
          <circle cx="72" cy="22" r="8" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="72" y1="31" x2="72" y2="66" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <line x1="70" y1="66" x2="66" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="74" y1="66" x2="80" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={`75,38 76,56 ${end ? '110,50' : '96,58'}`} fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <line x1={end ? 110 : 96} y1={end ? 50 : 58} x2="138" y2="56" stroke={c2} strokeWidth="2" strokeDasharray="3 3" />
        </>
      )}
      {pose === 'wall-slide' && (
        <>
          <line x1="118" y1="12" x2="118" y2="92" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="84" cy="28" r="8" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="84" y1="37" x2="82" y2="68" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="82" y1="68" x2="78" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={`86,42 112,${end ? '30 112,14' : '44 112,30'}`} fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {pose === 'scap-retract' && (
        <>
          <circle cx="76" cy="24" r="8" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="76" y1="33" x2="76" y2="66" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="76" y1="66" x2="72" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={end ? '76,40 58,48 74,48' : '76,40 108,42 118,42'} fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <line x1={end ? 74 : 118} y1="45" x2="138" y2="45" stroke={c2} strokeWidth="2" strokeDasharray="3 3" />
        </>
      )}
      {pose === 'pendulum' && (
        <>
          <rect x="108" y="54" width="24" height="38" fill="none" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="88" cy="36" r="8" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="48" y1="54" x2="84" y2="42" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="48" y1="54" x2="46" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="84" y1="44" x2={end ? 94 : 80} y2="82" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          {end && <ellipse cx="86" cy="84" rx="14" ry="4" fill="none" stroke={c2} strokeWidth="1.8" strokeDasharray="3 2" />}
        </>
      )}
      {pose === 'bird-dog' && (
        <>
          <line x1="56" y1="56" x2="100" y2="56" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <circle cx="46" cy="48" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="60" y1="58" x2="60" y2="90" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points="98,58 98,90 112,90" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          {end ? (
            <>
              <line x1="56" y1="56" x2="26" y2="50" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
              <line x1="100" y1="56" x2="136" y2="50" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              <line x1="58" y1="58" x2="56" y2="90" stroke={c2} strokeWidth="4" strokeLinecap="round" />
              <polyline points="102,58 102,90 116,90" fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
            </>
          )}
        </>
      )}
      {pose === 'dead-bug' && (
        <>
          <circle cx="38" cy="80" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="46" y1="84" x2="96" y2="84" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <line x1="54" y1="82" x2={end ? 24 : 54} y2={end ? 76 : 48} stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <polyline points="96,82 96,54 124,54" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          {end && <line x1="98" y1="82" x2="136" y2="76" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />}
        </>
      )}
      {pose === 'cat-cow' && (
        <>
          <circle cx="44" cy={end ? 64 : 50} r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <path d={end ? 'M54 58 Q78 36 102 58' : 'M54 56 Q78 68 102 56'} fill="none" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <line x1="56" y1="58" x2="56" y2="90" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points="100,58 100,90 114,90" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          {end && <path d="M78 34 L78 22 M74 26 L78 22 L82 26" fill="none" stroke={c2} strokeWidth="2" strokeLinecap="round" />}
        </>
      )}
      {pose === 'curl-up' && (
        <>
          <circle cx={end ? 46 : 40} cy={end ? 66 : 80} r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1={end ? 54 : 48} y1={end ? 70 : 84} x2="96" y2="84" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <polyline points="96,84 114,58 128,90" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="96" y1="86" x2="138" y2="86" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'glute-bridge' && (
        <>
          <circle cx="38" cy="80" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="46" y1="84" x2="96" y2={end ? 58 : 84} stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <polyline points={`96,${end ? 58 : 84} 118,56 128,90`} fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          {end && <path d="M92 48 L92 34 M88 39 L92 34 L96 39" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />}
        </>
      )}
      {pose === 'clamshell' && (
        <>
          <circle cx="42" cy="76" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="50" y1="80" x2="94" y2="80" stroke={c1} strokeWidth="6" strokeLinecap="round" />
          <polyline points="94,80 120,82 106,90" fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={`94,78 ${end ? '116,56 106,90' : '118,78 106,90'}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'hip-flexor' && (
        <>
          <circle cx={end ? 84 : 74} cy="24" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1={end ? 84 : 74} y1="32" x2={end ? 82 : 74} y2="62" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <polyline points={end ? '82,62 114,62 116,90' : '74,62 104,64 104,90'} fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={end ? '82,62 66,90 48,90' : '74,62 72,90 54,90'} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'step-down' && (
        <>
          <rect x="44" y="76" width="44" height="16" rx="2" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="72" cy={end ? 28 : 18} r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="72" y1={end ? 36 : 26} x2="70" y2={end ? 58 : 50} stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <polyline points={`70,${end ? '58 60,68 66,76' : '50 66,64 66,76'}`} fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="72" y1={end ? 58 : 50} x2="96" y2={end ? 90 : 76} stroke={c2} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {pose === 'tke' && (
        <>
          <circle cx="72" cy="22" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="72" y1="30" x2="72" y2="58" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="72" y1="58" x2="64" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={end ? '74,58 76,74 76,92' : '74,58 86,74 78,92'} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="30" y1="74" x2={end ? 76 : 86} y2="74" stroke={c2} strokeWidth="2" strokeDasharray="3 3" />
        </>
      )}
      {pose === 'split-squat' && (
        <>
          <circle cx="76" cy={end ? 32 : 20} r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="76" y1={end ? 40 : 28} x2="76" y2={end ? 64 : 54} stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <polyline points={`76,${end ? '64 104,64 104,92' : '54 96,74 102,92'}`} fill="none" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={`76,${end ? '64 60,86 48,92' : '54 58,76 50,92'}`} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'calf-raise' && (
        <>
          <circle cx="76" cy={end ? 16 : 22} r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="76" y1={end ? 24 : 30} x2="76" y2={end ? 56 : 62} stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <polyline points={end ? '76,56 76,82 88,92' : '76,62 76,90 90,90'} fill="none" stroke={c2} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points={end ? '74,56 62,72' : '74,62 62,76'} fill="none" stroke={c1} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {pose === 'sl-balance' && (
        <>
          <circle cx="78" cy="22" r="7.5" fill="none" stroke={c1} strokeWidth="3" />
          <line x1="78" y1="30" x2="78" y2="60" stroke={c1} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="78" y1="60" x2="78" y2="92" stroke={c1} strokeWidth="4.5" strokeLinecap="round" />
          <polyline points="78,60 62,74 62,84" fill="none" stroke={c2} strokeWidth="4" strokeLinecap="round" />
          <line x1="56" y1="40" x2="100" y2={end ? 38 : 40} stroke={c2} strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {pose === 'wrist-ext' && (
        <>
          <rect x="28" y="64" width="60" height="28" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="42" y1="60" x2="92" y2="60" stroke={c1} strokeWidth="6.5" strokeLinecap="round" />
          <line x1="92" y1="60" x2="114" y2={end ? 76 : 48} stroke={c2} strokeWidth="5" strokeLinecap="round" />
          <circle cx="118" cy={end ? 78 : 46} r="6" fill={c1} />
          {end && <path d="M128 52 L128 74 M124 69 L128 74 L132 69" fill="none" stroke={c2} strokeWidth="2" strokeLinecap="round" />}
        </>
      )}
    </svg>
  );
}

function DualDiagram({ pose, lang, heightClass = 'h-28' }: { pose: string; lang: LangMode; heightClass?: string }) {
  const startLbl = lang === 'en' ? 'START' : lang === 'zh' ? '起始姿勢' : '起始 START';
  const endLbl = lang === 'en' ? 'END' : lang === 'zh' ? '動作終點' : '終點 END';

  return (
    <div className="grid grid-cols-[1fr_22px_1fr] items-center overflow-hidden rounded-md border border-outline-variant/60 bg-[#F8FAFF]">
      <div className={`relative ${heightClass}`}>
        <PoseSvg pose={pose} phase="start" />
        <span className="absolute left-1.5 top-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-on-surface-variant">
          {startLbl}
        </span>
      </div>
      <div className="text-center text-xs font-bold text-accent">→</div>
      <div className={`relative border-l border-dashed border-outline-variant/70 ${heightClass}`}>
        <PoseSvg pose={pose} phase="end" />
        <span className="absolute left-1.5 top-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-secondary">
          {endLbl}
        </span>
      </div>
    </div>
  );
}

function t(lang: LangMode, zh: string, en: string) {
  if (lang === 'zh') return zh;
  if (lang === 'en') return en;
  return `${zh} / ${en}`;
}

function specLabel<T extends string>(list: SpecOption<T>[], id: T, lang: LangMode) {
  const found = list.find((item) => item.id === id);
  return found ? t(lang, found.zh, found.en) : id;
}

export function PhysiotoolsPage() {
  const [lang, setLang] = useState<LangMode>('bi');
  const [tab, setTab] = useState<'selector' | 'handout'>('selector');
  const [compact, setCompact] = useState(false);
  const [autoPop, setAutoPop] = useState(false);

  const [region, setRegion] = useState<RegionSpec>('all');
  const [goal, setGoal] = useState<GoalSpec>('all');
  const [position, setPosition] = useState<PositionSpec>('all');
  const [equipment, setEquipment] = useState<EquipmentSpec>('all');
  const [query, setQuery] = useState('');

  const [handout, setHandout] = useState<HandoutItem[]>([]);
  const [modalDraft, setModalDraft] = useState<HandoutItem | null>(null);

  // Handout metadata
  const [clinicName, setClinicName] = useState('Kinera 物理治療中心 • Kinera Physio Clinic');
  const [patientName, setPatientName] = useState('陳詠詩 / Elena Chan');
  const [physioName, setPhysioName] = useState('林思雅 註冊物理治療師 (Dr. Maya Lin, PT)');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [advice, setAdvice] = useState(
    '請按指示每日進行訓練。如運動期間出現劇痛或麻痺加劇（VAS 痛楚超過上限），請立即停止並聯絡本診所。',
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BILINGUAL_EXERCISES.filter((ex) => {
      if (region !== 'all' && ex.region !== region) return false;
      if (goal !== 'all' && ex.goal !== goal) return false;
      if (position !== 'all' && ex.position !== position) return false;
      if (equipment !== 'all' && ex.equipment !== equipment) return false;
      if (!q) return true;
      return (
        ex.nameZh.toLowerCase().includes(q) ||
        ex.nameEn.toLowerCase().includes(q) ||
        ex.code.toLowerCase().includes(q) ||
        ex.muscleZh.toLowerCase().includes(q) ||
        ex.muscleEn.toLowerCase().includes(q) ||
        ex.actionZh.toLowerCase().includes(q) ||
        ex.actionEn.toLowerCase().includes(q)
      );
    });
  }, [region, goal, position, equipment, query]);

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
            painLimit: ex.painLimit,
            freq: ex.freq,
            side: ex.side,
            customNote: '',
          },
    );
  };

  const toggleQuickAdd = (ex: BilingualExercise) => {
    setHandout((prev) => {
      if (prev.some((item) => item.exerciseId === ex.id)) {
        return prev.filter((item) => item.exerciseId !== ex.id);
      }
      return [
        ...prev,
        {
          exerciseId: ex.id,
          sets: ex.sets,
          reps: ex.reps,
          holdSec: ex.holdSec,
          painLimit: ex.painLimit,
          freq: ex.freq,
          side: ex.side,
          customNote: '',
        },
      ];
    });
  };

  const saveModalToHandout = () => {
    if (!modalDraft) return;
    setHandout((prev) => {
      const exists = prev.some((item) => item.exerciseId === modalDraft.exerciseId);
      if (exists) {
        return prev.map((item) =>
          item.exerciseId === modalDraft.exerciseId ? modalDraft : item,
        );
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

  const applyProtocolBundle = (ids: string[]) => {
    setHandout((prev) => {
      const next = [...prev];
      for (const exId of ids) {
        if (!next.some((h) => h.exerciseId === exId)) {
          const ex = BILINGUAL_EXERCISES.find((e) => e.id === exId);
          if (ex) {
            next.push({
              exerciseId: ex.id,
              sets: ex.sets,
              reps: ex.reps,
              holdSec: ex.holdSec,
              painLimit: ex.painLimit,
              freq: ex.freq,
              side: ex.side,
              customNote: '',
            });
          }
        }
      }
      return next;
    });
    setTab('handout');
  };

  const resetSpecs = () => {
    setRegion('all');
    setGoal('all');
    setPosition('all');
    setEquipment('all');
    setQuery('');
  };

  const handleExportPatientHtml = () => {
    const el = document.getElementById('react-print-sheet');
    if (!el) return;
    const doc = `<!DOCTYPE html><html lang="zh-HK"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>${patientName} — Kinera 運動處方箋</title><style>body{margin:0;padding:20px;background:#f6f8fc;color:#1a1b22;font-family:-apple-system,BlinkMacSystemFont,"Noto Sans HK","PingFang HK","Microsoft JhengHei",sans-serif;line-height:1.5}.wrap{max-width:860px;margin:0 auto;background:#fff;border:1px solid #c4c5d5;border-radius:14px;padding:24px}.no-print{display:none!important}</style></head><body><div class="wrap">${el.innerHTML}</div></body></html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kinera_patient_handout.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const modalExercise = modalDraft
    ? BILINGUAL_EXERCISES.find((e) => e.id === modalDraft.exerciseId) ?? null
    : null;

  return (
    <div className="min-h-screen bg-background text-on-background">
      {/* Sticky Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-outline-variant/60 bg-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
              <Activity className="h-5 w-5" />
            </span>
            <div>
              <h1 className="font-headline text-base font-bold text-on-surface sm:text-lg">
                {t(lang, 'Kinera 物理治療運動處方系統', 'Kinera Physio Exercise Selector')}
              </h1>
              <p className="text-xs text-on-surface-variant">
                {t(
                  lang,
                  '選擇專科規格即彈出雙語圖解及處方參數',
                  'Select a spec to pop clinical exercise details & dosing',
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Way Language Toggle */}
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex rounded-md bg-surface-container p-1">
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
              {t(lang, '1. 篩選及瀏覽運動', '1. Select Specs & Browse')}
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
              {t(lang, '2. 運動處方箋', '2. Handout')}
              <span className="rounded-sm bg-secondary-container px-1.5 py-0.5 font-mono text-[11px] font-bold text-on-secondary-container tabular-nums">
                {handout.length}
              </span>
            </button>

            <a
              href="/kinera_physiotools_standalone.html"
              download="kinera_physiotools_standalone.html"
              className="inline-flex items-center gap-1.5 rounded-md border border-secondary/40 bg-secondary-container/40 px-3 py-2 text-xs font-semibold text-on-secondary-container transition hover:bg-secondary-container">
              <Download className="h-3.5 w-3.5" />
              {t(lang, '下載離線 HTML', 'Standalone HTML')}
            </a>

            <Link
              to="/clients"
              className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
              <Users className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t(lang, '診所個案', 'Clients')}</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {tab === 'selector' ? (
          <>
            {/* Top Physiotools Spec Selector Bar */}
            <section className="no-print rounded-lg border border-outline-variant/70 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
                <div className="md:col-span-3">
                  <label htmlFor="pt-spec-region" className="block text-xs font-bold text-primary">
                    {t(lang, '步驟 A：選擇身體部位', 'Step A: Select Body Part')}
                  </label>
                  <select
                    id="pt-spec-region"
                    value={region}
                    onChange={(e) => {
                      const next = e.target.value as RegionSpec;
                      setRegion(next);
                      if (autoPop) {
                        const match = BILINGUAL_EXERCISES.find(
                          (ex) => next === 'all' || ex.region === next,
                        );
                        if (match) openModal(match);
                      }
                    }}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none">
                    {REGION_SPECS.map((r) => {
                      const cnt =
                        r.id === 'all'
                          ? BILINGUAL_EXERCISES.length
                          : BILINGUAL_EXERCISES.filter((ex) => ex.region === r.id).length;
                      return (
                        <option key={r.id} value={r.id}>
                          {t(lang, r.zh, r.en)} ({cnt})
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div className="md:col-span-3">
                  <label htmlFor="pt-spec-goal" className="block text-xs font-bold text-on-surface-variant">
                    {t(lang, '訓練目標', 'Exercise Goal')}
                  </label>
                  <select
                    id="pt-spec-goal"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as GoalSpec)}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none">
                    {GOAL_SPECS.map((g) => (
                      <option key={g.id} value={g.id}>
                        {t(lang, g.zh, g.en)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label htmlFor="pt-quick-ex" className="block text-xs font-bold text-secondary">
                    {t(lang, '步驟 B：直接選擇運動即彈出詳情', 'Step B: Quick-Pop Exercise Details')}
                  </label>
                  <select
                    id="pt-quick-ex"
                    value=""
                    onChange={(e) => {
                      const found = BILINGUAL_EXERCISES.find((ex) => ex.id === e.target.value);
                      if (found) openModal(found);
                    }}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm text-on-surface focus:border-secondary focus:outline-none">
                    <option value="">
                      {t(
                        lang,
                        `— 選擇運動立即彈出詳情 (${filtered.length} 項) —`,
                        `— Pick exercise to pop details (${filtered.length}) —`,
                      )}
                    </option>
                    {filtered.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.code} • {t(lang, ex.nameZh, ex.nameEn)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2 md:col-span-2">
                  <button
                    type="button"
                    disabled={filtered.length === 0}
                    onClick={() => filtered[0] && openModal(filtered[0])}
                    className="flex-1 rounded-md bg-secondary px-3 py-2 text-xs font-semibold text-on-secondary shadow-sm hover:bg-success disabled:opacity-45">
                    {t(lang, '彈出首項', 'Pop First')}
                  </button>
                  <button
                    type="button"
                    onClick={resetSpecs}
                    aria-label="Reset filters"
                    className="rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface">
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>

            {/* 2-Column Sidebar + Cards */}
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
              <aside className="no-print space-y-4 lg:col-span-3">
                <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
                  <label htmlFor="pt-search" className="block text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {t(lang, '關鍵字搜尋', 'Keyword Search')}
                  </label>
                  <div className="relative mt-2">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-outline" />
                    <input
                      id="pt-search"
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t(lang, '如: 收下巴, Bird-Dog, 彈力帶...', 'Search name, cue, muscle...')}
                      className="w-full rounded-md border border-outline-variant bg-surface-container-low py-2 pl-9 pr-3 text-xs text-on-surface focus:border-primary focus:outline-none"
                    />
                  </div>

                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {t(lang, '起始姿勢', 'Position')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {POSITION_SPECS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPosition(p.id)}
                        className={`rounded-sm border px-2.5 py-1 text-xs font-semibold transition ${
                          position === p.id
                            ? 'border-primary bg-primary text-on-primary'
                            : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary/40'
                        }`}>
                        {t(lang, p.zh, p.en)}
                      </button>
                    ))}
                  </div>

                  <p className="mt-4 text-xs font-bold uppercase tracking-wider text-on-surface-variant">
                    {t(lang, '所需器材', 'Equipment')}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {EQUIPMENT_SPECS.map((eq) => (
                      <button
                        key={eq.id}
                        type="button"
                        onClick={() => setEquipment(eq.id)}
                        className={`rounded-sm border px-2.5 py-1 text-xs font-semibold transition ${
                          equipment === eq.id
                            ? 'border-secondary bg-secondary text-on-secondary'
                            : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-secondary/40'
                        }`}>
                        {t(lang, eq.zh, eq.en)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clinical Protocols */}
                <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
                  <div className="flex items-center gap-1.5 text-secondary">
                    <Sparkles className="h-4 w-4" />
                    <h2 className="text-xs font-bold uppercase tracking-wider">
                      {t(lang, '常用臨床處方範本', 'Clinical Protocols')}
                    </h2>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {PROTOCOL_BUNDLES.map((pr) => (
                      <div
                        key={pr.id}
                        className="rounded-md border border-outline-variant/60 bg-surface-container-low/60 p-2.5">
                        <p className="text-xs font-bold text-on-surface">
                          {t(lang, pr.nameZh, pr.nameEn)}
                        </p>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setRegion(pr.region);
                              setGoal('all');
                              setPosition('all');
                              setEquipment('all');
                              const first = BILINGUAL_EXERCISES.find((e) => e.id === pr.ids[0]);
                              if (first) openModal(first);
                            }}
                            className="flex-1 rounded-sm border border-outline-variant bg-surface-container-lowest py-1 text-[11px] font-semibold text-on-surface hover:border-primary">
                            {t(lang, '篩選檢視', 'Filter & Pop')}
                          </button>
                          <button
                            type="button"
                            onClick={() => applyProtocolBundle(pr.ids)}
                            className="flex-1 rounded-sm bg-secondary py-1 text-[11px] font-semibold text-on-secondary hover:bg-success">
                            {t(lang, '+ 整套加入', '+ Add Bundle')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>

              {/* Main Matching Grid */}
              <section className="lg:col-span-9">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-headline text-lg font-bold text-on-surface">
                      {t(
                        lang,
                        `符合規格之運動項目 (${filtered.length})`,
                        `Matching Exercises (${filtered.length})`,
                      )}
                    </h2>
                    <p className="text-xs text-on-surface-variant">
                      {t(
                        lang,
                        '點擊卡片即可彈出物理治療圖解與劑量視窗',
                        'Click any card to pop clinical diagram, instructions, and dosing controls',
                      )}
                    </p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-xs font-semibold text-on-surface-variant">
                    <input
                      type="checkbox"
                      checked={autoPop}
                      onChange={(e) => setAutoPop(e.target.checked)}
                      className="accent-primary"
                    />
                    {t(lang, '選取專科後自動彈出詳情', 'Auto-pop on spec select')}
                  </label>
                </div>

                {filtered.length === 0 ? (
                  <div className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-10 text-center shadow-clinical">
                    <p className="font-title text-base font-bold text-on-surface">
                      {t(lang, '找不到符合條件的運動', 'No exercises match the selected spec')}
                    </p>
                    <button
                      type="button"
                      onClick={resetSpecs}
                      className="mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                      {t(lang, '重設所有篩選', 'Reset filters')}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((ex) => {
                      const inHandout = handout.some((h) => h.exerciseId === ex.id);
                      return (
                        <article
                          key={ex.id}
                          onClick={() => openModal(ex)}
                          className={`flex cursor-pointer flex-col justify-between gap-3 rounded-lg border bg-surface-container-lowest p-4 shadow-clinical transition hover:border-primary ${
                            inHandout ? 'border-secondary ring-2 ring-secondary/15' : 'border-outline-variant/60'
                          }`}>
                          <div>
                            <div className="mb-2 flex items-center justify-between gap-1.5">
                              <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                                {ex.code}
                              </span>
                              <div className="flex flex-wrap gap-1">
                                <span className="rounded-sm bg-surface-container px-2 py-0.5 text-[11px] font-semibold text-on-surface-variant">
                                  {specLabel(REGION_SPECS, ex.region, lang)}
                                </span>
                                <span className="rounded-sm bg-warning-container px-2 py-0.5 text-[11px] font-semibold text-warning">
                                  {specLabel(GOAL_SPECS, ex.goal, lang)}
                                </span>
                              </div>
                            </div>

                            <DualDiagram pose={ex.pose} lang={lang} heightClass="h-24" />

                            <div className="mt-2.5">
                              {lang === 'bi' ? (
                                <>
                                  <h3 className="font-title text-sm font-bold text-on-surface">
                                    {ex.nameZh}
                                  </h3>
                                  <p className="text-xs font-semibold text-on-surface-variant">
                                    {ex.nameEn}
                                  </p>
                                </>
                              ) : (
                                <h3 className="font-title text-sm font-bold text-on-surface">
                                  {lang === 'zh' ? ex.nameZh : ex.nameEn}
                                </h3>
                              )}
                            </div>

                            <p className="mt-1.5 font-mono text-xs font-semibold text-primary tabular-nums">
                              {ex.sets} sets × {ex.reps} reps
                              {ex.holdSec ? ` • ${ex.holdSec}s hold` : ''} • VAS ≤ {ex.painLimit}
                            </p>
                          </div>

                          <div
                            className="flex gap-2 border-t border-outline-variant/40 pt-2.5"
                            onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => openModal(ex)}
                              className="flex-1 rounded-md border border-outline-variant bg-surface-container-low py-1.5 text-xs font-semibold text-on-surface hover:border-primary">
                              {t(lang, '彈出詳情', 'Pop Details')}
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleQuickAdd(ex)}
                              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition ${
                                inHandout
                                  ? 'bg-secondary text-on-secondary'
                                  : 'bg-primary text-on-primary hover:bg-primary-container'
                              }`}>
                              {inHandout ? t(lang, '✓ 已加入', '✓ Added') : t(lang, '+ 加入處方', '+ Add')}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </>
        ) : (
          /* HANDOUT / PRINTABLE PRESCRIPTION VIEW */
          <div className="space-y-4">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-headline text-xl font-bold text-on-surface">
                  {t(lang, '物理治療運動處方箋', 'Physiotherapy Exercise Handout')}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {t(
                    lang,
                    '編輯診所及病人資料，並一鍵列印 PDF 或匯出獨立病人網頁檔案。',
                    'Customize header details, print to A4 PDF, or export a standalone patient HTML file.',
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setTab('selector')}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold text-on-surface">
                  ← {t(lang, '返回選擇運動', 'Back to Specs')}
                </button>
                <button
                  type="button"
                  onClick={() => setCompact((c) => !c)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-outline-variant bg-surface-container-lowest px-3.5 py-2 text-xs font-semibold text-on-surface">
                  <Layers className="h-3.5 w-3.5" />
                  {compact ? t(lang, '標準詳盡版', 'Detailed View') : t(lang, '雙欄緊湊版', 'Compact 2-Col')}
                </button>
                <button
                  type="button"
                  onClick={handleExportPatientHtml}
                  disabled={handout.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-3.5 py-2 text-xs font-semibold text-on-secondary disabled:opacity-45">
                  <FileDown className="h-3.5 w-3.5" />
                  {t(lang, '匯出病人專用 HTML', 'Export Patient HTML')}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={handout.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary shadow-sm disabled:opacity-45">
                  <Printer className="h-3.5 w-3.5" />
                  {t(lang, '列印 / 儲存 PDF', 'Print / PDF')}
                </button>
              </div>
            </div>

            <div className="no-print rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-4 shadow-clinical">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label htmlFor="r-clinic" className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '診所名稱', 'Clinic')}
                  </label>
                  <input
                    id="r-clinic"
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="r-patient" className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '病人姓名', 'Patient Name')}
                  </label>
                  <input
                    id="r-patient"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="r-physio" className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '物理治療師', 'Physiotherapist')}
                  </label>
                  <input
                    id="r-physio"
                    value={physioName}
                    onChange={(e) => setPhysioName(e.target.value)}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="r-date" className="block text-xs font-semibold text-on-surface-variant">
                    {t(lang, '處方日期', 'Date')}
                  </label>
                  <input
                    id="r-date"
                    value={issueDate}
                    onChange={(e) => setIssueDate(e.target.value)}
                    className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low px-3 py-2 font-mono text-sm"
                  />
                </div>
              </div>
              <div className="mt-3">
                <label htmlFor="r-advice" className="block text-xs font-semibold text-on-surface-variant">
                  {t(lang, '治療師總體叮囑', 'Clinician Advice')}
                </label>
                <textarea
                  id="r-advice"
                  rows={2}
                  value={advice}
                  onChange={(e) => setAdvice(e.target.value)}
                  className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-low p-2.5 text-sm"
                />
              </div>
            </div>

            {/* Printable Handout Sheet */}
            <div
              id="react-print-sheet"
              className="print-sheet rounded-lg border border-outline-variant/80 bg-white p-6 shadow-clinical sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-primary pb-4">
                <div>
                  <h3 className="font-headline text-xl font-bold text-primary">{clinicName}</h3>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    {t(lang, '物理治療家居運動處方箋', 'Home Exercise Prescription Sheet')}
                  </p>
                </div>
                <div className="text-right text-xs text-on-surface-variant">
                  <p>
                    <strong className="text-on-surface">{t(lang, '病人：', 'Patient: ')}</strong>
                    {patientName}
                  </p>
                  <p>
                    <strong className="text-on-surface">{t(lang, '治療師：', 'Physiotherapist: ')}</strong>
                    {physioName}
                  </p>
                  <p className="font-mono tabular-nums">
                    {t(lang, '日期：', 'Date: ')}
                    {issueDate}
                  </p>
                </div>
              </div>

              {advice ? (
                <div className="mt-4 rounded-md border-l-4 border-primary bg-surface-container-low px-3.5 py-2.5 text-xs text-on-surface">
                  <strong>{t(lang, '安全指引：', 'Guidance: ')}</strong>
                  {advice}
                </div>
              ) : null}

              {handout.length === 0 ? (
                <div className="mt-6 rounded-lg border border-dashed border-outline-variant p-10 text-center">
                  <p className="font-title text-base font-bold text-on-surface">
                    {t(lang, '處方箋尚未加入任何運動', 'No exercises in handout yet')}
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('selector')}
                    className="no-print mt-3 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-on-primary">
                    {t(lang, '前往選擇運動', 'Browse Exercises')}
                  </button>
                </div>
              ) : (
                <div
                  className={`mt-5 ${
                    compact ? 'grid grid-cols-1 gap-3 md:grid-cols-2' : 'flex flex-col gap-3'
                  }`}>
                  {handout.map((item, idx) => {
                    const ex = BILINGUAL_EXERCISES.find((e) => e.id === item.exerciseId);
                    if (!ex) return null;
                    return (
                      <div
                        key={ex.id}
                        className="print-avoid-break rounded-lg border border-outline-variant/70 p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            {lang === 'bi' ? (
                              <>
                                <h4 className="font-title text-base font-bold text-on-surface">
                                  {idx + 1}. {ex.nameZh}
                                </h4>
                                <p className="text-xs font-semibold text-on-surface-variant">
                                  {ex.nameEn}
                                </p>
                              </>
                            ) : (
                              <h4 className="font-title text-base font-bold text-on-surface">
                                {idx + 1}. {lang === 'zh' ? ex.nameZh : ex.nameEn}
                              </h4>
                            )}
                          </div>
                          <div className="no-print flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => openModal(ex)}
                              className="rounded-sm border border-outline-variant px-2 py-1 text-xs font-semibold text-primary">
                              {t(lang, '編輯', 'Edit')}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setHandout((prev) => prev.filter((h) => h.exerciseId !== ex.id))
                              }
                              aria-label="Remove"
                              className="rounded-sm border border-error/30 px-2 py-1 text-xs font-semibold text-error">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div
                          className={`mt-3 ${
                            compact
                              ? 'space-y-2.5'
                              : 'grid grid-cols-1 gap-4 md:grid-cols-[270px_1fr]'
                          }`}>
                          <DualDiagram pose={ex.pose} lang={lang} heightClass={compact ? 'h-24' : 'h-28'} />

                          <div className="space-y-1.5 text-xs text-on-surface">
                            <div className="flex flex-wrap gap-1.5 font-mono tabular-nums">
                              <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-bold text-primary">
                                {item.sets} {t(lang, '組', 'sets')} × {item.reps} {t(lang, '次', 'reps')}
                              </span>
                              {item.holdSec > 0 ? (
                                <span className="rounded-sm bg-secondary-container/75 px-2 py-0.5 font-bold text-on-secondary-container">
                                  {t(lang, '維持 ', 'Hold ')}
                                  {item.holdSec}s
                                </span>
                              ) : null}
                              <span className="rounded-sm bg-surface-container px-2 py-0.5 font-semibold text-on-surface-variant">
                                {item.freq}
                              </span>
                              <span className="rounded-sm bg-surface-container px-2 py-0.5 font-semibold text-on-surface-variant">
                                {item.side}
                              </span>
                              <span className="rounded-sm bg-warning-container px-2 py-0.5 font-bold text-warning">
                                VAS ≤ {item.painLimit}/10
                              </span>
                            </div>

                            {!compact ? (
                              <>
                                <p>
                                  <strong>{t(lang, '起始：', 'Start: ')}</strong>
                                  {t(lang, ex.startZh, ex.startEn)}
                                </p>
                                <p>
                                  <strong>{t(lang, '動作：', 'Action: ')}</strong>
                                  {t(lang, ex.actionZh, ex.actionEn)}
                                </p>
                              </>
                            ) : null}

                            <p className="text-secondary">
                              <strong>{t(lang, '要點：', 'Cue: ')}</strong>
                              {t(lang, ex.cueZh, ex.cueEn)}
                            </p>

                            {item.customNote ? (
                              <p className="text-primary">
                                <strong>{t(lang, '備註：', 'Note: ')}</strong>
                                {item.customNote}
                              </p>
                            ) : null}

                            <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant/40 pt-1.5 text-[10px] font-semibold text-on-surface-variant">
                              <span>{t(lang, '每週打卡：', 'Log:')}</span>
                              {['一 M', '二 T', '三 W', '四 T', '五 F', '六 S', '日 S'].map((d) => (
                                <span key={d} className="rounded border border-outline-variant px-1.5 py-0.5">
                                  {d}
                                </span>
                              ))}
                            </div>
                          </div>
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

      {/* Pop-up Exercise Detail & Dosing Modal */}
      {modalExercise && modalDraft ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pt-modal-title"
          onClick={() => setModalDraft(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 p-4 backdrop-blur-[2px]">
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-outline-variant/50 bg-background/60 px-5 py-4">
              <div>
                <div className="mb-1 flex flex-wrap gap-1.5">
                  <span className="rounded-sm bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
                    {modalExercise.code}
                  </span>
                  <span className="rounded-sm bg-surface-container px-2 py-0.5 text-xs font-semibold text-on-surface-variant">
                    {specLabel(REGION_SPECS, modalExercise.region, lang)}
                  </span>
                  <span className="rounded-sm bg-secondary-container px-2 py-0.5 text-xs font-semibold text-on-secondary-container">
                    {specLabel(GOAL_SPECS, modalExercise.goal, lang)}
                  </span>
                </div>
                <h2 id="pt-modal-title" className="font-headline text-xl font-bold text-on-surface">
                  {t(lang, modalExercise.nameZh, modalExercise.nameEn)}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {t(lang, `目標肌群：${modalExercise.muscleZh}`, `Target: ${modalExercise.muscleEn}`)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepModal(-1)}
                  aria-label="Previous exercise"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-2 hover:bg-surface-container-low">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepModal(1)}
                  aria-label="Next exercise"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-2 hover:bg-surface-container-low">
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalDraft(null)}
                  aria-label="Close"
                  className="rounded-md border border-outline-variant bg-surface-container-lowest p-2 hover:bg-surface-container-low">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-4 p-5">
              <DualDiagram pose={modalExercise.pose} lang={lang} heightClass="h-40" />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-md border border-outline-variant/60 bg-surface-container-low p-3">
                  <p className="text-[11px] font-bold uppercase text-primary">
                    {t(lang, '起始姿勢', 'Starting Position')}
                  </p>
                  <p className="mt-1 text-xs text-on-surface">
                    {lang === 'zh' ? modalExercise.startZh : modalExercise.startEn}
                  </p>
                  {lang === 'bi' ? (
                    <p className="mt-1 text-xs text-on-surface-variant">{modalExercise.startEn}</p>
                  ) : null}
                </div>

                <div className="rounded-md border border-outline-variant/60 bg-surface-container-low p-3">
                  <p className="text-[11px] font-bold uppercase text-primary">
                    {t(lang, '動作步驟', 'Action / Movement')}
                  </p>
                  <p className="mt-1 text-xs text-on-surface">
                    {lang === 'zh' ? modalExercise.actionZh : modalExercise.actionEn}
                  </p>
                  {lang === 'bi' ? (
                    <p className="mt-1 text-xs text-on-surface-variant">{modalExercise.actionEn}</p>
                  ) : null}
                </div>

                <div className="rounded-md border border-secondary/30 bg-secondary-container/25 p-3">
                  <p className="text-[11px] font-bold uppercase text-secondary">
                    {t(lang, '治療師動作要點', 'Key Form Cue')}
                  </p>
                  <p className="mt-1 text-xs text-on-surface">
                    {lang === 'zh' ? modalExercise.cueZh : modalExercise.cueEn}
                  </p>
                  {lang === 'bi' ? (
                    <p className="mt-1 text-xs text-on-surface-variant">{modalExercise.cueEn}</p>
                  ) : null}
                </div>

                <div className="rounded-md border border-warning/30 bg-warning-container p-3">
                  <p className="text-[11px] font-bold uppercase text-warning">
                    {t(lang, '注意事項及停止準則', 'Precautions')}
                  </p>
                  <p className="mt-1 text-xs text-on-surface">
                    {lang === 'zh' ? modalExercise.precautionZh : modalExercise.precautionEn}
                  </p>
                  {lang === 'bi' ? (
                    <p className="mt-1 text-xs text-on-surface-variant">{modalExercise.precautionEn}</p>
                  ) : null}
                </div>
              </div>

              {/* Inline Dosing Controls */}
              <div className="rounded-lg border border-outline-variant/70 bg-background/70 p-4">
                <p className="mb-3 text-xs font-bold text-primary">
                  {t(lang, '處方劑量設定', 'Exercise Dosing Parameters')}
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {(
                    [
                      { key: 'sets', label: t(lang, '組數', 'Sets'), min: 1, max: 10, suf: '' },
                      { key: 'reps', label: t(lang, '次數', 'Reps'), min: 1, max: 30, suf: '' },
                      { key: 'holdSec', label: t(lang, '維持(秒)', 'Hold(s)'), min: 0, max: 60, suf: 's' },
                      { key: 'painLimit', label: t(lang, '痛楚 VAS ≤', 'Pain ≤'), min: 0, max: 10, suf: '' },
                    ] as const
                  ).map((cfg) => (
                    <div
                      key={cfg.key}
                      className="flex items-center justify-between rounded-md border border-outline-variant/70 bg-surface-container-lowest px-2.5 py-2">
                      <span className="text-xs font-semibold text-on-surface-variant">{cfg.label}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setModalDraft((d) =>
                              d ? { ...d, [cfg.key]: Math.max(cfg.min, d[cfg.key] - 1) } : d,
                            )
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-outline-variant bg-surface-container-low">
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[26px] text-center font-mono text-xs font-bold tabular-nums">
                          {modalDraft[cfg.key]}
                          {cfg.suf}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setModalDraft((d) =>
                              d ? { ...d, [cfg.key]: Math.min(cfg.max, d[cfg.key] + 1) } : d,
                            )
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-outline-variant bg-surface-container-low">
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="m-freq" className="block text-[11px] font-semibold text-on-surface-variant">
                      {t(lang, '頻率', 'Frequency')}
                    </label>
                    <select
                      id="m-freq"
                      value={modalDraft.freq}
                      onChange={(e) => setModalDraft((d) => (d ? { ...d, freq: e.target.value } : d))}
                      className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs">
                      {FREQ_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="m-side" className="block text-[11px] font-semibold text-on-surface-variant">
                      {t(lang, '訓練側別', 'Side')}
                    </label>
                    <select
                      id="m-side"
                      value={modalDraft.side}
                      onChange={(e) => setModalDraft((d) => (d ? { ...d, side: e.target.value } : d))}
                      className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs">
                      {SIDE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="m-note" className="block text-[11px] font-semibold text-on-surface-variant">
                      {t(lang, '額外提示', 'Custom Note')}
                    </label>
                    <input
                      id="m-note"
                      type="text"
                      value={modalDraft.customNote}
                      onChange={(e) =>
                        setModalDraft((d) => (d ? { ...d, customNote: e.target.value } : d))
                      }
                      placeholder={t(lang, '慢慢呼氣...', 'Slow exhale...')}
                      className="mt-1 w-full rounded-md border border-outline-variant bg-surface-container-lowest px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-outline-variant/50 bg-background/60 px-5 py-3.5">
              {handout.some((h) => h.exerciseId === modalExercise.id) ? (
                <button
                  type="button"
                  onClick={() => {
                    setHandout((prev) => prev.filter((h) => h.exerciseId !== modalExercise.id));
                    setModalDraft(null);
                  }}
                  className="rounded-md border border-error/40 px-3.5 py-2 text-xs font-semibold text-error hover:bg-error-container/50">
                  {t(lang, '從處方箋移除', 'Remove')}
                </button>
              ) : (
                <span />
              )}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalDraft(null)}
                  className="rounded-md border border-outline-variant bg-surface-container-lowest px-4 py-2 text-xs font-semibold text-on-surface">
                  {t(lang, '關閉', 'Close')}
                </button>
                <button
                  type="button"
                  onClick={saveModalToHandout}
                  className="rounded-md bg-primary px-5 py-2 text-xs font-semibold text-on-primary shadow-sm hover:bg-primary-container">
                  {handout.some((h) => h.exerciseId === modalExercise.id)
                    ? t(lang, '✓ 更新處方劑量', '✓ Update in Handout')
                    : t(lang, '＋ 加入處方箋', '+ Add to Handout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
