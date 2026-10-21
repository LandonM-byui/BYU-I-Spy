import { DailyFindTimer } from '../src/services/DailyFindTimer';

describe('DailyFindTimer', () => {
  it('reports elapsed whole seconds since it started', () => {
    let now = 1_000;
    const timer = new DailyFindTimer(() => now);
    timer.start();

    now = 4_250;

    expect(timer.getElapsedSeconds()).toBe(3);
  });

  it('stops at the elapsed time and keeps that time', () => {
    let now = 1_000;
    const timer = new DailyFindTimer(() => now);
    timer.start();
    now = 6_000;

    expect(timer.stop()).toBe(5);

    now = 10_000;
    expect(timer.getElapsedSeconds()).toBe(5);
  });

  it('formats elapsed time as hours, minutes, and seconds', () => {
    expect(DailyFindTimer.format(3_661)).toBe('01:01:01');
  });
});
