import { useRef, type ChangeEvent } from 'react';
import PhotoCameraRounded from '@mui/icons-material/PhotoCameraRounded';
import { AppButton } from '@/shared/components';

interface CameraInputProps {
  onFile: (file: File) => void;
  label?: string;
  disabled?: boolean;
}

export function CameraInput({ onFile, label = 'Add a meal', disabled }: CameraInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onFile(file);
    event.target.value = '';
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handleChange}
      />
      <AppButton
        fullWidth
        startIcon={<PhotoCameraRounded />}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </AppButton>
    </>
  );
}
