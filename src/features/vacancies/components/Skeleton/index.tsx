import { cn } from '@/shared/lib/cn';

/** Props of a placeholder block. */
interface SkeletonProps {
  /** The block's size and shape (`h-4 w-1/2 rounded-full`); the pulse and color are fixed. */
  className?: string;
}

/** One pulsing placeholder block, decorative: it carries no text and no role. */
function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('bg-divider motion-safe:animate-pulse', className)} />;
}

export { Skeleton };
