import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { SupabaseChallengeCreationRepository } from '../_shared/supabaseChallengeCreationRepository.ts';
import type { SupabaseChallengeClient } from '../_shared/supabaseChallengeCreationRepository.ts';
import { handleCreateDailyChallenge } from './handler.ts';

export default {
  // The handler performs one idempotent daily write and rejects calls outside
  // the 7 AM America/Denver hour, so the cron job needs no user JWT.
  fetch: withSupabase({ auth: 'none' }, async (request, context) => {
    const repository = new SupabaseChallengeCreationRepository(
      context.supabaseAdmin as unknown as SupabaseChallengeClient,
    );
    return handleCreateDailyChallenge(request, repository, new Date());
  }),
};
