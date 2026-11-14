import { afterEach, describe, expect, it } from 'vitest';

import { isOpen, registerFold, setAllFolds, setFold } from '../src/lib/fold';

describe('fold state', () => {
  const cleanups: (() => void)[] = [];
  afterEach(() => {
    setAllFolds(true);
    for (const cleanup of cleanups.splice(0)) cleanup();
  });

  it('starts open and toggles one region at a time', () => {
    expect(isOpen('a')).toBe(true);
    setFold('a', false);
    expect(isOpen('a')).toBe(false);
    expect(isOpen('b')).toBe(true);
    setFold('a', true);
    expect(isOpen('a')).toBe(true);
  });

  it('collapses and expands every registered region', () => {
    cleanups.push(registerFold('a'), registerFold('b'));
    setAllFolds(false);
    expect(isOpen('a')).toBe(false);
    expect(isOpen('b')).toBe(false);
    expect(isOpen('never-registered')).toBe(true);
    setAllFolds(true);
    expect(isOpen('a')).toBe(true);
    expect(isOpen('b')).toBe(true);
  });

  it('forgets a region once it is unregistered', () => {
    const unregister = registerFold('gone');
    unregister();
    setAllFolds(false);
    expect(isOpen('gone')).toBe(true);
  });
});
