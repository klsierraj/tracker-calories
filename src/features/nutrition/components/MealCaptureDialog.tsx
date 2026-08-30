import { useState, type SyntheticEvent } from 'react';
import type { Meal } from '@/shared/types/database.types';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { MealPhotoTab } from './MealPhotoTab';
import { MealSearchTab } from './MealSearchTab';
import { MealScanTab } from './MealScanTab';

type MealTab = 'search' | 'scan' | 'photo';

interface MealCaptureDialogProps {
  open: boolean;
  mealType: Meal['meal_type'];
  onClose: () => void;
}

export function MealCaptureDialog({ open, mealType, onClose }: MealCaptureDialogProps) {
  const [tab, setTab] = useState<MealTab>('search');

  const handleTabChange = (_e: SyntheticEvent, next: MealTab) => setTab(next);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ pb: 0 }}>Log a meal</DialogTitle>
      <Tabs value={tab} onChange={handleTabChange} variant="fullWidth" sx={{ px: 2 }}>
        <Tab label="Search" value="search" />
        <Tab label="Scan" value="scan" />
        <Tab label="Photo" value="photo" />
      </Tabs>
      <DialogContent>
        {tab === 'search' && <MealSearchTab mealType={mealType} onSaved={onClose} />}
        {tab === 'scan' && <MealScanTab mealType={mealType} onSaved={onClose} />}
        {tab === 'photo' && <MealPhotoTab mealType={mealType} onSaved={onClose} />}
      </DialogContent>
    </Dialog>
  );
}

