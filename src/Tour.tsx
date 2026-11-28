import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Box, Button, Paper, Popper, Typography, useMediaQuery, useTheme } from '@mui/material';
import { useThemeProps } from '@mui/material/styles';
import type { PopperProps } from '@mui/material/Popper';
import { createPortal } from 'react-dom';
import type { TourProps, TourCloseReason } from './types';

const getTarget = (target: TourProps['steps'][number]['target']): HTMLElement | null => {
  if (!target || typeof document === 'undefined') return null;
  if (typeof target === 'string') return document.querySelector<HTMLElement>(target);
  if (typeof target === 'function') return target();
  return target.current;
};

const getScrollableAncestors = (element: HTMLElement): Array<HTMLElement | Window> => {
  const ancestors: Array<HTMLElement | Window> = [];
  let parent = element.parentElement;

  while (parent) {
    const style = typeof getComputedStyle === 'undefined' ? null : getComputedStyle(parent);
    if (style && /(auto|scroll|overlay)/.test(`${style.overflow}${style.overflowX}${style.overflowY}`)) {
      ancestors.push(parent);
    }
    parent = parent.parentElement;
  }

  ancestors.push(window);
  return ancestors;
};

const TourInner: React.FC<TourProps> = ({
  steps, open, step: controlledStep, defaultStep = 0, onStepChange, onClose, onFinish,
  showProgress = true, progressVariant = 'text', disableBackdropClose = false,
  disableEscapeClose = false, scrollBehavior = 'smooth', targetTimeoutMs = 2000,
  slots = {}, slotProps = {}, sx,
}) => {
  const theme = useTheme();
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [uncontrolledStep, setUncontrolledStep] = useState(defaultStep);
  const index = controlledStep ?? uncontrolledStep;
  const safeIndex = steps.length ? Math.min(Math.max(index, 0), steps.length - 1) : 0;

  useEffect(() => {
    if (!open && controlledStep === undefined) {
      setUncontrolledStep(defaultStep);
    }
  }, [open, controlledStep, defaultStep]);
  const current = steps[safeIndex];
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const popperRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();
  const maskId = React.useId().replace(/:/g, '');

  const OverlaySlot = slots.overlay ?? Box;
  const PopperSlot = slots.popper ?? Popper;
  const ContentSlot = slots.content ?? Paper;
  const TitleSlot = slots.title ?? Typography;
  const DescriptionSlot = slots.description ?? Typography;
  const ActionsSlot = slots.actions ?? Box;
  const ProgressSlot = slots.progress ?? Box;

  const changeStep = useCallback((next: number) => {
    if (next < 0 || next >= steps.length) return;
    onStepChange?.(next, safeIndex);
    if (controlledStep === undefined) setUncontrolledStep(next);
  }, [controlledStep, onStepChange, safeIndex, steps.length]);

  const close = useCallback((reason: TourCloseReason) => onClose?.(reason), [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocus.current = document.activeElement as HTMLElement;
    const frame = requestAnimationFrame(() => {
      popperRef.current?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(frame);
      if (previousFocus.current?.isConnected) {
        previousFocus.current.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open || !current) return;

    let timeout: ReturnType<typeof setTimeout> | undefined;
    let mutationObserver: MutationObserver | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let animationFrame: number | undefined;
    let activeTarget: HTMLElement | null = null;
    const scrollAncestors = new Set<HTMLElement | Window>();

    current.onEnter?.();

    const removeScrollListeners = () => {
      scrollAncestors.forEach((ancestor) => {
        ancestor.removeEventListener('scroll', scheduleUpdate, true);
      });
      scrollAncestors.clear();
    };

    const scheduleUpdate = () => {
      if (animationFrame !== undefined) return;
      animationFrame = requestAnimationFrame(() => {
        animationFrame = undefined;
        const found = getTarget(current.target);
        setAnchor(found);
        setRect(found?.getBoundingClientRect() ?? null);

        if (found !== activeTarget) {
          removeScrollListeners();
          resizeObserver?.disconnect();
          activeTarget = found;

          if (found) {
            getScrollableAncestors(found).forEach((ancestor) => {
              scrollAncestors.add(ancestor);
              ancestor.addEventListener('scroll', scheduleUpdate, true);
            });
            resizeObserver = new ResizeObserver(scheduleUpdate);
            resizeObserver.observe(found);
          }
        }
      });
    };

    const resolveTarget = () => {
      const found = getTarget(current.target);
      setAnchor(found);
      setRect(found?.getBoundingClientRect() ?? null);

      if (found && found !== activeTarget) {
        removeScrollListeners();
        resizeObserver?.disconnect();
        activeTarget = found;
        if (typeof found.scrollIntoView === 'function') {
          found.scrollIntoView({
            behavior: reducedMotion ? 'auto' : scrollBehavior,
            block: 'center',
            inline: 'center',
          });
        }
        getScrollableAncestors(found).forEach((ancestor) => {
          scrollAncestors.add(ancestor);
          ancestor.addEventListener('scroll', scheduleUpdate, true);
        });
        resizeObserver = new ResizeObserver(scheduleUpdate);
        resizeObserver.observe(found);
      } else if (!found && activeTarget) {
        removeScrollListeners();
        resizeObserver?.disconnect();
        activeTarget = null;
        setAnchor(null);
        setRect(null);
      }

      return found;
    };

    const found = resolveTarget();

    if (!found && current.target) {
      timeout = setTimeout(() => {
        const lateTarget = getTarget(current.target);
        if (lateTarget) {
          resolveTarget();
          return;
        }

        if (process.env.NODE_ENV !== 'production') {
          console.warn('[react-tour-pro] Tour target was not found within targetTimeoutMs:', current.target);
        }
        if (safeIndex < steps.length - 1) {
          changeStep(safeIndex + 1);
        }
      }, targetTimeoutMs);

      mutationObserver = new MutationObserver(() => {
        const lateTarget = getTarget(current.target);
        if (lateTarget) {
          if (timeout) clearTimeout(timeout);
          timeout = undefined;
          mutationObserver?.disconnect();
          resolveTarget();
        }
      });
      mutationObserver.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('resize', scheduleUpdate);

    return () => {
      current.onLeave?.();
      if (timeout) clearTimeout(timeout);
      if (animationFrame !== undefined) cancelAnimationFrame(animationFrame);
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
      removeScrollListeners();
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [open, safeIndex, current, targetTimeoutMs, scrollBehavior, reducedMotion, steps.length, changeStep]);

  useEffect(() => {
    if (!open) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !disableEscapeClose) {
        event.preventDefault();
        close('escape');
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        changeStep(theme.direction === 'rtl' ? safeIndex - 1 : safeIndex + 1);
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        changeStep(theme.direction === 'rtl' ? safeIndex + 1 : safeIndex - 1);
        return;
      }

      if (event.key === 'Tab') {
        const root = popperRef.current;
        if (!root) return;
        const elements = Array.from(root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'));
        if (!elements.length) return;
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [open, safeIndex, disableEscapeClose, changeStep, close]);

  if (!open || !current) return null;

  const padding = current.spotlightPadding ?? 8;
  const radius = current.spotlightRadius ?? 8;
  const viewportPadding = 16;
  const viewportWidth = typeof window === 'undefined' ? 0 : window.innerWidth;
  const viewportHeight = typeof window === 'undefined' ? 0 : window.innerHeight;

  const spot = rect ? {
    left: Math.min(
      Math.max(viewportPadding, rect.left - padding),
      Math.max(viewportPadding, viewportWidth - (rect.width + padding * 2) - viewportPadding),
    ),
    top: Math.min(
      Math.max(viewportPadding, rect.top - padding),
      Math.max(viewportPadding, viewportHeight - (rect.height + padding * 2) - viewportPadding),
    ),
    width: Math.max(0, Math.min(rect.width + padding * 2, viewportWidth - viewportPadding * 2)),
    height: Math.max(0, Math.min(rect.height + padding * 2, viewportHeight - viewportPadding * 2)),
  } : null;
  const popperWidth = Math.max(0, Math.min(360, viewportWidth - viewportPadding * 2));
  const virtualAnchor: PopperProps['anchorEl'] = spot
    ? { getBoundingClientRect: () => new DOMRect(spot.left, spot.top, spot.width, spot.height) }
    : {
        getBoundingClientRect: () => typeof window === 'undefined'
          ? new DOMRect(0, 0, 0, 0)
          : new DOMRect(
              (window.innerWidth - popperWidth) / 2,
              (window.innerHeight - 240) / 2,
              popperWidth,
              240,
            ),
      };

  const content = (
    <>
      {spot && <OverlaySlot aria-hidden="true" {...slotProps.overlay} sx={{ position: 'fixed', inset: 0, zIndex: theme.zIndex.modal - 1, pointerEvents: current.spotlightClicks ? 'none' : 'auto', ...slotProps.overlay?.sx }}>
        <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, transition: reducedMotion ? 'none' : 'all 240ms ease' }}>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={viewportWidth} height={viewportHeight}>
              <rect width={viewportWidth} height={viewportHeight} fill="white" />
              <rect x={spot.left} y={spot.top} width={spot.width} height={spot.height} rx={radius} ry={radius} fill="black" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="rgba(0,0,0,.58)" mask={`url(#${maskId})`} />
        </svg>
      </OverlaySlot>}
      {!spot && <OverlaySlot aria-hidden="true" onClick={() => !disableBackdropClose && close('backdrop')} {...slotProps.overlay} sx={{ position: 'fixed', inset: 0, zIndex: theme.zIndex.modal - 1, bgcolor: 'rgba(0,0,0,.58)', ...slotProps.overlay?.sx }} />}
      <PopperSlot open placement={spot ? (current.placement ?? 'bottom') : 'bottom'} anchorEl={virtualAnchor} popperOptions={{ strategy: 'fixed' }} {...slotProps.popper} sx={{ zIndex: theme.zIndex.modal + 1, ...slotProps.popper?.sx }} modifiers={[
        { name: 'offset', options: { offset: [0, 12] } },
        {
          name: 'flip',
          options: {
            boundary: 'clippingParents',
            padding: 16,
            fallbackPlacements: spot
              ? (theme.direction === 'rtl'
                  ? ['bottom', 'top', 'right', 'left']
                  : ['bottom', 'top', 'left', 'right'])
              : ['bottom'],
          },
        },
        { name: 'preventOverflow', options: { boundary: 'viewport', padding: 16, altAxis: true, tether: false } },
      ]}
      >
        <ContentSlot ref={popperRef} role="dialog" aria-modal="false" aria-labelledby={titleId} aria-describedby={current.description ? descriptionId : undefined} tabIndex={-1} elevation={8} {...slotProps.content} sx={{ width: popperWidth ? `${popperWidth}px` : 'min(360px, calc(100vw - 32px))', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 32px)', overflowY: 'auto', p: 2.5, outline: 'none', ...slotProps.content?.sx, ...sx }}>
          <TitleSlot id={titleId} component="h2" variant="h6" {...slotProps.title}>{current.title}</TitleSlot>
          {current.description && <DescriptionSlot id={descriptionId} sx={{ mt: 1, color: 'text.secondary', ...slotProps.description?.sx }} {...slotProps.description}>{current.description}</DescriptionSlot>}
          {showProgress && (progressVariant === 'text'
            ? <Typography aria-live="polite" sx={{ mt: 2, mb: 1, color: 'text.secondary', fontSize: 13 }}>{safeIndex + 1} of {steps.length}</Typography>
            : <ProgressSlot aria-label={`Step ${safeIndex + 1} of ${steps.length}`} {...slotProps.progress} sx={{ display: 'flex', gap: 0.75, my: 2, ...slotProps.progress?.sx }}>{steps.map((_, i) => <Box key={i} sx={{ width: i === safeIndex ? 20 : 8, height: 8, borderRadius: 4, bgcolor: i === safeIndex ? 'primary.main' : 'action.disabled' }} />)}</ProgressSlot>)}
          <ActionsSlot sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, direction: theme.direction, ...slotProps.actions?.sx }} {...slotProps.actions}>
            <Button type="button" onClick={() => close('skip')}>Skip</Button>
            <Box sx={{ display: 'flex', gap: 1 }}>
              {safeIndex > 0 && <Button type="button" {...current.prevButtonProps} onClick={(event) => { current.prevButtonProps?.onClick?.(event); changeStep(safeIndex - 1); }}>Back</Button>}
              {safeIndex < steps.length - 1
                ? <Button type="button" variant="contained" {...current.nextButtonProps} onClick={(event) => { current.nextButtonProps?.onClick?.(event); changeStep(safeIndex + 1); }}>Next</Button>
                : <Button type="button" variant="contained" {...current.nextButtonProps} onClick={(event) => { current.nextButtonProps?.onClick?.(event); onFinish?.(); close('finish'); }}>Finish</Button>}
            </Box>
          </ActionsSlot>
          <span aria-live="polite" aria-atomic="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Step {safeIndex + 1} of {steps.length}: {typeof current.title === 'string' ? current.title : ''}</span>
        </ContentSlot>
      </PopperSlot>
    </>
  );

  return typeof document === 'undefined' ? null : createPortal(content, document.body);
};

const Tour = (props: TourProps) => {
  const themeProps = useThemeProps({ props, name: 'MuiTour' });
  return <TourInner {...themeProps} />;
};

export default Tour;
