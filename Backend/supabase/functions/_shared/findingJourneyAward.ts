import { distanceInMeters } from './dailyChallengeRules.ts';

export const FINDING_JOURNEY_POINTS_PER_FIND = 100;
export const FINDING_JOURNEY_VERIFICATION_RADIUS_METERS = 10;

export type FindingJourneyAwardInput = {
  journeyId: string;
  landmarkLocationId: number;
  latitude: number;
  longitude: number;
};

export type LandmarkCoordinates = {
  id: number;
  latitude: number;
  longitude: number;
};

export interface FindingJourneyAwardRepository {
  getLandmarkCoordinates(landmarkLocationId: number): Promise<LandmarkCoordinates | null>;
  awardOnce(
    profileId: string,
    journeyId: string,
    landmarkLocationId: number,
    points: number,
  ): Promise<{ awarded: boolean; points: number }>;
}

export class JourneyLandmarkNotFoundError extends Error {
  constructor() {
    super('The requested landmark was not found.');
    this.name = 'JourneyLandmarkNotFoundError';
  }
}

export class JourneyFindTooFarError extends Error {
  constructor() {
    super('Move within 10 meters of this find to complete it.');
    this.name = 'JourneyFindTooFarError';
  }
}

export async function awardFindingJourneyFind(
  repository: FindingJourneyAwardRepository,
  profileId: string,
  input: FindingJourneyAwardInput,
): Promise<{ awarded: boolean; points: number }> {
  const landmark = await repository.getLandmarkCoordinates(input.landmarkLocationId);
  if (!landmark) throw new JourneyLandmarkNotFoundError();

  const distance = distanceInMeters(
    input.latitude,
    input.longitude,
    landmark.latitude,
    landmark.longitude,
  );
  if (distance > FINDING_JOURNEY_VERIFICATION_RADIUS_METERS) {
    throw new JourneyFindTooFarError();
  }

  return repository.awardOnce(
    profileId,
    input.journeyId,
    input.landmarkLocationId,
    FINDING_JOURNEY_POINTS_PER_FIND,
  );
}
