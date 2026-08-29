import Skeleton from '@mui/material/Skeleton';
import type { SkeletonProps } from '@mui/material/Skeleton';

/**
 * Base loading placeholder. Stateless — forwards all MUI Skeleton props.
 * Defaults to a wave-animated rounded block.
 */
export function AppSkeleton({
  variant = 'rounded',
  animation = 'wave',
  ...props
}: SkeletonProps) {
  return <Skeleton variant={variant} animation={animation} {...props} />;
}
