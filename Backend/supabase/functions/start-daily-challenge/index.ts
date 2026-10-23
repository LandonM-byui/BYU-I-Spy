import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { DailyChallengeRow, denverDate, secondsRemaining } from '../_shared/dailyChallenge.ts';

const CHALLENGE_SELECT = `
  challenge_id, title, instructions, points_value, time_limit_seconds, available_at, due_at,
  landmark_location:landmark_location_id (name, photo_path, latitude, longitude)
`;

function userIdFromClaims(userClaims: { id?: string; sub?: string } | undefined): string | null {
  return userClaims?.id ?? userClaims?.sub ?? null;
}

export default {
  fetch: withSupabase({ auth: 'user' }, async (_req, ctx) => {
    const profileId = userIdFromClaims(ctx.userClaims);
    if (!profileId) {
      return Response.json({ error: 'Unable to identify the signed-in user.' }, { status: 401 });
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
      return Response.json({ error: 'There is no active daily challenge today.' }, { status: 404 });
    }

    const challenge = challengeData as unknown as DailyChallengeRow;
    if (now < new Date(challenge.available_at) || now > new Date(challenge.due_at)) {
      return Response.json({ error: 'Today\'s challenge is not available right now.' }, { status: 409 });
    }

    const { data: profile, error: profileError } = await ctx.supabaseAdmin
      .from('profile')
      .select('profile_id')
      .eq('profile_id', profileId)
      .maybeSingle();
    if (profileError) {
      console.error('Could not load profile:', profileError);
      return Response.json({ error: 'Could not load your profile.' }, { status: 500 });
    }
    if (!profile) {
      return Response.json({ error: 'Create a profile after sign-up before starting a challenge.' }, { status: 409 });
    }

    const { data: existingAttempt, error: attemptError } = await ctx.supabaseAdmin
      .from('challenge_completion')
      .select('started_at, completed_at, verification_status, points_earned')
      .eq('profile_id', profileId)
      .eq('challenge_id', challenge.challenge_id)
      .maybeSingle();
    if (attemptError) {
      console.error('Could not load challenge attempt:', attemptError);
      return Response.json({ error: 'Could not load your challenge attempt.' }, { status: 500 });
    }

    let attempt = existingAttempt;
    if (!attempt) {
      const { data, error } = await ctx.supabaseAdmin
        .from('challenge_completion')
        .insert({ profile_id: profileId, challenge_id: challenge.challenge_id })
        .select('started_at, completed_at, verification_status, points_earned')
        .single();
      if (error) {
        console.error('Could not start challenge:', error);
        return Response.json({ error: 'Could not start the challenge.' }, { status: 500 });
      }
      attempt = data;
    }

    let photoUrl: string | null = null;
    if (challenge.landmark_location?.photo_path) {
      const { data, error } = await ctx.supabaseAdmin.storage
        .from('landmark-photos')
        .createSignedUrl(challenge.landmark_location.photo_path, 7_200);
      if (error) {
        console.error('Could not create landmark photo URL:', error);
      } else {
        photoUrl = data.signedUrl;
      }
    }

    return Response.json({
      challenge: {
        challenge_id: challenge.challenge_id,
        title: challenge.title,
        instructions: challenge.instructions,
        photo_url: photoUrl,
      },
      attempt: {
        started_at: attempt.started_at,
        completed_at: attempt.completed_at,
        verification_status: attempt.verification_status,
        points_earned: attempt.points_earned,
        seconds_remaining: secondsRemaining(attempt.started_at, challenge.time_limit_seconds, now),
      },
    });
  }),
};
