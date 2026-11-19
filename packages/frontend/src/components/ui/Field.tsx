import { InputHTMLAttributes, ReactNode, forwardRef, useId } from 'react';
import { cn } from '../../lib/cn.js';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: (controlProps: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode;
}

export function Field({ label, hint, error, className, children }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {error ? (
        <p id={`${id}-error`} className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function TextInput(
  { className, ...props },
  ref
) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-10 w-full min-w-0 rounded-control border border-hairline bg-surface px-3 text-md text-ink shadow-card',
        'placeholder:text-ink-3 transition-[border-color,box-shadow] duration-150',
        'hover:border-strong focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15',
        'aria-[invalid=true]:border-danger',
        className
      )}
      {...props}
    />
  );
});

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-surface px-2.5 text-sm text-ink-2',
        className
      )}
    >
      {children}
    </span>
  );
}
