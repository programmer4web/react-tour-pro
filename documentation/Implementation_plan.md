# React Tour Pro: Implementation Plan for 1.0.0

## Goal

Complete `react-tour-pro` as a production-ready, MUI-native guided tour and onboarding package. It must be dependency-light, SSR-safe, accessible, themeable, and compatible with React 18/19 and MUI 5/6/7.

## Current Status

The initial `0.1.0` implementation contains:

- Controlled and uncontrolled step state
- Ref, CSS selector, and resolver targets
- Target-less viewport steps
- SVG spotlight masking
- Fixed Popper positioning
- Placement flipping and viewport overflow handling
- Scroll and resize tracking
- Keyboard navigation and focus restoration
- Progress and Back/Next/Skip/Finish controls
- `useTour` and `useTourSeen`
- Rollup ESM/CJS builds and TypeScript declarations
- Vitest and React Testing Library setup

## Scope

### Included

- MUI theme integration and style overrides
- `slots`, `slotProps`, and `sx`
- Target reliability and missing-target handling
- Placement fallbacks and viewport safety
- Focus management, live announcements, keyboard support, RTL, and reduced motion
- Storybook documentation and demos
- Canonical Storybook repository: `..\evaficy-storybook`
- Published demo target: `https://components.evaficy.com`
- Unit, browser, SSR, and package smoke tests
- npm publishing and semantic versioning

### Non-goals

- Hosted onboarding or analytics
- Cross-route tour orchestration
- React Native
- Visual tour builder
- Dependencies on react-joyride, Shepherd, Driver.js, or Intro.js
- Built-in router integration

## Public API

Keep the API stable unless a breaking change is explicitly documented before `1.0.0`.

```ts
interface TourStep {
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

interface TourProps {
  steps: TourStep[];
  open: boolean;
  step?: number;
  defaultStep?: number;
  onStepChange?: (next: number, previous: number) => void;
  onClose?: (reason: 'skip' | 'escape' | 'backdrop' | 'finish') => void;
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
```

## Milestone 1: API and Theme Finalization

### Work

- Finalize JSDoc for every public prop and export.
- Add `slots` and `slotProps` for overlay, popper, content, title, description, actions, arrow, and progress.
- Add MUI `MuiTour` module augmentation.
- Support `theme.components.MuiTour.defaultProps` and `styleOverrides`.
- Define stable class names and slot names.
- Define behavior for out-of-range controlled step indexes.
- Verify prop composition and callback forwarding.

### Acceptance criteria

- The API is documented and controlled by Storybook controls.
- Consumers can customize the component with `sx`, `slotProps`, and `theme.components.MuiTour`.
- No undocumented breaking changes are introduced after `0.1.0`.
