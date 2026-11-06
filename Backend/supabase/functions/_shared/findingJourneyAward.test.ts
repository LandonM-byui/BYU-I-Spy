import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { awardFindingJourneyFind } from './findingJourneyAward.ts';

const location = { id: 42, latitude: 43, longitude: -111 };

function fakeRepository(locations = [location]) {
  const awards = new Map<string, number>();
  return {
    repository: {
      getLandmarkCoordinates: async (landmarkId: number) =>
        locations.find(({ id }) => id === landmarkId) ?? null,
      awardOnce: async (profileId: string, journeyId: string, landmarkId: number, points: number) => {
        const key = `${profileId}:${journeyId}:${landmarkId}`;
        const previousPoints = awards.get(key);
        if (previousPoints !== undefined) return { awarded: false, points: previousPoints };
        awards.set(key, points);
        return { awarded: true, points };
      },
    },
    awards,
  };
}

describe('awardFindingJourneyFind', () => {
  it('awards 100 all-time points for a verified location', async () => {
    const fake = fakeRepository();
    const result = await awardFindingJourneyFind(fake.repository, 'profile-1', {
      journeyId: 'journey-1',
      landmarkLocationId: 42,
      latitude: 43,
      longitude: -111,
    });

    assert.deepEqual(result, { awarded: true, points: 100 });
  });

  it('returns the prior award without awarding the same journey find twice', async () => {
    const fake = fakeRepository();
    const input = {
      journeyId: 'journey-1',
      landmarkLocationId: 42,
      latitude: 43,
      longitude: -111,
    };

    await awardFindingJourneyFind(fake.repository, 'profile-1', input);
    const retry = await awardFindingJourneyFind(fake.repository, 'profile-1', input);

    assert.deepEqual(retry, { awarded: false, points: 100 });
    assert.equal(fake.awards.size, 1);
  });

  it('rejects a location outside the ten meter radius', async () => {
    const fake = fakeRepository();

    await assert.rejects(
      awardFindingJourneyFind(fake.repository, 'profile-1', {
        journeyId: 'journey-1',
        landmarkLocationId: 42,
        latitude: 43.001,
        longitude: -111,
      }),
      /within 10 meters/,
    );
    assert.equal(fake.awards.size, 0);
  });

  it('rejects a landmark that is not in the database', async () => {
    const fake = fakeRepository([]);

    await assert.rejects(
      awardFindingJourneyFind(fake.repository, 'profile-1', {
        journeyId: 'journey-1',
        landmarkLocationId: 42,
        latitude: 43,
        longitude: -111,
      }),
      /landmark was not found/,
    );
    assert.equal(fake.awards.size, 0);
  });
});
