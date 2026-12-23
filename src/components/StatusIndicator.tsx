import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  Clock,
  Layers,
  PauseCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { formatEnumLabel } from '../utils/formatters';

interface StatusIndicatorProps {
  status?: string | null;
}

export function StatusIndicator({ status }: StatusIndicatorProps) {
  const normalized = (status || '').toUpperCase().trim();

  let Icon = Clock;
  let colorClasses =
    'border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] text-[var(--tt-text-secondary)]';

  switch (normalized) {
    case 'ACTIVE':
    case 'APPROVED':
    case 'COMPLETED':
    case 'VALID':
      Icon = CheckCircle2;
      colorClasses =
        'border-[#C4D6C8] bg-[#EAF2EC] text-[#183F35] dark:border-[#3D5D4C] dark:bg-[#1F382C] dark:text-[#BDD4C2]';
      break;
    case 'FINALIZED':
      Icon = ShieldCheck;
      colorClasses =
        'border-[#C4D6C8] bg-[#EAF2EC] text-[#183F35] dark:border-[#3D5D4C] dark:bg-[#1F382C] dark:text-[#BDD4C2]';
      break;
    case 'IN_PROCESS':
      Icon = Layers;
      colorClasses =
        'border-[#C9D6CE] bg-[#EFF4F1] text-[#284B3E] dark:border-[#415D52] dark:bg-[#233931] dark:text-[#B4CCC0]';
      break;
    case 'CREATED':
    case 'PENDING':
      Icon = Sparkles;
      colorClasses =
        'border-[#CFD7D2] bg-[#F0F3F1] text-[#354641] dark:border-[#445752] dark:bg-[#263532] dark:text-[#C1CFCA]';
      break;
    case 'PARTIALLY_CONSUMED':
    case 'ON_HOLD':
    case 'NOT_FINALIZED':
      Icon = Clock;
      colorClasses =
        'border-[#E5C8B5] bg-[#FAF0E8] text-[#8A4D2D] dark:border-[#5D4334] dark:bg-[#382921] dark:text-[#E4AF8D]';
      break;
    case 'CONSUMED':
    case 'INACTIVE':
    case 'TERMINATED':
      Icon = PauseCircle;
      colorClasses =
        'border-[var(--tt-border-strong)] bg-[var(--tt-surface-elevated)] text-[var(--tt-text-secondary)]';
      break;
    case 'QUARANTINED':
    case 'SUSPENDED':
    case 'FLAGGED':
      Icon = AlertTriangle;
      colorClasses =
        'border-[#DFB79C] bg-[#F8EAE0] text-[#854424] dark:border-[#6A4A37] dark:bg-[#3C2A20] dark:text-[#EBAC85]';
      break;
    case 'RECALLED':
    case 'REJECTED':
    case 'REVOKED':
      Icon = normalized === 'REVOKED' ? XCircle : ShieldAlert;
      colorClasses =
        'border-[#E6C2C0] bg-[#FBECEB] text-[#8B2D29] dark:border-[#623C3B] dark:bg-[#3C2323] dark:text-[#EEA8A4]';
      break;
    case 'ARCHIVED':
      Icon = Archive;
      colorClasses =
        'border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] text-[var(--tt-text-muted)]';
      break;
    default:
      Icon = Clock;
      colorClasses =
        'border-[var(--tt-border)] bg-[var(--tt-surface-elevated)] text-[var(--tt-text-secondary)]';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-0.5 text-xs font-medium ${colorClasses}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{formatEnumLabel(status)}</span>
    </span>
  );
}
