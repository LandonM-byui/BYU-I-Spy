import { InvalidFindCountError } from '../domain/InvalidFindCountError';

export function createFindingJourney(findCount: number): number[] {
  if (!Number.isSafeInteger(findCount) || findCount <= 0) {
    throw new InvalidFindCountError();
  }

  return Array.from({ length: findCount }, (_, index) => index + 1);
}
