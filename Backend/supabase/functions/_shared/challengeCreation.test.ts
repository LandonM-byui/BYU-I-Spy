import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createDailyChallenge } from './challengeCreation.ts';

const LANDMARK = { landmark_location_id: 42, name: 'Clock Tower' };

function fakeRepository(landmarks = [LANDMARK], existingDates: string[] = []) {
  const inserted: unknown[] = [];
  return {
    inserted,
    repository: {
      hasChallengeForDate: async (date: string) => existingDates.includes(date),
      getRandomLandmark: async () => landmarks[0] ?? null,
      insertChallengeIfAbsent: async (record: unknown) => {
        inserted.push(record);
        return true;
      },
    },
  };
}

describe('createDailyChallenge', () => {
  it('creates the daily challenge using the selected landmark and required settings', async () => {
    const fake = fakeRepository();
    const result = await createDailyChallenge(
      fake.repository,
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(result.status, 'created');
    assert.deepEqual(fake.inserted[0], {
      landmark_location_id: 42,
      title: 'Clock Tower',
      instructions: "Use the photo clue to find today's location.",
      challenge_date: '2026-11-04',
      points_value: 100,
      time_limit_seconds: 5400,
      available_at: '2026-11-04T15:00:00.000Z',
      due_at: '2026-11-05T01:00:00.000Z',
      active: true,
    });
  });

  it('does not create a challenge when the landmark table is empty', async () => {
    const fake = fakeRepository([]);
    const result = await createDailyChallenge(
      fake.repository,
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(result.status, 'no_landmarks');
    assert.equal(fake.inserted.length, 0);
  });

  it('does not create a challenge outside the 7 AM Mountain schedule window', async () => {
    const fake = fakeRepository();
    const result = await createDailyChallenge(
      fake.repository,
      new Date('2026-11-04T15:00:00.000Z'),
    );

    assert.equal(result.status, 'not_scheduled_time');
    assert.equal(fake.inserted.length, 0);
  });

  it('keeps the existing challenge when called again on the same date', async () => {
    const fake = fakeRepository([LANDMARK], ['2026-11-04']);
    const result = await createDailyChallenge(
      fake.repository,
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(result.status, 'already_exists');
    assert.equal(fake.inserted.length, 0);
  });

  it('keeps the existing challenge if another invocation wins the insert race', async () => {
    const fake = fakeRepository();
    fake.repository.insertChallengeIfAbsent = async (record: unknown) => {
      fake.inserted.push(record);
      return false;
    };
    const result = await createDailyChallenge(
      fake.repository,
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(result.status, 'already_exists');
  });

  it('uses daylight saving time when converting the daily availability window', async () => {
    const fake = fakeRepository();
    await createDailyChallenge(fake.repository, new Date('2026-07-04T13:00:00.000Z'));

    assert.deepEqual(fake.inserted[0], {
      landmark_location_id: 42,
      title: 'Clock Tower',
      instructions: "Use the photo clue to find today's location.",
      challenge_date: '2026-07-04',
      points_value: 100,
      time_limit_seconds: 5400,
      available_at: '2026-07-04T14:00:00.000Z',
      due_at: '2026-07-05T00:00:00.000Z',
      active: true,
    });
  });
});
