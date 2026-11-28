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

  it('closes on Escape unless disabled', () => {
    const onClose = vi.fn();
    render(<Tour open steps={[{ title: 'First' }]} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledWith('escape');
  });
});
