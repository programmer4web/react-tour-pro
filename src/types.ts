import type React from 'react';
import type {
  BoxProps,
  ButtonProps,
  PaperProps,
  PopperProps,
  SxProps,
  Theme,
  TypographyProps,
} from '@mui/material';
import type { PopperPlacementType } from '@mui/material/Popper';

export interface TourSlots {
  popper?: React.ElementType;
  overlay?: React.ElementType;
  content?: React.ElementType;
  title?: React.ElementType;
  description?: React.ElementType;
  actions?: React.ElementType;
  arrow?: React.ElementType;
  progress?: React.ElementType;
}

export interface TourSlotProps {
  popper?: Partial<PopperProps>;
  overlay?: Partial<BoxProps>;
  content?: Partial<PaperProps>;
  title?: Partial<TypographyProps>;
  description?: Partial<TypographyProps>;
  actions?: Partial<BoxProps>;
  arrow?: Partial<BoxProps>;
  progress?: Partial<BoxProps>;
}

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
  slots?: TourSlots;
  slotProps?: TourSlotProps;
  sx?: SxProps<Theme>;
}

export interface TourHandle {
  open: boolean;
  step: number;
  start: () => void;
  reset: () => void;
  next: () => void;
  prev: () => void;
  goTo: (index: number) => void;
  close: () => void;
}