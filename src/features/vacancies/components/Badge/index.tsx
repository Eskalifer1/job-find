import { cn } from '@/shared/lib/cn';

/** Props of one badge. */
interface BadgeProps {
  label: string;
  /** Background and text color. */
  className: string;
}

/** A small rounded status pill on a card. */
function Badge({ label, className }: BadgeProps) {
  return <span className={cn('rounded-full px-2.5 py-0.5 text-badge', className)}>{label}</span>;
}

export { Badge };
