import { createDailyChallenge } from '../_shared/challengeCreation.ts';
import type { DailyChallengeCreationRepository } from '../_shared/challengeCreation.ts';

export async function handleCreateDailyChallenge(
  request: Request,
  repository: DailyChallengeCreationRepository,
  now: Date,
): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }

  try {
    const result = await createDailyChallenge(repository, now);
    const status = result.status === 'created' ? 201 : result.status === 'not_scheduled_time' ? 409 : 200;
    return Response.json({ status: result.status, challenge_date: result.challengeDate }, { status });
  } catch (error) {
    console.error('Could not create daily challenge:', error);
    return Response.json({ error: "Could not create today's challenge." }, { status: 500 });
  }
}
