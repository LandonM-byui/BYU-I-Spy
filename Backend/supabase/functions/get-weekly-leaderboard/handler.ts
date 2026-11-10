import { getWeeklyLeaderboard } from '../_shared/weeklyLeaderboard.ts';
import type { WeeklyLeaderboardRepository } from '../_shared/weeklyLeaderboard.ts';

export async function handleGetWeeklyLeaderboard(
  request: Request,
  profileId: string | null,
  repository: WeeklyLeaderboardRepository,
): Promise<Response> {
  if (request.method !== 'GET') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }
  if (!profileId) {
    return Response.json({ error: 'Unable to identify the signed-in user.' }, { status: 401 });
  }

  try {
    return Response.json(await getWeeklyLeaderboard(repository, profileId));
  } catch (error) {
    console.error('Could not load the weekly leaderboard:', error);
    return Response.json({ error: 'Could not load the weekly leaderboard.' }, { status: 500 });
  }
}
