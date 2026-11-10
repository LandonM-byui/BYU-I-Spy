import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getWeeklyLeaderboard } from './weeklyLeaderboard.ts';

function repository(profiles: Array<{ profile_id: string; display_name: string; weekly_points: number }>) {
  return {
    getTopProfiles: async (limit: number) => profiles
      .slice()
      .sort((a, b) => b.weekly_points - a.weekly_points || a.profile_id.localeCompare(b.profile_id))
      .slice(0, limit),
    getProfilesWithAtLeast: async (points: number) => profiles.filter((profile) => profile.weekly_points >= points),
    getProfileById: async (id: string) => profiles.find((profile) => profile.profile_id === id) ?? null,
    countProfilesWithMorePoints: async (points: number) => profiles.filter((profile) => profile.weekly_points > points).length,
  };
}

const profiles = Array.from({ length: 12 }, (_, index) => ({
  profile_id: `user-${index + 1}`,
  display_name: `User ${index + 1}`,
  weekly_points: 120 - index * 10,
}));

describe('getWeeklyLeaderboard', () => {
  it('returns the top ten profiles with shared competition ranks', async () => {
    const tiedProfiles = profiles.map((profile, index) => index < 2
      ? { ...profile, weekly_points: 120 }
      : profile);
    const result = await getWeeklyLeaderboard(repository(tiedProfiles), 'user-12');

    assert.equal(result.entries.length, 11);
    assert.equal(result.entries[0].rank, 1);
    assert.equal(result.entries[1].rank, 1);
    assert.equal(result.entries[2].rank, 3);
    assert.equal(result.entries.at(-1)?.display_name, 'User 12');
    assert.equal(result.entries.at(-1)?.rank, 12);
  });

  it('includes all users tied at the tenth place cutoff', async () => {
    const tiedCutoff = profiles.map((profile, index) => index >= 8 && index <= 10
      ? { ...profile, weekly_points: 40 }
      : profile);
    const result = await getWeeklyLeaderboard(repository(tiedCutoff), 'user-1');

    assert.equal(result.entries.length, 11);
    assert.deepEqual(result.entries.slice(-3).map((entry) => entry.rank), [9, 9, 9]);
  });

  it('includes zero-point users and the signed-in user rank when outside the top ten', async () => {
    const zeroProfiles = profiles.map((profile, index) => index >= 9
      ? { ...profile, weekly_points: 0 }
      : profile);
    const result = await getWeeklyLeaderboard(repository(zeroProfiles), 'user-12');

    assert.equal(result.entries.length, 12);
    assert.equal(result.entries.at(-1)?.weekly_points, 0);
    assert.equal(result.entries.at(-1)?.rank, 10);
  });

  it('returns an empty leaderboard when there are no profiles', async () => {
    const result = await getWeeklyLeaderboard(repository([]), 'missing');
    assert.deepEqual(result, { entries: [] });
  });
});
