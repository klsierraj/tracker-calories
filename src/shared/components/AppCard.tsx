import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import type { CardProps } from '@mui/material/Card';
import type { ReactNode } from 'react';

interface AppCardProps extends CardProps {
  /** When true, wraps children in a padded CardContent. Defaults to true. */
  padded?: boolean;
  children: ReactNode;
}

/**
 * Base surface card. Stateless — pure presentation.
 */
export function AppCard({ padded = true, children, ...props }: AppCardProps) {
  return (
    <Card {...props}>
      {padded ? <CardContent>{children}</CardContent> : children}
    </Card>
  );
}
