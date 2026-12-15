import { DwellTimePipe } from './dwell-time.pipe';

describe('DwellTimePipe', () => {
  const pipe = new DwellTimePipe();

  it('formats sub-60 minutes without 0h prefix', () => {
    expect(pipe.transform(42)).toBe('42m');
  });

  it('formats hours and minutes', () => {
    expect(pipe.transform(102)).toBe('1h 42m');
  });

  it('formats exact hours', () => {
    expect(pipe.transform(120)).toBe('2h 0m');
  });

  it('handles 0 minutes', () => {
    expect(pipe.transform(0)).toBe('0m');
  });
});
