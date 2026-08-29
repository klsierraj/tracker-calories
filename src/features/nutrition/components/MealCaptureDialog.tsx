import { useState, type SyntheticEvent } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { MealPhotoTab } from './MealPhotoTab';
import { MealSearchTab } from './MealSearchTab';

type MealTab = 'photo' | 'search';

interface MealCaptureDialogProps {
  open: boolean;
  onClose: () => void;
}

export function MealCaptureDialog({ open, onClose }: MealCaptureDialogProps) {
  const [tab, setTab] = useState<MealTab>('search');

  const handleTabChange = (_e: SyntheticEvent, next: MealTab) => setTab(next);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ pb: 0 }}>Log a meal</DialogTitle>
      <Tabs value={tab} onChange={handleTabChange} variant="fullWidth" sx={{ px: 2 }}>
        <Tab label="Search" value="search" />
        <Tab label="Photo" value="photo" />
      </Tabs>
      <DialogContent>
        {tab === 'search' ? <MealSearchTab onSaved={onClose} /> : <MealPhotoTab onSaved={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
