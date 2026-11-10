export const WEEKLY_LEADERBOARD_SIZE = 10;

export type WeeklyLeaderboardProfile = {
  profile_id: string;
  display_name: string;
  weekly_points: number;
};

export type WeeklyLeaderboardEntry = {
  rank: number;
  display_name: string;
  weekly_points: number;
};

export interface WeeklyLeaderboardRepository {
  getTopProfiles(limit: number): Promise<WeeklyLeaderboardProfile[]>;
  getProfilesWithAtLeast(points: number): Promise<WeeklyLeaderboardProfile[]>;
  getProfileById(profileId: string): Promise<WeeklyLeaderboardProfile | null>;
  countProfilesWithMorePoints(points: number): Promise<number>;
}

export async function getWeeklyLeaderboard(
  repository: WeeklyLeaderboardRepository,
  requestingProfileId: string,
): Promise<{ entries: WeeklyLeaderboardEntry[] }> {
  const topProfiles = await repository.getTopProfiles(WEEKLY_LEADERBOARD_SIZE);
  if (topProfiles.length === 0) return { entries: [] };

  const cutoff = topProfiles[Math.min(topProfiles.length, WEEKLY_LEADERBOARD_SIZE) - 1].weekly_points;
  const profilesAtCutoff = topProfiles.length >= WEEKLY_LEADERBOARD_SIZE
    ? await repository.getProfilesWithAtLeast(cutoff)
    : topProfiles;
  const eligibleProfiles = new Map<string, WeeklyLeaderboardProfile>();
  for (const profile of [...topProfiles, ...profilesAtCutoff]) {
    eligibleProfiles.set(profile.profile_id, profile);
  }

  const requesterIsIncluded = eligibleProfiles.has(requestingProfileId);
  if (!requesterIsIncluded) {
    const requester = await repository.getProfileById(requestingProfileId);
    if (requester) eligibleProfiles.set(requester.profile_id, requester);
  }

  const sortedProfiles = [...eligibleProfiles.values()].sort(
    (a, b) => b.weekly_points - a.weekly_points || a.profile_id.localeCompare(b.profile_id),
  );

  const entries: WeeklyLeaderboardEntry[] = [];
  let previousPoints: number | null = null;
  let previousRank = 0;
  for (let index = 0; index < sortedProfiles.length; index += 1) {
    const profile = sortedProfiles[index];
    const rank = profile.weekly_points === previousPoints
      ? previousRank
      : profile.profile_id === requestingProfileId && !requesterIsIncluded
        ? await repository.countProfilesWithMorePoints(profile.weekly_points) + 1
        : index + 1;
    entries.push({
      rank,
      display_name: profile.display_name,
      weekly_points: profile.weekly_points,
    });
    previousPoints = profile.weekly_points;
    previousRank = rank;
  }

  return { entries };
}
