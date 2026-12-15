import { cn } from '@/shared/lib/cn';

interface BadgeProps {
  label: string;
  className: string;
}

function Badge({ label, className }: BadgeProps) {
  return <span className={cn('rounded-full px-2.5 py-0.5 text-badge', className)}>{label}</span>;
}

export { Badge };
