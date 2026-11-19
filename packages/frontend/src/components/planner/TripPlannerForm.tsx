import { ArrowRight, X } from 'lucide-react';
import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { pluralize } from '../../lib/format.js';
import { TravelPace, TravelPreferenceFormValues, TravelStyleType } from '../../types/index.js';
import { Button } from '../ui/Button.js';
import { Field, TextInput } from '../ui/Field.js';
import { SegmentedControl } from '../ui/SegmentedControl.js';
import { Stepper } from '../ui/Stepper.js';
import { TRIP_SUGGESTIONS, TripSuggestion, defaultDepartureDate } from './trip-suggestions.js';

export interface PresetRequest {
  suggestion: TripSuggestion;
  nonce: number;
}

interface TripPlannerFormProps {
  isSubmitting: boolean;
  presetRequest: PresetRequest | null;
  initialValues: TravelPreferenceFormValues | null;
  onSubmit: (values: TravelPreferenceFormValues) => void;
  onPickSuggestion: (suggestion: TripSuggestion) => void;
}

const STYLE_OPTIONS: { value: TravelStyleType; label: string }[] = [
  { value: 'cultural', label: 'Cultura' },
  { value: 'gastronomic', label: 'Gastronomia' },
  { value: 'adventure', label: 'Aventura' },
  { value: 'relax', label: 'Descanso' },
  { value: 'budget', label: 'Econômica' },
  { value: 'luxury', label: 'Conforto' },
  { value: 'family', label: 'Família' },
];

const PACE_OPTIONS: { value: TravelPace; label: string }[] = [
  { value: 'slow', label: 'Tranquilo' },
  { value: 'balanced', label: 'Equilibrado' },
  { value: 'fast', label: 'Intenso' },
];

const CURRENCIES = ['BRL', 'USD', 'EUR'] as const;

const EMPTY_FORM: TravelPreferenceFormValues = {
  destination: '',
  days: 5,
  departureDate: defaultDepartureDate(),
  budgetAmount: 8000,
  budgetCurrency: 'BRL',
  styleType: 'cultural',
  stylePace: 'balanced',
  travelersCount: 2,
  specialInterests: [],
};

function InterestsInput({ id, value, onChange }: { id: string; value: string[]; onChange: (next: string[]) => void }) {
  const [draft, setDraft] = useState('');

  const commit = () => {
    const entries = draft
      .split(',')
      .map((entry) => entry.trim())
      .filter((entry) => entry.length > 0 && !value.includes(entry));
    if (entries.length > 0) onChange([...value, ...entries].slice(0, 12));
    setDraft('');
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      commit();
    } else if (event.key === 'Backspace' && draft === '' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-control border border-hairline bg-surface px-2 py-1.5 shadow-card transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15">
      {value.map((interest) => (
        <span key={interest} className="inline-flex h-7 items-center gap-1 rounded-full bg-surface-2 pl-2.5 pr-1 text-sm text-ink">
          {interest}
          <button
            type="button"
            aria-label={`Remover ${interest}`}
            onClick={() => onChange(value.filter((entry) => entry !== interest))}
            className="pressable flex h-5 w-5 items-center justify-center rounded-full text-ink-3 hover:bg-surface-3 hover:text-ink"
          >
            <X className="h-3 w-3" aria-hidden />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        placeholder={value.length === 0 ? 'Ex.: museus, cafés, música ao vivo' : 'Adicionar'}
        className="h-7 min-w-[8rem] flex-1 bg-transparent px-1 text-md text-ink placeholder:text-ink-3 focus:outline-none"
      />
    </div>
  );
}

export function TripPlannerForm({ isSubmitting, presetRequest, initialValues, onSubmit, onPickSuggestion }: TripPlannerFormProps) {
  const [values, setValues] = useState<TravelPreferenceFormValues>(initialValues ?? EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<'destination' | 'budgetAmount', string>>>({});
  const submitRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!presetRequest) return;
    setValues((current) => ({ ...presetRequest.suggestion.values, departureDate: current.departureDate }));
    setErrors({});
    submitRef.current?.focus({ preventScroll: true });
  }, [presetRequest]);

  const update = <K extends keyof TravelPreferenceFormValues>(key: K, value: TravelPreferenceFormValues[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (values.destination.trim().length < 2) nextErrors.destination = 'Informe uma cidade, região ou roteiro.';
    if (!(values.budgetAmount > 0)) nextErrors.budgetAmount = 'Informe um orçamento maior que zero.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) onSubmit({ ...values, destination: values.destination.trim() });
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      <header>
        <h1 className="text-3xl font-semibold text-ink">Para onde vamos?</h1>
        <p className="mt-2 max-w-xl text-md text-ink-2">
          Diga o destino e o Travecto monta seus dias com horários, mapa e o melhor jeito de ir de um lugar ao outro.
        </p>
      </header>

      <form noValidate onSubmit={handleSubmit} className="mt-8 rounded-card border border-hairline bg-surface p-5 shadow-card sm:p-6">
        <div className="grid gap-5">
          <Field label="Destino" error={errors.destination}>
            {(controlProps) => (
              <TextInput
                {...controlProps}
                autoFocus
                value={values.destination}
                onChange={(event) => update('destination', event.target.value)}
                placeholder="Ex.: Austin e San Antonio, Lisboa, Tóquio"
                autoComplete="off"
              />
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-3">
            <Field label="Ida">
              {(controlProps) => (
                <TextInput
                  {...controlProps}
                  type="date"
                  value={values.departureDate}
                  onChange={(event) => update('departureDate', event.target.value)}
                  className="tabular"
                />
              )}
            </Field>
            <Field label="Duração">
              {(controlProps) => (
                <Stepper
                  id={controlProps.id}
                  value={values.days}
                  min={1}
                  max={30}
                  unit={(days) => pluralize(days, 'dia', 'dias')}
                  onChange={(days) => update('days', days)}
                  decreaseLabel="Menos um dia"
                  increaseLabel="Mais um dia"
                />
              )}
            </Field>
            <Field label="Viajantes">
              {(controlProps) => (
                <Stepper
                  id={controlProps.id}
                  value={values.travelersCount}
                  min={1}
                  max={10}
                  unit={(count) => pluralize(count, 'pessoa', 'pessoas')}
                  onChange={(count) => update('travelersCount', count)}
                  decreaseLabel="Menos um viajante"
                  increaseLabel="Mais um viajante"
                />
              )}
            </Field>
          </div>

          <Field label="Orçamento total" hint="Passeios, refeições e deslocamentos entram na estimativa." error={errors.budgetAmount}>
            {(controlProps) => (
              <div className="flex gap-2">
                <select
                  aria-label="Moeda do orçamento"
                  value={values.budgetCurrency}
                  onChange={(event) => update('budgetCurrency', event.target.value)}
                  className="h-10 rounded-control border border-hairline bg-surface px-2.5 text-md font-medium text-ink shadow-card hover:border-strong focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
                >
                  {CURRENCIES.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ))}
                </select>
                <TextInput
                  {...controlProps}
                  type="number"
                  inputMode="numeric"
                  min={100}
                  step={100}
                  value={Number.isFinite(values.budgetAmount) ? values.budgetAmount : ''}
                  onChange={(event) => update('budgetAmount', event.target.valueAsNumber)}
                  className="tabular"
                />
              </div>
            )}
          </Field>

          <div className="grid gap-2">
            <span className="text-sm font-medium text-ink">Estilo de viagem</span>
            <SegmentedControl
              label="Estilo de viagem"
              options={STYLE_OPTIONS}
              value={values.styleType}
              onChange={(styleType) => update('styleType', styleType)}
            />
          </div>

          <div className="grid gap-2">
            <span className="text-sm font-medium text-ink">Ritmo</span>
            <SegmentedControl
              label="Ritmo"
              options={PACE_OPTIONS}
              value={values.stylePace}
              onChange={(stylePace) => update('stylePace', stylePace)}
            />
          </div>

          <Field label="Interesses" hint="Pressione Enter para adicionar.">
            {(controlProps) => (
              <InterestsInput
                id={controlProps.id}
                value={values.specialInterests}
                onChange={(specialInterests) => update('specialInterests', specialInterests)}
              />
            )}
          </Field>
        </div>

        <div className="mt-6 flex items-center justify-end">
          <Button ref={submitRef} type="submit" variant="primary" size="lg" disabled={isSubmitting} className="w-full sm:w-auto">
            {isSubmitting ? 'Montando roteiro…' : 'Criar roteiro'}
            {!isSubmitting && <ArrowRight className="h-4 w-4" aria-hidden />}
          </Button>
        </div>
      </form>

      <section aria-labelledby="suggestions-title" className="mt-10">
        <h2 id="suggestions-title" className="text-md font-semibold text-ink">
          Comece por uma sugestão
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {TRIP_SUGGESTIONS.map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                onClick={() => onPickSuggestion(suggestion)}
                className={cn(
                  'lift-on-hover pressable flex w-full items-start justify-between gap-3 rounded-card border border-hairline bg-surface px-4 py-3.5 text-left shadow-card',
                  presetRequest?.suggestion.id === suggestion.id && 'border-ink'
                )}
              >
                <span className="min-w-0">
                  <span className="block text-md font-semibold text-ink">{suggestion.label}</span>
                  <span className="mt-0.5 block text-sm text-ink-3">{suggestion.blurb}</span>
                </span>
                <span className="tabular shrink-0 pt-0.5 text-sm text-ink-2">{pluralize(suggestion.values.days, 'dia', 'dias')}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
