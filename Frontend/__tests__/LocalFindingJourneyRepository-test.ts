import { LocalFindingJourneyRepository, StringStorage } from '../src/data/LocalFindingJourneyRepository';
import type { FindingJourney } from '../src/domain/FindingJourney';

const journey = (journeyId: string): FindingJourney => ({
  journeyId,
  finds: [],
  startedAt: 1_000,
  expiresAt: 2_000,
  completedFindIds: [],
  points: 0,
  status: 'active',
});

describe('LocalFindingJourneyRepository', () => {
  it('keeps journeys isolated by authenticated user ID and ignores the legacy shared record', async () => {
    const values = new Map<string, string>([
      ['byu-i-spy.finding-journey', JSON.stringify(journey('legacy-unknown-owner'))],
    ]);
    const storage: StringStorage = {
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => { values.set(key, value); },
      removeItem: (key) => { values.delete(key); },
    };
    const accountA = new LocalFindingJourneyRepository('account-a', storage);
    const accountB = new LocalFindingJourneyRepository('account-b', storage);

    expect(await accountA.load()).toBeNull();
    await accountA.save(journey('journey-a'));
    expect(await accountB.load()).toBeNull();

    await accountB.save(journey('journey-b'));

    expect(await accountA.load()).toMatchObject({ journeyId: 'journey-a' });
    expect(await accountB.load()).toMatchObject({ journeyId: 'journey-b' });
    expect(values.get('byu-i-spy.finding-journey')).toContain('legacy-unknown-owner');
  });
});
