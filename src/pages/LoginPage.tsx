import { useState, type FormEvent } from 'react';
import { Activity, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { CLINICIAN, useAppStore } from '@/data/store';

type RoleTab = 'physio' | 'patient';

export function LoginPage() {
  const navigate = useNavigate();
  const signInPhysio = useAppStore((s) => s.signInPhysio);
  const signInPatient = useAppStore((s) => s.signInPatient);

  const [role, setRole] = useState<RoleTab>('physio');
  const [email, setEmail] = useState(CLINICIAN.email);
  const [password, setPassword] = useState('kinera-demo');
  const [showPw, setShowPw] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const [planCode, setPlanCode] = useState('elena-w3');
  const [birthYear, setBirthYear] = useState('1988');
  const [error, setError] = useState<string | null>(null);

  const handlePhysioSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = signInPhysio(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/clients');
  };

  const handlePatientSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = signInPatient(planCode, birthYear);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    const target = useAppStore.getState().patients.find((p) => p.id === res.patientId);
    if (target) {
      navigate(`/p/${target.planCode}`);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-background px-4 py-10 text-on-background">
      <div className="mx-auto w-full max-w-md space-y-6">
        <header className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-on-primary shadow-sm">
              <Activity className="h-5 w-5" />
            </span>
            <span className="font-headline text-xl font-semibold text-on-surface">
              Kinera Physio
            </span>
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-on-surface">
              Clinical exercise plans, shared simply
            </h1>
            <p className="mt-1.5 text-sm text-on-surface-variant">
              Sign in to manage client exercise plans or open your personal rehab{'\u00A0'}schedule.
            </p>
          </div>
        </header>

        <section
          aria-label="Sign in"
          className="rounded-lg border border-outline-variant/60 bg-surface-container-lowest p-5 shadow-clinical">
          {/* Role Switcher */}
          <div
            role="tablist"
            aria-label="Account role"
            className="grid grid-cols-2 gap-1 rounded-md bg-surface-container-low p-1">
            <button
              type="button"
              role="tab"
              aria-selected={role === 'physio'}
              onClick={() => {
                setRole('physio');
                setError(null);
              }}
              className={`rounded-sm py-2 text-xs font-semibold transition ${
                role === 'physio'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}>
              Physiotherapist
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === 'patient'}
              onClick={() => {
                setRole('patient');
                setError(null);
              }}
              className={`rounded-sm py-2 text-xs font-semibold transition ${
                role === 'patient'
                  ? 'bg-surface-container-lowest text-secondary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}>
              Patient
            </button>
          </div>

          {role === 'physio' ? (
            <form onSubmit={handlePhysioSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="physio-email" className="block text-xs font-semibold text-on-surface">
                  Clinic email
                </label>
                <input
                  id="physio-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="physio-password" className="block text-xs font-semibold text-on-surface">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetSent(true)}
                    className="text-xs font-semibold text-primary hover:underline">
                    Forgot password?
                  </button>
                </div>
                <div className="mt-1 flex items-center rounded-md border border-outline-variant/70 bg-surface-container-low pr-2 focus-within:border-primary">
                  <input
                    id="physio-password"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError(null);
                    }}
                    className="w-full bg-transparent px-3.5 py-2.5 text-sm text-on-surface focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                    className="rounded-sm p-1.5 text-on-surface-variant hover:bg-surface-container">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {resetSent ? (
                <p className="rounded-md bg-primary/5 px-3 py-2 text-xs text-primary">
                  Password reset instructions sent to {email || CLINICIAN.email}.
                </p>
              ) : null}

              {error ? (
                <p role="alert" className="text-xs font-medium text-error">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-on-primary shadow-sm transition hover:bg-primary-container">
                Sign in to clinic
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handlePatientSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="patient-code" className="block text-xs font-semibold text-on-surface">
                  Plan code or mobile number
                </label>
                <input
                  id="patient-code"
                  type="text"
                  value={planCode}
                  onChange={(e) => {
                    setPlanCode(e.target.value);
                    setError(null);
                  }}
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="patient-dob" className="block text-xs font-semibold text-on-surface">
                  Birth year (verification)
                </label>
                <input
                  id="patient-dob"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={birthYear}
                  onChange={(e) => {
                    setBirthYear(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setError(null);
                  }}
                  className="mt-1 w-full rounded-md border border-outline-variant/70 bg-surface-container-low px-3.5 py-2.5 font-mono text-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </div>

              {error ? (
                <p role="alert" className="text-xs font-medium text-error">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-secondary px-5 py-3 text-sm font-semibold text-on-secondary shadow-sm transition hover:bg-success">
                Open my plan
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-center text-xs text-on-surface-variant">
                Received a direct link?{' '}
                <Link to="/p/elena-w3" className="font-semibold text-secondary underline">
                  Open /p/elena-w3
                </Link>
              </p>
            </form>
          )}
        </section>

        <p className="text-center text-xs text-on-surface-variant">
          Demo: any password ≥ 6 chars • patient code{' '}
          <span className="font-mono font-medium">elena-w3</span> /{' '}
          <span className="font-mono font-medium">1988</span> •{' '}
          <span className="font-mono font-medium">priya-w4</span> /{' '}
          <span className="font-mono font-medium">1979</span>
        </p>

        <p className="text-center text-xs">
          <Link to="/" className="font-semibold text-primary hover:underline">
            ← Quick exercise sheet
          </Link>
        </p>
      </div>

      <footer className="mt-8 flex items-center justify-center gap-1.5 text-xs font-medium text-on-surface-variant">
        <ShieldCheck className="h-4 w-4 text-secondary" />
        Private clinic-to-patient link encryption
      </footer>
    </div>
  );
}
