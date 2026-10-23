import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { DailyChallengeRow, denverDate, verifyDailyChallenge } from '../_shared/dailyChallenge.ts';

const CHALLENGE_SELECT = `
  challenge_id, title, instructions, points_value, time_limit_seconds, available_at, due_at,
  landmark_location:landmark_location_id (name, photo_path, latitude, longitude)
`;

function userIdFromClaims(userClaims: { id?: string; sub?: string } | undefined): string | null {
  return userClaims?.id ?? userClaims?.sub ?? null;
}

function validCoordinate(value: unknown, minimum: number, maximum: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= minimum && value <= maximum;
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    const profileId = userIdFromClaims(ctx.userClaims);
    if (!profileId) {
      return Response.json({ error: 'Unable to identify the signed-in user.' }, { status: 401 });
    }

    let body: { latitude?: unknown; longitude?: unknown };
    try {
      body = await req.json();
    } catch {
      return Response.json({ error: 'Send JSON with latitude and longitude.' }, { status: 400 });
    }
    if (!validCoordinate(body.latitude, -90, 90) || !validCoordinate(body.longitude, -180, 180)) {
      return Response.json({ error: 'Latitude or longitude is invalid.' }, { status: 400 });
    }

    const now = new Date();
    const { data: challengeData, error: challengeError } = await ctx.supabaseAdmin
      .from('challenge')
      .select(CHALLENGE_SELECT)
      .eq('challenge_date', denverDate(now))
      .eq('active', true)
      .maybeSingle();
    if (challengeError) {
      console.error('Could not load today\'s challenge:', challengeError);
      return Response.json({ error: 'Could not load today\'s challenge.' }, { status: 500 });
    }
    if (!challengeData) {
      return Response.json({ points: 0, success: false, reason: 'no_active_challenge' }, { status: 404 });
    }
    const challenge = challengeData as unknown as DailyChallengeRow;

    const { data: attempt, error: attemptError } = await ctx.supabaseAdmin
      .from('challenge_completion')
      .select('challenge_completion_id, started_at, verification_status, points_earned')
      .eq('profile_id', profileId)
      .eq('challenge_id', challenge.challenge_id)
      .maybeSingle();
    if (attemptError) {
      console.error('Could not load challenge attempt:', attemptError);
      return Response.json({ error: 'Could not load your challenge attempt.' }, { status: 500 });
    }
    if (!attempt) {
      return Response.json({ points: 0, success: false, reason: 'challenge_not_started' }, { status: 409 });
    }
    if (attempt.verification_status !== 'in_progress') {
      return Response.json({
        points: attempt.points_earned,
        success: attempt.verification_status === 'approved',
        reason: 'challenge_already_finished',
      });
    }

    const result = verifyDailyChallenge(challenge, attempt.started_at, body.latitude, body.longitude, now);
    if (result.timedOut) {
      const { error } = await ctx.supabaseAdmin
        .from('challenge_completion')
        .update({ completed_at: now.toISOString(), verification_status: 'failed', points_earned: 0 })
        .eq('challenge_completion_id', attempt.challenge_completion_id);
      if (error) {
        console.error('Could not mark expired challenge as failed:', error);
        return Response.json({ error: 'Could not finish the expired challenge.' }, { status: 500 });
      }
      return Response.json({ points: 0, success: false, reason: 'time_expired' });
    }

    if (!result.success) {
      return Response.json({
        points: 0,
        success: false,
        distance_meters: Math.round(result.distanceMeters ?? 0),
        reason: 'too_far_away',
      });
    }

    const { error: updateError } = await ctx.supabaseAdmin
      .from('challenge_completion')
      .update({
        completed_at: now.toISOString(),
        verification_status: 'approved',
        points_earned: result.points,
      })
      .eq('challenge_completion_id', attempt.challenge_completion_id);
    if (updateError) {
      console.error('Could not approve challenge completion:', updateError);
      return Response.json({ error: 'Could not save your completed challenge.' }, { status: 500 });
    }

    return Response.json({
      points: result.points,
      success: true,
      distance_meters: Math.round(result.distanceMeters ?? 0),
    });
  }),
};
