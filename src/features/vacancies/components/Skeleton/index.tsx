import { cn } from '@/shared/lib/cn';

interface SkeletonProps {
  className?: string;
}

function Skeleton({ className }: SkeletonProps) {
  return <div className={cn('bg-divider motion-safe:animate-pulse', className)} />;
}

export { Skeleton };
