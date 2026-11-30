import { calculatePoints, distanceInMeters } from './dailyChallengeRules.ts';
import { DAILY_CHALLENGE_TIME_ZONE } from './timeZone.ts';
export { DAILY_CHALLENGE_TIME_ZONE } from './timeZone.ts';
export const DEMO_VERIFICATION_RADIUS_METERS = 10;

export type DailyChallengeRow = {
  challenge_id: number;
  title: string;
  instructions: string | null;
  points_value: number;
  time_limit_seconds: number;
  available_at: string;
  due_at: string;
  landmark_location: {
    name: string;
    photo_path: string | null;
    latitude: number;
    longitude: number;
  } | null;
};

export function denverDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: DAILY_CHALLENGE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function secondsRemaining(startedAt: string, timeLimitSeconds: number, now: Date): number {
  const elapsedSeconds = Math.floor((now.getTime() - new Date(startedAt).getTime()) / 1_000);
  return Math.max(0, timeLimitSeconds - elapsedSeconds);
}

export function verifyDailyChallenge(
  challenge: DailyChallengeRow,
  startedAt: string,
  latitude: number,
  longitude: number,
  now: Date,
) {
  const elapsedSeconds = Math.floor((now.getTime() - new Date(startedAt).getTime()) / 1_000);
  const timedOut = elapsedSeconds >= challenge.time_limit_seconds || now.getTime() > new Date(challenge.due_at).getTime();
  if (timedOut || !challenge.landmark_location) {
    return { success: false, points: 0, distanceMeters: null, timedOut: true };
  }

  const distanceMeters = distanceInMeters(
    latitude,
    longitude,
    Number(challenge.landmark_location.latitude),
    Number(challenge.landmark_location.longitude),
  );
  const success = distanceMeters <= DEMO_VERIFICATION_RADIUS_METERS;
  return {
    success,
    points: success ? calculatePoints(challenge.points_value, elapsedSeconds, challenge.time_limit_seconds) : 0,
    distanceMeters,
    timedOut: false,
  };
}
