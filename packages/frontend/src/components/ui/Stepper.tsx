import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/cn.js';

interface StepperProps {
  id?: string;
  value: number;
  min: number;
  max: number;
  unit: (value: number) => string;
  onChange: (value: number) => void;
  decreaseLabel: string;
  increaseLabel: string;
  className?: string;
}

export function Stepper({ id, value, min, max, unit, onChange, decreaseLabel, increaseLabel, className }: StepperProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  return (
    <div
      className={cn(
        'flex h-10 items-center justify-between rounded-control border border-hairline bg-surface px-1 shadow-card',
        className
      )}
    >
      <button
        type="button"
        aria-label={decreaseLabel}
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className="pressable flex h-8 w-8 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40"
      >
        <Minus className="h-4 w-4" aria-hidden />
      </button>
      <output id={id} aria-live="polite" className="tabular text-md font-semibold text-ink">
        {unit(value)}
      </output>
      <button
        type="button"
        aria-label={increaseLabel}
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        className="pressable flex h-8 w-8 items-center justify-center rounded-lg text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40"
      >
        <Plus className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
