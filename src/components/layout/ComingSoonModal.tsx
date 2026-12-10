import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { MoonPhase } from '@/components/brand/MoonPhase';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ComingSoonModal: React.FC<ComingSoonModalProps> = ({ isOpen, onClose }) => (
  <Dialog open={isOpen} onOpenChange={onClose}>
    <DialogContent className="panel sm:max-w-[420px]">
      <DialogHeader className="items-start text-left">
        <MoonPhase fraction={0.22} size={36} className="mb-2" />
        <DialogTitle className="font-display text-xl font-normal">The app is still waxing</DialogTitle>
        <DialogDescription className="pt-1 text-muted-foreground">
          The mobile app isn't out yet. Until then, the full site works in your phone's browser.
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>
);

export default ComingSoonModal;
