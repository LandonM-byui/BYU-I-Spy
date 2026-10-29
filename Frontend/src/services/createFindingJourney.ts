import { InvalidFindCountError } from '../domain/InvalidFindCountError';

export const MAX_FINDING_JOURNEY_FINDS = 5;

export function createFindingJourney(findCount: number): number[] {
  if (!Number.isSafeInteger(findCount) || findCount <= 0 || findCount > MAX_FINDING_JOURNEY_FINDS) {
    throw new InvalidFindCountError();
  }

  return Array.from({ length: findCount }, (_, index) => index + 1);
}
