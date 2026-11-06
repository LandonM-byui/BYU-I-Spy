import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { handleCreateDailyChallenge } from './handler.ts';

const landmark = { landmark_location_id: 42, name: 'Clock Tower' };

function repository(landmarks = [landmark]) {
  return {
    hasChallengeForDate: async () => false,
    getRandomLandmark: async () => landmarks[0] ?? null,
    insertChallengeIfAbsent: async () => true,
  };
}

describe('handleCreateDailyChallenge', () => {
  it('returns created when a new challenge is inserted at 7 AM Mountain time', async () => {
    const response = await handleCreateDailyChallenge(
      new Request('https://example.test', { method: 'POST' }),
      repository(),
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { status: 'created', challenge_date: '2026-11-04' });
  });

  it('returns a no-landmarks result without an error response', async () => {
    const response = await handleCreateDailyChallenge(
      new Request('https://example.test', { method: 'POST' }),
      repository([]),
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'no_landmarks', challenge_date: '2026-11-04' });
  });

  it('rejects requests outside the scheduled hour', async () => {
    const response = await handleCreateDailyChallenge(
      new Request('https://example.test', { method: 'POST' }),
      repository(),
      new Date('2026-11-04T15:00:00.000Z'),
    );

    assert.equal(response.status, 409);
  });

  it('rejects methods other than POST', async () => {
    const response = await handleCreateDailyChallenge(
      new Request('https://example.test', { method: 'GET' }),
      repository(),
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(response.status, 405);
  });

  it('returns an error response when challenge creation fails', async () => {
    const failingRepository = {
      ...repository(),
      hasChallengeForDate: async () => { throw new Error('database unavailable'); },
    };
    const response = await handleCreateDailyChallenge(
      new Request('https://example.test', { method: 'POST' }),
      failingRepository,
      new Date('2026-11-04T14:00:00.000Z'),
    );

    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: "Could not create today's challenge." });
  });
});
