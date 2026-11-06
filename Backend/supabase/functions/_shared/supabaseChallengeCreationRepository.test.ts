import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseChallengeCreationRepository } from './supabaseChallengeCreationRepository.ts';

function queryResult(data: unknown = null, extra: Record<string, unknown> = {}) {
  return { data, error: null, ...extra };
}

function makeQuery(result: ReturnType<typeof queryResult>, calls: unknown[]) {
  const query = {
    select: (...args: unknown[]) => { calls.push(['select', ...args]); return query; },
    eq: (...args: unknown[]) => { calls.push(['eq', ...args]); return query; },
    order: (...args: unknown[]) => { calls.push(['order', ...args]); return query; },
    range: (...args: unknown[]) => { calls.push(['range', ...args]); return query; },
    maybeSingle: async () => result,
    insert: (value: unknown) => { calls.push(['insert', value]); return query; },
    then: (resolve: (value: unknown) => unknown, reject: (error: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return query;
}

describe('SupabaseChallengeCreationRepository', () => {
  it('selects one random landmark using a count and a single-row range', async () => {
    const calls: unknown[] = [];
    let landmarkQueryCount = 0;
    const client = {
      from: (table: string) => {
        calls.push(['from', table]);
        landmarkQueryCount += table === 'landmark_location' ? 1 : 0;
        return makeQuery(
          landmarkQueryCount === 1
            ? queryResult(null, { count: 3 })
            : queryResult({ landmark_location_id: 42, name: 'Clock Tower' }),
          calls,
        );
      },
    };
    const repository = new SupabaseChallengeCreationRepository(client, () => 0.5);

    const landmark = await repository.getRandomLandmark();

    assert.deepEqual(landmark, { landmark_location_id: 42, name: 'Clock Tower' });
    assert.ok(calls.some((call) => JSON.stringify(call) === JSON.stringify(['range', 1, 1])));
  });

  it('treats a unique date conflict as a challenge created by another invocation', async () => {
    const calls: unknown[] = [];
    const client = {
      from: () => makeQuery({ data: null, error: { code: '23505', message: 'duplicate date' } }, calls),
    };
    const repository = new SupabaseChallengeCreationRepository(client, () => 0);

    const inserted = await repository.insertChallengeIfAbsent({
      landmark_location_id: 42,
      title: 'Clock Tower',
      instructions: "Use the photo clue to find today's location.",
      challenge_date: '2026-11-04',
      points_value: 100,
      time_limit_seconds: 5_400,
      available_at: '2026-11-04T15:00:00.000Z',
      due_at: '2026-11-05T01:00:00.000Z',
      active: true,
    });

    assert.equal(inserted, false);
  });
});
