import type React from 'react';
import type { ButtonProps, SxProps, Theme } from '@mui/material';
import type { PopperPlacementType } from '@mui/material/Popper';

export interface TourStep {
  /** Element to highlight: ref, CSS selector, or resolver. */
  target?: React.RefObject<HTMLElement> | string | (() => HTMLElement | null);
  title: React.ReactNode;
  description?: React.ReactNode;
  placement?: PopperPlacementType;
  spotlightClicks?: boolean;
  spotlightPadding?: number;
  spotlightRadius?: number;
  nextButtonProps?: ButtonProps;
  prevButtonProps?: ButtonProps;
  onEnter?: () => void;
  onLeave?: () => void;
}

export type TourCloseReason = 'skip' | 'escape' | 'backdrop' | 'finish';

export interface TourProps {
  steps: TourStep[];
  open: boolean;
  step?: number;
  defaultStep?: number;
  onStepChange?: (next: number, prev: number) => void;
  onClose?: (reason: TourCloseReason) => void;
  onFinish?: () => void;
  showProgress?: boolean;
  progressVariant?: 'text' | 'dots';
  disableBackdropClose?: boolean;
  disableEscapeClose?: boolean;
  scrollBehavior?: ScrollBehavior;
  targetTimeoutMs?: number;
  sx?: SxProps<Theme>;
}

export interface TourHandle {
  start: () => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  close: () => void;
}