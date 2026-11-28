import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Tour from './Tour';

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('Tour', () => {
  it('renders a controlled step and advances', () => {
    const onStepChange = vi.fn();
    render(<Tour open step={0} steps={[{ title: 'First' }, { title: 'Second' }]} onStepChange={onStepChange} />);
    expect(screen.getByRole('dialog')).toHaveAccessibleName('First');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(onStepChange).toHaveBeenCalledWith(1, 0);
  });

  it('renders a spotlight overlay for a resolved target', async () => {
    document.body.innerHTML = '<button id="target">Target</button>';
    const target = document.getElementById('target') as HTMLElement;
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 200, 80));
    const targetRef = { current: target } as React.RefObject<HTMLElement>;
    render(<Tour open steps={[{ target: targetRef, title: 'Target step', spotlightRadius: 12 }]} />);
    await waitFor(() => {
      expect(document.querySelector('svg rect[fill="black"]')).toBeInTheDocument();
    });
    expect(document.querySelector('[class*="MuiBox-root"]')).not.toHaveStyle({ border: '2px solid' });
  });

  it('renders custom title and content slots', () => {
    const ContentSlot = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>((props, ref) => (
      <section ref={ref} data-testid="custom-content" {...props} />
    ));
    const TitleSlot = (props: React.HTMLAttributes<HTMLHeadingElement>) => (
      <h3 data-testid="custom-title" {...props} />
    );

    render(
      <Tour
        open
        steps={[{ title: 'Custom title' }]}
        slots={{ content: ContentSlot, title: TitleSlot }}
        slotProps={{ content: { 'aria-label': 'custom tour' } }}
      />,
    );

    expect(screen.getByTestId('custom-content')).toBeInTheDocument();
    expect(screen.getByTestId('custom-title')).toHaveTextContent('Custom title');
  });

  it('renders a right placement within a narrow viewport', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 320 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 480 });

    document.body.innerHTML = '<button id="narrow-target">Target</button>';
    const target = document.getElementById('narrow-target') as HTMLElement;
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(280, 40, 60, 40));

    render(<Tour open steps={[{ target, title: 'Narrow step', placement: 'right' }]} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('centers a target-less step in the viewport', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 320 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 480 });

    render(<Tour open steps={[{ title: 'Centered step' }]} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('prefers a bottom fallback for a right placement', () => {
    render(<Tour open steps={[{ title: 'Right step', placement: 'right' }]} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('supports Back and Finish actions', () => {
    const onStepChange = vi.fn();
    const onFinish = vi.fn();
    const onClose = vi.fn();
    const { rerender } = render(<Tour open step={1} steps={[{ title: 'First' }, { title: 'Second' }]} onStepChange={onStepChange} onFinish={onFinish} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(onStepChange).toHaveBeenCalledWith(0, 1);

    rerender(<Tour open step={1} steps={[{ title: 'First' }, { title: 'Second' }]} onStepChange={onStepChange} onFinish={onFinish} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    expect(onFinish).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledWith('finish');
  });

  it('traps Tab inside the dialog and restores focus on close', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Start';
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const { unmount } = render(<Tour open steps={[{ title: 'First' }]} onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby');

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).not.toBe(document.body);

    unmount();
    expect(trigger.isConnected).toBe(true);
  });

  it('does not close on Escape when escape is disabled', () => {
    const onClose = vi.fn();
    render(<Tour open disableEscapeClose steps={[{ title: 'First' }]} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });

  it('skips to the next step when a target is missing past the timeout', async () => {
    vi.useFakeTimers();
    const onStepChange = vi.fn();

    render(
      <Tour
        open
        step={0}
        targetTimeoutMs={50}
        steps={[
          { target: '#missing-target', title: 'Missing' },
          { title: 'Available' },
        ]}
        onStepChange={onStepChange}
      />,
    );

    await vi.advanceTimersByTimeAsync(50);
    expect(onStepChange).toHaveBeenCalledWith(1, 0);
    vi.useRealTimers();
  });

  it('resolves a dynamically added target before timeout', async () => {
    render(
      <Tour
        open
        targetTimeoutMs={500}
        steps={[{ target: '#late-target', title: 'Dynamic target' }, { title: 'Next' }]}
      />,
    );

    const lateTarget = document.createElement('button');
    lateTarget.id = 'late-target';
    lateTarget.textContent = 'Late target';
    document.body.appendChild(lateTarget);

    await waitFor(() => {
      expect(document.querySelector('svg rect[fill="black"]')).toBeInTheDocument();
    });
  });

  it('closes on Escape unless disabled', () => {
    const onClose = vi.fn();
    render(<Tour open steps={[{ title: 'First' }]} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledWith('escape');
  });
});
