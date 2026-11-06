import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseFindingJourneyAwardRepository } from './supabaseFindingJourneyAwardRepository.ts';

function makeQuery(result: unknown, calls: unknown[]) {
  const query = {
    select: (...args: unknown[]) => { calls.push(['select', ...args]); return query; },
    eq: (...args: unknown[]) => { calls.push(['eq', ...args]); return query; },
    insert: (value: unknown) => { calls.push(['insert', value]); return query; },
    maybeSingle: async () => result,
  };
  return query;
}

describe('SupabaseFindingJourneyAwardRepository', () => {
  it('loads only the coordinates needed to verify a landmark', async () => {
    const calls: unknown[] = [];
    const client = {
      from: (table: string) => {
        calls.push(['from', table]);
        return makeQuery({
          data: { landmark_location_id: 42, latitude: '43', longitude: '-111' },
          error: null,
        }, calls);
      },
    };
    const repository = new SupabaseFindingJourneyAwardRepository(client);

    const landmark = await repository.getLandmarkCoordinates(42);

    assert.deepEqual(landmark, { id: 42, latitude: 43, longitude: -111 });
    assert.ok(calls.some((call) => JSON.stringify(call) === JSON.stringify(['eq', 'landmark_location_id', 42])));
  });

  it('returns the existing points after a duplicate award insert', async () => {
    const calls: unknown[] = [];
    let awardQueries = 0;
    const client = {
      from: (table: string) => {
        calls.push(['from', table]);
        awardQueries += 1;
        return makeQuery(
          awardQueries === 1
            ? { data: null, error: { code: '23505', message: 'duplicate journey award' } }
            : { data: { points_earned: 100 }, error: null },
          calls,
        );
      },
    };
    const repository = new SupabaseFindingJourneyAwardRepository(client);

    const result = await repository.awardOnce('profile-1', 'journey-1', 42, 100);

    assert.deepEqual(result, { awarded: false, points: 100 });
    assert.equal(awardQueries, 2);
  });
});
