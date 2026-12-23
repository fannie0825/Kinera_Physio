import type { ReactNode } from 'react';
import {
  Activity,
  Check,
  Dumbbell,
  FileText,
  LayoutGrid,
  LogOut,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { initials } from '@/data/helpers';
import { CLINICIAN, useAppStore } from '@/data/store';

export type WorkflowStep = 1 | 2 | 3 | 4;

interface ClinicianLayoutProps {
  activeStep: WorkflowStep;
  children: ReactNode;
}

export function ClinicianLayout({ activeStep, children }: ClinicianLayoutProps) {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const patients = useAppStore((s) => s.patients);
  const signOut = useAppStore((s) => s.signOut);
  const resetDemo = useAppStore((s) => s.resetDemo);

  const activePatient = patients.find((p) => p.id === id) ?? patients[0];
  const targetId = activePatient?.id ?? 'elena-chan';

  const steps = [
    {
      step: 1 as WorkflowStep,
      label: 'Clients',
      short: 'Clients',
      to: '/clients',
      icon: Users,
    },
    {
      step: 2 as WorkflowStep,
      label: 'Exercise library',
      short: 'Library',
      to: `/clients/${targetId}/library`,
      icon: Dumbbell,
    },
    {
      step: 3 as WorkflowStep,
      label: 'Inline dosing',
      short: 'Dosing',
      to: `/clients/${targetId}/dosing`,
      icon: SlidersHorizontal,
    },
    {
      step: 4 as WorkflowStep,
      label: 'PDF & share',
      short: 'PDF / share',
      to: `/clients/${targetId}/share`,
      icon: FileText,
    },
  ];

  const handleClientSwitch = (nextId: string) => {
    if (location.pathname.includes('/library')) {
      navigate(`/clients/${nextId}/library`);
    } else if (location.pathname.includes('/dosing')) {
      navigate(`/clients/${nextId}/dosing`);
    } else if (location.pathname.includes('/share')) {
      navigate(`/clients/${nextId}/share`);
    } else {
      navigate(`/clients/${nextId}/library`);
    }
  };

  const handleReset = () => {
    if (window.confirm('Reset all clients, plans, and pain check-ins back to the demo seed?')) {
      resetDemo();
      navigate('/clients');
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background">
      <header className="no-print sticky top-0 z-30 border-b border-outline-variant/60 bg-surface-container-lowest/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <Link
              to="/clients"
              className="flex items-center gap-2.5 rounded-md focus:outline-none focus:ring-2 focus:ring-primary/40">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
                <Activity className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <span className="block font-headline text-base font-semibold text-on-surface">
                  Kinera Physio
                </span>
                <span className="block text-xs font-medium text-on-surface-variant">
                  {CLINICIAN.displayName}, {CLINICIAN.credentials}
                </span>
              </div>
            </Link>
          </div>

          {/* 4-Step Workflow Stepper */}
          <nav
            aria-label="4-step exercise plan workflow"
            className="order-3 flex w-full items-center gap-1.5 overflow-x-auto pb-0.5 lg:order-2 lg:w-auto lg:pb-0">
            {steps.map((item) => {
              const Icon = item.icon;
              const isCurrent = activeStep === item.step;
              const isComplete = activeStep > item.step;
              return (
                <Link
                  key={item.step}
                  to={item.to}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    isCurrent
                      ? 'bg-primary text-on-primary shadow-sm'
                      : isComplete
                        ? 'bg-secondary-container/70 text-on-secondary-container hover:bg-secondary-container'
                        : 'border border-outline-variant/70 bg-surface-container-low text-on-surface-variant hover:border-primary/40 hover:text-on-surface'
                  }`}>
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-xs font-semibold ${
                      isCurrent
                        ? 'bg-on-primary/20 text-on-primary'
                        : isComplete
                          ? 'bg-secondary text-on-secondary'
                          : 'bg-surface-container-lowest text-on-surface-variant'
                    }`}>
                    {isComplete ? <Check className="h-3 w-3" /> : item.step}
                  </span>
                  <Icon className="hidden h-3.5 w-3.5 sm:block" />
                  <span className="hidden sm:inline">{item.label}</span>
                  <span className="sm:hidden">{item.short}</span>
                </Link>
              );
            })}
          </nav>

          {/* Active Client Switcher & Utilities */}
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <Link
              to="/"
              title="Open bilingual quick exercise sheet"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-secondary/40 bg-secondary-container/35 px-2.5 text-xs font-semibold text-on-secondary-container transition hover:bg-secondary-container">
              <LayoutGrid className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Quick sheet</span>
            </Link>

            {activePatient ? (
              <div className="flex items-center gap-2 rounded-md border border-outline-variant/70 bg-surface-container-low px-2.5 py-1">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold text-white"
                  style={{ backgroundColor: activePatient.avatarColor }}>
                  {initials(activePatient.name)}
                </span>
                <label htmlFor="active-client-select" className="sr-only">
                  Active client
                </label>
                <select
                  id="active-client-select"
                  value={activePatient.id}
                  onChange={(e) => handleClientSwitch(e.target.value)}
                  className="bg-transparent pr-1 text-xs font-semibold text-on-surface focus:outline-none">
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.plan.items.length})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleReset}
              title="Reset demo data"
              aria-label="Reset demo data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant transition hover:bg-surface-container-low hover:text-on-surface">
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                signOut();
                navigate('/login');
              }}
              title="Switch role or sign in"
              aria-label="Switch role or sign in"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-outline-variant/60 bg-surface-container-lowest px-2.5 text-xs font-semibold text-on-surface-variant transition hover:bg-surface-container-low hover:text-on-surface">
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Switch role</span>
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
