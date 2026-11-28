import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useTour, useTourSeen } from './hooks';

afterEach(() => {
  window.localStorage.clear();
});

describe('useTour', () => {
  it('clamps next, prev, and goTo to stepCount bounds', () => {
    const { result } = renderHook(() => useTour({ stepCount: 3, initialStep: 1 }));

    act(() => result.current.next());
    expect(result.current.step).toBe(2);

    act(() => result.current.next());
    expect(result.current.step).toBe(2);

    act(() => result.current.prev());
    expect(result.current.step).toBe(1);

    act(() => result.current.goTo(-10));
    expect(result.current.step).toBe(0);

    act(() => result.current.goTo(100));
    expect(result.current.step).toBe(2);
  });

  it('starts and resets to the configured initial step', () => {
    const { result } = renderHook(() => useTour({ initialOpen: false, initialStep: 1, stepCount: 4 }));

    act(() => result.current.goTo(3));
    act(() => result.current.reset());
    expect(result.current.step).toBe(1);

    act(() => result.current.close());
    expect(result.current.open).toBe(false);

    act(() => result.current.start());
    expect(result.current.open).toBe(true);
    expect(result.current.step).toBe(1);
  });
});

describe('useTourSeen', () => {
  it('persists a seen key and reads a new key independently', () => {
    const first = renderHook(() => useTourSeen('dashboard'));
    expect(first.result.current[0]).toBe(false);

    act(() => first.result.current[1]());
    expect(first.result.current[0]).toBe(true);
    expect(window.localStorage.getItem('react-tour-pro:dashboard')).toBe('seen');

    first.unmount();

    const second = renderHook(() => useTourSeen('billing'));
    expect(second.result.current[0]).toBe(false);
  });

  it('fails safely when localStorage is unavailable', () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage unavailable');
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage unavailable');
    });

    const { result } = renderHook(() => useTourSeen('private-mode'));
    expect(result.current[0]).toBe(false);

    act(() => result.current[1]());
    expect(result.current[0]).toBe(true);

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('reacts to storage changes for the matching key', () => {
    const { result } = renderHook(() => useTourSeen('onboarding'));

    act(() => {
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'react-tour-pro:onboarding',
        newValue: 'seen',
        storageArea: window.localStorage,
      }));
    });

    expect(result.current[0]).toBe(true);
  });
});
