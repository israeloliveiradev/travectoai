import { Toaster } from 'sonner';
import { useTheme } from '../../hooks/useTheme.js';

export function ThemedToaster() {
  const { theme } = useTheme();

  return (
    <Toaster
      theme={theme}
      position="top-right"
      offset={{ top: 68, right: 16 }}
      mobileOffset={{ top: 64, right: 12, left: 12 }}
      gap={8}
      toastOptions={{
        style: {
          fontFamily: 'inherit',
          borderRadius: '12px',
          border: '1px solid var(--hairline)',
          boxShadow: 'var(--shadow-float)',
        },
      }}
    />
  );
}
