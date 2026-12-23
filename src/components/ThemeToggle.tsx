import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      className={`inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--tt-border-strong)] bg-[var(--tt-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--tt-text-secondary)] shadow-[var(--tt-shadow-card)] transition-colors hover:bg-[var(--tt-surface-elevated)] hover:text-[var(--tt-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tt-ring)] ${
        compact ? 'h-9 w-9 p-0' : 'h-9'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-[#C68C68]" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-[#183F35]" aria-hidden="true" />
      )}
      {!compact && <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
}
