import Button from '@mui/material/Button';
import type { ButtonProps } from '@mui/material/Button';

/**
 * Base button. Stateless — forwards all MUI Button props.
 * Defaults to a contained primary button for the app's primary actions.
 */
export function AppButton({ variant = 'contained', color = 'primary', ...props }: ButtonProps) {
  return <Button variant={variant} color={color} {...props} />;
}
