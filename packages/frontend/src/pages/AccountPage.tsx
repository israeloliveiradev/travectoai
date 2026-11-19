import { Check, LogOut } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { initialsOf, useSession } from '../app/session.js';
import { useTrips } from '../app/trips.js';
import { Button } from '../components/ui/Button.js';
import { Field, TextInput } from '../components/ui/Field.js';
import { pluralize } from '../lib/format.js';

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-hairline py-8 md:grid-cols-[16rem_minmax(0,1fr)] md:gap-10">
      <div>
        <h2 className="text-md font-semibold text-ink">{title}</h2>
        <p className="mt-1 text-sm text-ink-2">{description}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

const PLAN_FEATURES = [
  'Roteiros ilimitados, com horários do dia inteiro',
  'Trajetos pelas ruas e linhas reais nos destinos verificados',
  'Almoço e jantar sugeridos perto de cada parada',
  'Clima e câmbio para as datas da viagem',
];

export function AccountPage() {
  const { user, updateProfile } = useSession();
  const { trips, clearTrips } = useTrips();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name ?? '');
  const [nameError, setNameError] = useState<string | undefined>();
  const [isConfirmingClear, setIsConfirmingClear] = useState(false);

  if (!user) return null;

  const memberSince = new Date(user.memberSince).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });

  const saveProfile = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setNameError('Informe pelo menos 2 letras.');
      return;
    }
    setNameError(undefined);
    updateProfile({ name: trimmed });
    toast.success('Perfil atualizado');
  };

  const confirmClear = () => {
    clearTrips();
    setIsConfirmingClear(false);
    toast.success('Viagens apagadas deste navegador');
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl px-4 pb-24 pt-8 sm:px-8 sm:pt-10">
        <header className="flex items-center gap-4 pb-8">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-ink text-lg font-bold text-ink-inverse">
            {initialsOf(user.name)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold text-ink">{user.name}</h1>
            <p className="truncate text-sm text-ink-2">
              {user.email} · conta criada em {memberSince}
            </p>
          </div>
        </header>

        <Section title="Perfil" description="O nome aparece no menu e na saudação de Minhas viagens.">
          <form noValidate onSubmit={saveProfile} className="grid max-w-md gap-4">
            <Field label="Nome" error={nameError}>
              {(controlProps) => (
                <TextInput {...controlProps} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
              )}
            </Field>
            <Field label="E-mail" hint="Na versão de demonstração o e-mail identifica a conta e não pode ser alterado.">
              {(controlProps) => <TextInput {...controlProps} value={user.email} readOnly className="bg-surface-2 text-ink-2" />}
            </Field>
            <div>
              <Button type="submit" variant="primary" disabled={name.trim() === user.name}>
                Salvar alterações
              </Button>
            </div>
          </form>
        </Section>

        <Section title="Plano" description="O Travecto está em beta. Nenhum pagamento é cobrado.">
          <div className="max-w-md rounded-card border border-hairline bg-surface p-5 shadow-card">
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-lg font-semibold text-ink">Beta gratuito</p>
              <p className="text-sm font-medium text-ink-2">Ativo</p>
            </div>
            <ul className="mt-3 space-y-2">
              {PLAN_FEATURES.map((feature) => (
                <li key={feature} className="flex items-start gap-2 text-sm text-ink-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </Section>

        <Section
          title="Dados"
          description="Suas viagens ficam salvas apenas neste navegador. Nada é enviado para um servidor de contas."
        >
          <div className="flex max-w-md flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface p-5 shadow-card">
            <p className="text-sm text-ink">{pluralize(trips.length, 'viagem salva', 'viagens salvas')}</p>
            {isConfirmingClear ? (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => setIsConfirmingClear(false)}>
                  Cancelar
                </Button>
                <Button size="sm" variant="danger" onClick={confirmClear}>
                  Apagar todas
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="danger" disabled={trips.length === 0} onClick={() => setIsConfirmingClear(true)}>
                Apagar viagens
              </Button>
            )}
          </div>
        </Section>

        <Section title="Sessão" description="Sair encerra a sessão neste navegador. Suas viagens continuam salvas para quando você voltar.">
          <Button onClick={() => navigate('/sair')}>
            <LogOut className="h-4 w-4" aria-hidden />
            Sair da conta
          </Button>
        </Section>
      </div>
    </div>
  );
}
