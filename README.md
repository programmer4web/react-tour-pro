# React Tour Pro

An MUI-native guided tour and onboarding walkthrough component for React.

[Live demos](https://components.evaficy.com) Â· [Evaficy Smart Test](https://app.evaficy.com) Â· [GitHub](https://github.com/programmer4web/react-tour-pro)

> Built by [EVAFICY](https://evaficy.com), a React, TypeScript and Node.js development team.

## Features

- Material UI theme integration
- Controlled and uncontrolled step state
- Ref, CSS selector, or resolver-based targets
- Target-less centered steps
- Rounded SVG spotlight mask
- Automatic placement fallback and viewport clamping
- Scroll and resize tracking
- Missing-target timeout and MutationObserver support
- Back, Next, Skip, Finish, Escape, and arrow-key navigation
- Focus move and restore, focus trapping, and live step announcements
- Reduced-motion support
- TypeScript declarations
- ESM and CommonJS builds

## Installation

```bash
npm install react-tour-pro @mui/material react react-dom
```

```bash
yarn add react-tour-pro @mui/material react react-dom
```

## Quick Start

```tsx
import { useRef, useState } from 'react';
import { Tour } from 'react-tour-pro';

function App() {
  const targetRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button ref={targetRef} onClick={() => setOpen(true)}>Start tour</button>
      <Tour
        open={open}
        steps={[
          {
            target: targetRef,
            title: 'Welcome',
            description: 'This button starts the onboarding flow.',
            placement: 'bottom',
          },
          {
            title: 'One last step',
            description: 'This target-less step is centered in the viewport.',
          },
        ]}
        onFinish={() => setOpen(false)}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
```

## Controlled Steps

```tsx
<Tour
  open
  step={currentStep}
  steps={steps}
  onStepChange={(next) => setCurrentStep(next)}
/>
```

Omit `step` to use `defaultStep` and uncontrolled state.


## Imperative Control

```tsx
import { useTour } from 'react-tour-pro';

const tour = useTour();

<button onClick={tour.start}>Start</button>
<Tour
  open={tour.open}
  step={tour.step}
  steps={steps}
  onStepChange={(next) => tour.goTo(next)}
  onClose={tour.close}
/>
```

Available methods: `start`, `next`, `prev`, `goTo`, and `close`.

## Persistence

```tsx
import { useTourSeen } from 'react-tour-pro';

const [seen, markSeen] = useTourSeen('dashboard-onboarding');

useEffect(() => {
  if (!seen) setOpen(true);
}, [seen]);

<Tour open={open} steps={steps} onFinish={markSeen} />
```

`useTourSeen` guards `localStorage` access and treats storage failures as unseen.

## TourStep

| Prop | Type | Description |
|---|---|---|
| `target` | `RefObject<HTMLElement> \| string \| (() => HTMLElement \| null)` | Element to highlight. Omit for a centered step. |
| `title` | `ReactNode` | Step title. |
| `description` | `ReactNode` | Optional step description. |
| `placement` | `PopperPlacementType` | Preferred MUI Popper placement. |
| `spotlightClicks` | `boolean` | Allow pointer interaction with the spotlighted target. |
| `spotlightPadding` | `number` | Extra pixels around the target. |
| `spotlightRadius` | `number` | Spotlight corner radius. |
| `nextButtonProps` | `ButtonProps` | Per-step Next button props. |
| `prevButtonProps` | `ButtonProps` | Per-step Back button props. |
| `onEnter` | `() => void` | Called when entering the step. |
| `onLeave` | `() => void` | Called when leaving the step. |

## TourProps

| Prop | Type | Default | Description |
|---|---|---|---|
| `steps` | `TourStep[]` | required | Tour step definitions. |
| `open` | `boolean` | required | Controls tour visibility. |
| `step` | `number` | â€” | Controlled step index. |
| `defaultStep` | `number` | `0` | Initial uncontrolled step. |
| `onStepChange` | `(next, previous) => void` | â€” | Called when the step changes. |
| `onClose` | `(reason) => void` | â€” | Called for skip, Escape, backdrop, or finish closes. |
| `onFinish` | `() => void` | â€” | Called from the Finish button. |
| `showProgress` | `boolean` | `true` | Shows text or dot progress. |
| `progressVariant` | `'text' \| 'dots'` | `'text'` | Progress display style. |
| `disableBackdropClose` | `boolean` | `false` | Prevents target-less backdrop clicks from closing. |
| `disableEscapeClose` | `boolean` | `false` | Prevents Escape from closing. |
| `scrollBehavior` | `ScrollBehavior` | `'smooth'` | Target scroll behavior. |
| `targetTimeoutMs` | `number` | `2000` | Missing-target wait time. |
| `sx` | `SxProps<Theme>` | â€” | MUI styling for the dialog paper. |

## Placement and Positioning

The spotlight uses an SVG mask with a rounded cutout. The Popper uses fixed positioning, automatic placement flipping, and viewport overflow clamping. For example, a `right` placement that cannot fit moves to `bottom`, then `top`, `left`, or `right` when it fits.

## Accessibility

- Dialog role with title and optional description associations
- Polite step announcements
- Focus moves into the dialog and returns to the previous element on close
- Tab/Shift+Tab stays inside the dialog controls
- Escape closes unless disabled
- Arrow Left/Right changes steps
- Reduced-motion preference disables smooth transitions and smooth scrolling

Manual VoiceOver and NVDA passes should be added before publishing a stable release.

## SSR

Tour access to `window`, `document`, and `ResizeObserver` is guarded or limited to effects and client rendering. It is compatible with Next.js App Router when the consuming component is marked as a client component.

## Peer Dependencies

- React 18 or 19
- React DOM 18 or 19
- MUI Material 5.15, 6, or 7

## Development

```bash
npm install
npm test
npm run build
```

## License

MIT License

---

Made by [EVAFICY](https://evaficy.com): custom React and Node.js development, full-stack applications, and [Evaficy Smart Test](https://app.evaficy.com).

More open-source components: [live demos](https://components.evaficy.com) Â· [GitHub](https://github.com/programmer4web) Â· [npm](https://www.npmjs.com/~evaficy)

