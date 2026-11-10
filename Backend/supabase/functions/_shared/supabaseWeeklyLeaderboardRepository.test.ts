import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SupabaseWeeklyLeaderboardRepository } from './supabaseWeeklyLeaderboardRepository.ts';

function fakeClient(rows: Array<Record<string, unknown>>) {
  const calls: Array<[string, ...unknown[]]> = [];
  const query = {
    select: (columns: string, options?: unknown) => { calls.push(['select', columns, options]); return query; },
    order: (column: string, options?: unknown) => { calls.push(['order', column, options]); return query; },
    limit: (count: number) => { calls.push(['limit', count]); return query; },
    gte: (column: string, value: number) => { calls.push(['gte', column, value]); return query; },
    gt: (column: string, value: number) => { calls.push(['gt', column, value]); return query; },
    eq: (column: string, value: string) => { calls.push(['eq', column, value]); return query; },
    maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
    then: (resolve: (result: { data: Array<Record<string, unknown>>; error: null; count: number }) => unknown) =>
      Promise.resolve(resolve({ data: rows, error: null, count: rows.length })),
  };
  return {
    calls,
    client: { from: (table: string) => { calls.push(['from', table]); return query; } },
  };
}

describe('SupabaseWeeklyLeaderboardRepository', () => {
  it('limits and orders the top query by weekly points', async () => {
    const fake = fakeClient([{ profile_id: 'p1', display_name: 'Ada', weekly_points: 100 }]);
    const repository = new SupabaseWeeklyLeaderboardRepository(fake.client as never);

    const result = await repository.getTopProfiles(10);

    assert.deepEqual(result, [{ profile_id: 'p1', display_name: 'Ada', weekly_points: 100 }]);
    assert.ok(fake.calls.some(([name, column]) => name === 'order' && column === 'weekly_points'));
    assert.ok(fake.calls.some(([name, limit]) => name === 'limit' && limit === 10));
  });

  it('fetches every score tied at or above the cutoff', async () => {
    const fake = fakeClient([]);
    const repository = new SupabaseWeeklyLeaderboardRepository(fake.client as never);

    await repository.getProfilesWithAtLeast(250);

    assert.ok(fake.calls.some(([name, column, score]) => name === 'gte' && column === 'weekly_points' && score === 250));
  });

  it('uses an exact head count to calculate the current user rank', async () => {
    const fake = fakeClient([]);
    const repository = new SupabaseWeeklyLeaderboardRepository(fake.client as never);

    const count = await repository.countProfilesWithMorePoints(250);

    assert.equal(count, 0);
    assert.ok(fake.calls.some(([name, _columns, options]) => name === 'select'
      && (options as { count?: string; head?: boolean }).count === 'exact'
      && (options as { head?: boolean }).head === true));
    assert.ok(fake.calls.some(([name, column, score]) => name === 'gt' && column === 'weekly_points' && score === 250));
  });
});
