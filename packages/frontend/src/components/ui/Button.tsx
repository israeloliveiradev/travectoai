import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '../../lib/cn.js';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-ink-inverse hover:bg-ink/90 shadow-card',
  secondary: 'bg-surface text-ink border border-hairline shadow-card hover:border-strong hover:bg-surface-2/60',
  ghost: 'text-ink-2 hover:text-ink hover:bg-surface-2',
  danger: 'text-danger hover:bg-danger/10',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5 rounded-control',
  md: 'h-9 px-3.5 text-sm gap-2 rounded-control',
  lg: 'h-11 px-5 text-md gap-2 rounded-control',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', size = 'md', className, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'pressable inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap font-semibold',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className
      )}
      {...props}
    />
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: 'sm' | 'md';
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, size = 'md', className, type = 'button', ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'pressable inline-flex shrink-0 items-center justify-center rounded-control text-ink-2',
        'hover:bg-surface-2 hover:text-ink disabled:opacity-50',
        size === 'sm' ? 'h-8 w-8' : 'h-9 w-9',
        className
      )}
      {...props}
    />
  );
});
