import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { SupabaseWeeklyLeaderboardRepository } from '../_shared/supabaseWeeklyLeaderboardRepository.ts';
import type { SupabaseWeeklyLeaderboardClient } from '../_shared/supabaseWeeklyLeaderboardRepository.ts';
import { handleGetWeeklyLeaderboard } from './handler.ts';

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, context) => {
    const profileId = context.userClaims?.id ?? context.userClaims?.sub ?? null;
    const repository = new SupabaseWeeklyLeaderboardRepository(
      context.supabaseAdmin as unknown as SupabaseWeeklyLeaderboardClient,
    );
    return handleGetWeeklyLeaderboard(request, profileId, repository);
  }),
};
