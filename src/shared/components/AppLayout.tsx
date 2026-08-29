import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import type { ReactNode } from 'react';

interface AppLayoutProps {
  /** Optional top bar / header slot. */
  header?: ReactNode;
  /** Constrains the content width. Defaults to 'sm'. */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  children: ReactNode;
}

/**
 * Base page shell. Stateless — centers content in a full-height column.
 */
export function AppLayout({ header, maxWidth = 'sm', children }: AppLayoutProps) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.default',
      }}
    >
      {header}
      <Container
        component="main"
        maxWidth={maxWidth}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column', py: 4 }}
      >
        {children}
      </Container>
    </Box>
  );
}
