import { createFindingJourney } from '../src/services/createFindingJourney';
import { InvalidFindCountError } from '../src/domain/InvalidFindCountError';

describe('createFindingJourney', () => {
  it('creates one numbered find for each requested find', () => {
    expect(createFindingJourney(3)).toEqual([1, 2, 3]);
  });

  it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects invalid find count %s',
    (count) => {
      expect(() => createFindingJourney(count)).toThrow(InvalidFindCountError);
    },
  );

  it('rejects journeys longer than five finds', () => {
    expect(() => createFindingJourney(6)).toThrow(InvalidFindCountError);
  });
});
