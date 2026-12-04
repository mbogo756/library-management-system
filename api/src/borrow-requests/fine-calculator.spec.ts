import { describe, expect, it } from 'vitest';
import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T12:00:00Z');
    const onTimeReturn = new Date('2026-12-10T10:00:00Z');
    const earlyReturn = new Date('2026-12-08T12:00:00Z');

    expect(calculateFine(dueDate, onTimeReturn, 5)).toBe(0);
    expect(calculateFine(dueDate, earlyReturn, 5)).toBe(0);
  });

  it('computes the fine accurately when returned late', () => {
    const dueDate = new Date('2026-12-10T00:00:00Z');
    const lateReturn = new Date('2026-12-13T00:00:00Z');

    expect(calculateFine(dueDate, lateReturn, 2.5)).toBe(7.5);
  });
});
