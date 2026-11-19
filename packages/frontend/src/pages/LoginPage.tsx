import { ArrowRight, Info } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { DEMO_ACCOUNT, useSession } from '../app/session.js';
import { PublicHeader } from '../components/landing/PublicHeader.js';
import { SAMPLE_ITINERARY } from '../components/landing/sample-day.js';
import { TransitSteps } from '../components/trip/LegDetails.js';
import { Button } from '../components/ui/Button.js';
import { Field, TextInput } from '../components/ui/Field.js';
import { cn } from '../lib/cn.js';
import { dayLegs } from '../lib/itinerary.js';

type Mode = 'signin' | 'signup';
type FieldErrors = Partial<Record<'name' | 'email' | 'password', string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 6;

const SAMPLE_TRANSIT_LEG = dayLegs(SAMPLE_ITINERARY.days[0]).find((leg) => leg.leg.publicTransit);

function validate(mode: Mode, values: { name: string; email: string; password: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (mode === 'signup' && values.name.trim().length < 2) errors.name = 'Informe seu nome.';
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Informe um e-mail válido.';
  if (values.password.length < MIN_PASSWORD_LENGTH) errors.password = `A senha precisa de pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  else if (
    mode === 'signin' &&
    values.email.trim().toLowerCase() === DEMO_ACCOUNT.email &&
    values.password !== DEMO_ACCOUNT.password
  ) {
    errors.password = 'Senha incorreta para a conta de demonstração.';
  }
  return errors;
}

export function LoginPage() {
  const { user, signIn } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const from = (location.state as { from?: string } | null)?.from ?? '/app';

  const [mode, setMode] = useState<Mode>(searchParams.get('modo') === 'cadastro' ? 'signup' : 'signin');
  const [values, setValues] = useState(() =>
    mode === 'signin' ? { name: '', email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password } : { name: '', email: '', password: '' }
  );
  const [errors, setErrors] = useState<FieldErrors>({});

  if (user) return <Navigate to={from} replace />;

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setValues(next === 'signin' ? { name: '', email: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password } : { name: '', email: '', password: '' });
  };

  const update = (key: keyof typeof values, value: string) => setValues((current) => ({ ...current, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate(mode, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    signIn({ email: values.email, name: mode === 'signup' ? values.name : undefined });
    navigate(from, { replace: true });
  };

  const isSignup = mode === 'signup';

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <PublicHeader showAuthLinks={false} />
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-start gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20">
        <div>
          <h1 className="text-3xl font-semibold text-ink">{isSignup ? 'Crie sua conta' : 'Entrar no Travecto'}</h1>
          <p className="mt-2 text-md text-ink-2">
            {isSignup ? 'Leva poucos segundos e é grátis durante o beta.' : 'Continue de onde parou. Seus roteiros ficam salvos neste navegador.'}
          </p>

          <div role="tablist" aria-label="Acesso" className="mt-6 grid grid-cols-2 rounded-control border border-hairline bg-surface-2 p-1">
            {(['signin', 'signup'] as const).map((option) => (
              <button
                key={option}
                type="button"
                role="tab"
                aria-selected={mode === option}
                aria-controls="auth-form"
                onClick={() => switchMode(option)}
                className={cn(
                  'pressable h-8 rounded-lg text-sm font-semibold',
                  mode === option ? 'bg-surface text-ink shadow-card' : 'text-ink-2 hover:text-ink'
                )}
              >
                {option === 'signin' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          <form id="auth-form" role="tabpanel" noValidate onSubmit={submit} className="mt-6 grid gap-4">
            {isSignup && (
              <Field label="Nome" error={errors.name}>
                {(controlProps) => (
                  <TextInput
                    {...controlProps}
                    value={values.name}
                    onChange={(event) => update('name', event.target.value)}
                    autoComplete="name"
                    autoFocus
                  />
                )}
              </Field>
            )}
            <Field label="E-mail" error={errors.email}>
              {(controlProps) => (
                <TextInput
                  {...controlProps}
                  type="email"
                  value={values.email}
                  onChange={(event) => update('email', event.target.value)}
                  autoComplete="email"
                  autoFocus={!isSignup}
                />
              )}
            </Field>
            <Field label="Senha" error={errors.password} hint={isSignup ? `Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` : undefined}>
              {(controlProps) => (
                <TextInput
                  {...controlProps}
                  type="password"
                  value={values.password}
                  onChange={(event) => update('password', event.target.value)}
                  autoComplete={isSignup ? 'new-password' : 'current-password'}
                />
              )}
            </Field>
            <Button type="submit" variant="primary" size="lg" className="mt-2 w-full">
              {isSignup ? 'Criar conta e começar' : 'Entrar'}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </form>

          <div className="mt-6 flex gap-2.5 rounded-card border border-hairline bg-surface p-4 text-sm text-ink-2">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
            <p>
              Esta é uma versão de demonstração: não existe servidor de contas e nenhuma senha sai do seu navegador. Use{' '}
              <strong className="font-semibold text-ink">{DEMO_ACCOUNT.email}</strong> com a senha{' '}
              <strong className="font-semibold text-ink">{DEMO_ACCOUNT.password}</strong> ou qualquer outro e-mail.
            </p>
          </div>
        </div>

        {SAMPLE_TRANSIT_LEG?.leg.publicTransit && (
          <aside aria-label="Exemplo de trajeto" className="hidden lg:block">
            <div className="rounded-[18px] border border-hairline bg-surface p-6 shadow-float">
              <p className="text-sm font-semibold text-ink">
                {SAMPLE_TRANSIT_LEG.from.activity.title} → {SAMPLE_TRANSIT_LEG.to.activity.title}
              </p>
              <p className="text-xs text-ink-3">Tóquio · exemplo de trecho de um roteiro real</p>
              <TransitSteps
                departsAt={SAMPLE_TRANSIT_LEG.leg.departsAt}
                transit={SAMPLE_TRANSIT_LEG.leg.publicTransit}
                destinationName={SAMPLE_TRANSIT_LEG.to.activity.title}
              />
            </div>
          </aside>
        )}
      </main>
    </div>
  );
}
