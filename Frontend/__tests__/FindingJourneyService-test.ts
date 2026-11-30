import { FindingJourneyService } from '../src/services/FindingJourneyService';
import { FindingJourney, FindingJourneyRepository } from '../src/domain/FindingJourney';
import { FindingJourneyLandmark } from '../src/domain/FindingJourney';

describe('FindingJourneyService', () => {
  const landmarks: FindingJourneyLandmark[] = [
    { id: 1, name: 'Library', photoUrl: 'library.jpg', latitude: 43, longitude: -111 },
    { id: 2, name: 'Garden', photoUrl: 'garden.jpg', latitude: 43.00001, longitude: -111 },
  ];

  const newAwarder = () => ({ award: jest.fn().mockResolvedValue({ awarded: true, points: 100 }) });

  class MemoryJourneyRepository implements FindingJourneyRepository {
    journey: FindingJourney | null = null;
    async load() { return this.journey; }
    async save(journey: FindingJourney) { this.journey = journey; }
    async clear() { this.journey = null; }
  }

  it('starts a journey with a timeout of thirty minutes per find', async () => {
    const repository = new MemoryJourneyRepository();
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: repository,
      awards: newAwarder(),
      now: () => 1_000,
      random: () => 0.999,
    });

    const journey = await service.start(2);

    expect(journey).toMatchObject({
      journeyId: expect.any(String),
      startedAt: 1_000,
      expiresAt: 3_601_000,
      points: 0,
      completedFindIds: [],
      status: 'active',
    });
    expect(journey.finds).toHaveLength(2);
    expect(repository.journey).toEqual(journey);
  });

  it('adds an id to a saved pre-award journey before it can be resumed', async () => {
    const repository = new MemoryJourneyRepository();
    repository.journey = {
      finds: landmarks,
      startedAt: 1_000,
      expiresAt: 3_601_000,
      completedFindIds: [],
      points: 0,
      status: 'active',
    } as unknown as FindingJourney;
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: repository,
      awards: { award: jest.fn().mockResolvedValue({ awarded: true, points: 100 }) },
      now: () => 1_000,
      random: () => 0.5,
    });

    const resumed = await service.resume();

    expect(resumed?.journeyId).toEqual(expect.any(String));
    expect(repository.journey?.journeyId).toBe(resumed?.journeyId);
  });

  it('awards 100 points and unlocks the next find after a nearby check', async () => {
    const repository = new MemoryJourneyRepository();
    const awardPoints = jest.fn().mockResolvedValue({ awarded: true, points: 100 });
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: repository,
      awards: { award: awardPoints },
      now: () => 1_000,
      random: () => 0.999,
    });
    await service.start(2);

    const updated = await service.completeCurrentFind({ latitude: 43, longitude: -111 });

    expect(updated.points).toBe(100);
    expect(updated.completedFindIds).toEqual([1]);
    expect(updated.status).toBe('active');
    expect(awardPoints).toHaveBeenCalledWith({
      journeyId: expect.any(String),
      landmarkLocationId: 1,
      coordinates: { latitude: 43, longitude: -111 },
    });
  });

  it('keeps the find incomplete when the points award fails', async () => {
    const repository = new MemoryJourneyRepository();
    const awardPoints = jest.fn().mockRejectedValue(new Error('Award request failed.'));
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: repository,
      awards: { award: awardPoints },
      now: () => 1_000,
      random: () => 0.999,
    });
    await service.start(2);

    await expect(service.completeCurrentFind({ latitude: 43, longitude: -111 })).rejects.toThrow('Award request failed.');

    expect(repository.journey?.completedFindIds).toEqual([]);
    expect(repository.journey?.points).toBe(0);
  });

  it('does not complete a find when the location is more than ten meters away', async () => {
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: new MemoryJourneyRepository(),
      awards: newAwarder(),
      now: () => 1_000,
      random: () => 0.999,
    });
    await service.start(2);

    await expect(service.completeCurrentFind({ latitude: 43.001, longitude: -111 })).rejects.toThrow(
      'Move within 10 meters of this find to complete it.',
    );
  });

  it('accepts the same landmark coordinate used by the backend distance rule', async () => {
    const repository = new MemoryJourneyRepository();
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks.slice(0, 1)) },
      journeys: repository,
      awards: newAwarder(),
      now: () => 1_000,
      random: () => 0.999,
    });

    await service.start(1);

    await expect(service.completeCurrentFind({ latitude: 43, longitude: -111 })).resolves.toMatchObject({
      status: 'completed',
      points: 100,
    });
  });

  it('marks an expired journey timed out and retains points already earned', async () => {
    const repository = new MemoryJourneyRepository();
    let now = 1_000;
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks) },
      journeys: repository,
      awards: newAwarder(),
      now: () => now,
      random: () => 0.999,
    });
    await service.start(2);
    await service.completeCurrentFind({ latitude: 43, longitude: -111 });
    now = 3_601_000;

    await expect(service.resume()).resolves.toMatchObject({ status: 'timed-out', points: 100 });
  });

  it('completes the journey after the final find', async () => {
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue(landmarks.slice(0, 1)) },
      journeys: new MemoryJourneyRepository(),
      awards: newAwarder(),
      now: () => 1_000,
    });
    await service.start(1);

    const updated = await service.completeCurrentFind({ latitude: 43, longitude: -111 });

    expect(updated.status).toBe('completed');
    expect(updated.points).toBe(100);
  });

  it('chooses a distinct random subset of the available landmarks', async () => {
    const service = new FindingJourneyService({
      landmarks: { loadAll: jest.fn().mockResolvedValue([...landmarks, { ...landmarks[0], id: 3, name: 'Museum' }]) },
      journeys: new MemoryJourneyRepository(),
      awards: newAwarder(),
      now: () => 1_000,
      random: () => 0.999,
    });

    const journey = await service.start(2);

    expect(journey.finds.map(({ id }) => id)).toEqual([1, 2]);
    expect(new Set(journey.finds.map(({ id }) => id)).size).toBe(2);
  });
});
