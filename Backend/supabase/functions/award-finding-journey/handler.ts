import {
  awardFindingJourneyFind,
  JourneyFindTooFarError,
  JourneyLandmarkNotFoundError,
} from '../_shared/findingJourneyAward.ts';
import type {
  FindingJourneyAwardInput,
  FindingJourneyAwardRepository,
} from '../_shared/findingJourneyAward.ts';

function isValidRequestBody(body: unknown): body is {
  journey_id: string;
  landmark_location_id: number;
  latitude: number;
  longitude: number;
} {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) return false;
  const value = body as Record<string, unknown>;
  return typeof value.journey_id === 'string'
    && value.journey_id.length > 0
    && value.journey_id.length <= 128
    && typeof value.landmark_location_id === 'number'
    && Number.isSafeInteger(value.landmark_location_id)
    && value.landmark_location_id > 0
    && typeof value.latitude === 'number'
    && Number.isFinite(value.latitude)
    && value.latitude >= -90
    && value.latitude <= 90
    && typeof value.longitude === 'number'
    && Number.isFinite(value.longitude)
    && value.longitude >= -180
    && value.longitude <= 180;
}

export async function handleAwardFindingJourney(
  request: Request,
  profileId: string | null,
  repository: FindingJourneyAwardRepository,
): Promise<Response> {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed.' }, { status: 405 });
  }
  if (!profileId) {
    return Response.json({ error: 'Unable to identify the signed-in user.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Send valid journey and location data.' }, { status: 400 });
  }
  if (!isValidRequestBody(body)) {
    return Response.json({ error: 'Journey or location data is invalid.' }, { status: 400 });
  }

  const input: FindingJourneyAwardInput = {
    journeyId: body.journey_id,
    landmarkLocationId: body.landmark_location_id,
    latitude: body.latitude,
    longitude: body.longitude,
  };

  try {
    const result = await awardFindingJourneyFind(repository, profileId, input);
    return Response.json(result);
  } catch (error) {
    if (error instanceof JourneyLandmarkNotFoundError) {
      return Response.json({ error: error.message }, { status: 404 });
    }
    if (error instanceof JourneyFindTooFarError) {
      return Response.json({ error: error.message }, { status: 422 });
    }
    console.error('Could not award Finding Journey points:', error);
    return Response.json({ error: 'Could not award Finding Journey points.' }, { status: 500 });
  }
}
