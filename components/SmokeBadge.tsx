import type { SmokePolicy } from '@/types';
import { SMOKE_LABELS } from '@/types';

export default function SmokeBadge({ policy }: { policy: SmokePolicy }) {
  const config = SMOKE_LABELS[policy];
  const colors: Record<SmokePolicy, string> = {
    smoke_free: 'bg-green-100 text-green-700',
    smoking_ok: 'bg-orange-100 text-orange-700',
    no_limit: 'bg-gray-100 text-gray-600',
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${colors[policy]}`}>
      {config.icon} {config.label}
    </span>
  );
}
