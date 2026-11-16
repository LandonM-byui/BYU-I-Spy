import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { buildLandmarkResponse, LandmarkResponseRow } from '../_shared/landmarkResponse.ts';

const LANDMARK_SELECT = 'landmark_location_id, name, description, photo_path';

type LandmarkLocationRow = LandmarkResponseRow & { landmark_location_id: number };

function userIdFromClaims(userClaims: { id?: string; sub?: string } | undefined): string | null {
  return userClaims?.id ?? userClaims?.sub ?? null;
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (_req, ctx) => {
    const profileId = userIdFromClaims(ctx.userClaims);
    if (!profileId) return Response.json({ error: 'Unable to identify the signed-in user.' }, { status: 401 });

    try {
      const [{ data: completions, error: completionError }, { data: journeyAwards, error: awardError }] = await Promise.all([
        ctx.supabaseAdmin.from('challenge_completion').select('challenge_id').eq('profile_id', profileId).eq('verification_status', 'approved'),
        ctx.supabaseAdmin.from('finding_journey_award').select('landmark_location_id').eq('profile_id', profileId),
      ]);
      if (completionError) throw completionError;
      if (awardError) throw awardError;

      const challengeIds = (completions ?? []).map((row) => row.challenge_id);
      const challengeLandmarks = challengeIds.length > 0
        ? await ctx.supabaseAdmin.from('challenge').select('landmark_location_id').in('challenge_id', challengeIds)
        : { data: [], error: null };
      if (challengeLandmarks.error) throw challengeLandmarks.error;

      const locationIds = [...new Set([
        ...(challengeLandmarks.data ?? []).map((row) => Number(row.landmark_location_id)),
        ...(journeyAwards ?? []).map((row) => Number(row.landmark_location_id)),
      ])];
      if (locationIds.length === 0) return Response.json({ landmarks: [] });

      const { data: landmarkRows, error: landmarkError } = await ctx.supabaseAdmin
        .from('landmark_location').select(LANDMARK_SELECT).in('landmark_location_id', locationIds)
        .order('landmark_location_id', { ascending: true });
      if (landmarkError) throw landmarkError;
      const rows = (landmarkRows ?? []) as unknown as LandmarkLocationRow[];
      const landmarkDetails = await buildLandmarkResponse(rows, ctx.supabaseAdmin.storage.from('landmark-photos'));
      return Response.json({ landmarks: rows.map((row, index) => ({ id: row.landmark_location_id, ...landmarkDetails[index] })) });
    } catch (error) {
      console.error('Could not load found landmarks:', error);
      return Response.json({ error: 'Could not load your found landmarks.' }, { status: 500 });
    }
  }),
};
