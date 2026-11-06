import { FindingJourney } from '../src/domain/FindingJourney';
import { LocalFindingJourneyRepository } from '../src/data/LocalFindingJourneyRepository';

describe('LocalFindingJourneyRepository', () => {
  const journey: FindingJourney = {
    journeyId: 'journey-1',
    finds: [{ id: 1, name: 'Library', photoUrl: 'photo.jpg', latitude: 43, longitude: -111 }],
    startedAt: 1_000,
    expiresAt: 1_801_000,
    completedFindIds: [],
    points: 0,
    status: 'active',
  };

  it('persists and reloads a journey', async () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    };
    const repository = new LocalFindingJourneyRepository(storage);

    await repository.save(journey);

    await expect(repository.load()).resolves.toEqual(journey);
  });

  it('clears a finished journey', async () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    };
    const repository = new LocalFindingJourneyRepository(storage);
    await repository.save(journey);

    await repository.clear();

    await expect(repository.load()).resolves.toBeNull();
  });
});
