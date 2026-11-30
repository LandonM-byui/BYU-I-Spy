import 'jsr:@supabase/functions-js@2/edge-runtime.d.ts';
import { withSupabase } from 'npm:@supabase/server@^1';
import { SupabaseFindingJourneyAwardRepository } from '../_shared/supabaseFindingJourneyAwardRepository.ts';
import type { SupabaseFindingJourneyAwardClient } from '../_shared/supabaseFindingJourneyAwardRepository.ts';
import { handleAwardFindingJourney } from './handler.ts';
import { userIdFromClaims } from '../_shared/auth.ts';

export default {
  fetch: withSupabase({ auth: 'user' }, async (request, context) => {
    const profileId = userIdFromClaims(context.userClaims);
    const repository = new SupabaseFindingJourneyAwardRepository(
      context.supabaseAdmin as unknown as SupabaseFindingJourneyAwardClient,
    );
    return handleAwardFindingJourney(request, profileId, repository);
  }),
};
