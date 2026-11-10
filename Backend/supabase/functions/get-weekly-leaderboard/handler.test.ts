import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { handleGetWeeklyLeaderboard } from './handler.ts';

function request(method = 'GET') {
  return new Request('https://example.test', { method });
}

function repository() {
  return {
    getTopProfiles: async () => [{ profile_id: 'profile-1', display_name: 'Ada', weekly_points: 500 }],
    getProfilesWithAtLeast: async () => [],
    getProfileById: async () => null,
    countProfilesWithMorePoints: async () => 0,
  };
}

describe('handleGetWeeklyLeaderboard', () => {
  it('returns the signed-in user leaderboard as JSON entries', async () => {
    const response = await handleGetWeeklyLeaderboard(request(), 'profile-1', repository());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      entries: [{ rank: 1, display_name: 'Ada', weekly_points: 500 }],
    });
  });

  it('requires authentication', async () => {
    const response = await handleGetWeeklyLeaderboard(request(), null, repository());
    assert.equal(response.status, 401);
  });

  it('only allows GET requests', async () => {
    const response = await handleGetWeeklyLeaderboard(request('POST'), 'profile-1', repository());
    assert.equal(response.status, 405);
  });

  it('returns a service error when leaderboard loading fails', async () => {
    const failingRepository = {
      ...repository(),
      getTopProfiles: async () => { throw new Error('database unavailable'); },
    };
    const response = await handleGetWeeklyLeaderboard(request(), 'profile-1', failingRepository);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), { error: 'Could not load the weekly leaderboard.' });
  });
});
