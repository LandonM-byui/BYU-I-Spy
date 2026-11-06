import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { handleAwardFindingJourney } from './handler.ts';

function repository(result = { awarded: true, points: 100 }) {
  return {
    getLandmarkCoordinates: async () => ({ id: 42, latitude: 43, longitude: -111 }),
    awardOnce: async () => result,
  };
}

function awardRequest(body: unknown) {
  return new Request('https://example.test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('handleAwardFindingJourney', () => {
  it('awards the authenticated profile for a valid find', async () => {
    const response = await handleAwardFindingJourney(
      awardRequest({ journey_id: 'journey-1', landmark_location_id: 42, latitude: 43, longitude: -111 }),
      'profile-1',
      repository(),
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { awarded: true, points: 100 });
  });

  it('returns the existing award after an idempotent retry', async () => {
    const response = await handleAwardFindingJourney(
      awardRequest({ journey_id: 'journey-1', landmark_location_id: 42, latitude: 43, longitude: -111 }),
      'profile-1',
      repository({ awarded: false, points: 100 }),
    );

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { awarded: false, points: 100 });
  });

  it('requires a signed-in profile', async () => {
    const response = await handleAwardFindingJourney(
      awardRequest({ journey_id: 'journey-1', landmark_location_id: 42, latitude: 43, longitude: -111 }),
      null,
      repository(),
    );

    assert.equal(response.status, 401);
  });

  it('rejects malformed request data without calling the repository', async () => {
    let called = false;
    const noCallsRepository = {
      getLandmarkCoordinates: async () => { called = true; return null; },
      awardOnce: async () => { called = true; return { awarded: true, points: 100 }; },
    };
    const response = await handleAwardFindingJourney(
      awardRequest({ journey_id: '', landmark_location_id: 0, latitude: 91, longitude: 0 }),
      'profile-1',
      noCallsRepository,
    );

    assert.equal(response.status, 400);
    assert.equal(called, false);
  });
});
