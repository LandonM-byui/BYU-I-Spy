import {
  FindingJourney,
  FindingJourneyLandmarkSource,
  FindingJourneyRepository,
} from '../domain/FindingJourney';
import type { FindingJourneyAwarder } from '../domain/FindingJourney';
import { createFindingJourney } from './createFindingJourney';

const JOURNEY_MINUTES_PER_FIND = 30;
const MINUTES_PER_SECOND = 60;
const MILLISECONDS_PER_SECOND = 1_000;
const VERIFICATION_RADIUS_METERS = 10;

type Coordinates = { latitude: number; longitude: number };

type FindingJourneyServiceDependencies = {
  landmarks: FindingJourneyLandmarkSource;
  journeys: FindingJourneyRepository;
  awards: FindingJourneyAwarder;
  now?: () => number;
  random?: () => number;
};

export class FindingJourneyService {
  private readonly now: () => number;
  private readonly random: () => number;

  constructor(private readonly dependencies: FindingJourneyServiceDependencies) {
    this.now = dependencies.now ?? Date.now;
    this.random = dependencies.random ?? Math.random;
  }

  async start(findCount: number): Promise<FindingJourney> {
    createFindingJourney(findCount);
    const availableFinds = await this.dependencies.landmarks.loadAll();
    const distinctFinds = [...new Map(availableFinds.map((find) => [find.id, find])).values()];
    if (distinctFinds.length < findCount) {
      throw new Error('Not enough landmarks are available for this journey.');
    }
    const shuffledFinds = [...distinctFinds];
    for (let index = shuffledFinds.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(this.random() * (index + 1));
      [shuffledFinds[index], shuffledFinds[swapIndex]] = [shuffledFinds[swapIndex], shuffledFinds[index]];
    }
    const finds = shuffledFinds.slice(0, findCount);

    const startedAt = this.now();
    const journey: FindingJourney = {
      journeyId: `${startedAt.toString(36)}-${Math.floor(this.random() * Number.MAX_SAFE_INTEGER).toString(36)}`,
      finds,
      startedAt,
      expiresAt: startedAt + findCount * JOURNEY_MINUTES_PER_FIND * MINUTES_PER_SECOND * MILLISECONDS_PER_SECOND,
      completedFindIds: [],
      points: 0,
      status: 'active',
    };
    await this.dependencies.journeys.save(journey);
    return journey;
  }

  async resume(): Promise<FindingJourney | null> {
    let journey = await this.dependencies.journeys.load();
    if (journey && !journey.journeyId) {
      journey = { ...journey, journeyId: `legacy-${journey.startedAt.toString(36)}` };
      await this.dependencies.journeys.save(journey);
    }
    if (journey?.status === 'active' && this.now() >= journey.expiresAt) {
      const timedOut = { ...journey, status: 'timed-out' as const };
      await this.dependencies.journeys.save(timedOut);
      return timedOut;
    }
    return journey;
  }

  async completeCurrentFind(coordinates: Coordinates): Promise<FindingJourney> {
    const journey = await this.resume();
    if (!journey || journey.status !== 'active') {
      throw new Error('There is no active finding journey.');
    }

    const currentFind = journey.finds.find(({ id }) => !journey.completedFindIds.includes(id));
    if (!currentFind) {
      throw new Error('There are no remaining finds in this journey.');
    }
    if (distanceInMeters(coordinates, currentFind) > VERIFICATION_RADIUS_METERS) {
      throw new Error('Move within 10 meters of this find to complete it.');
    }

    const award = await this.dependencies.awards.award({
      journeyId: journey.journeyId,
      landmarkLocationId: currentFind.id,
      coordinates,
    });

    const completedFindIds = [...journey.completedFindIds, currentFind.id];
    const updated: FindingJourney = {
      ...journey,
      completedFindIds,
      points: journey.points + award.points,
      status: completedFindIds.length === journey.finds.length ? 'completed' : 'active',
    };
    await this.dependencies.journeys.save(updated);
    return updated;
  }

  async clear(): Promise<void> {
    await this.dependencies.journeys.clear();
  }
}

function distanceInMeters(from: Coordinates, to: Coordinates): number {
  const earthRadiusMeters = 6_371_000;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(to.latitude - from.latitude);
  const longitudeDifference = radians(to.longitude - from.longitude);
  const startLatitude = radians(from.latitude);
  const endLatitude = radians(to.latitude);
  const haversine = Math.sin(latitudeDifference / 2) ** 2
    + Math.cos(startLatitude) * Math.cos(endLatitude) * Math.sin(longitudeDifference / 2) ** 2;
  return 2 * earthRadiusMeters * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}
