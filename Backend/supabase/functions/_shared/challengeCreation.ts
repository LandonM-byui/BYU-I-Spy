import { DAILY_CHALLENGE_TIME_ZONE } from './timeZone.ts';
export { DAILY_CHALLENGE_TIME_ZONE } from './timeZone.ts';
export const DAILY_CHALLENGE_INSTRUCTIONS = "Use the photo clue to find today's location.";
export const DAILY_CHALLENGE_POINTS = 100;
export const DAILY_CHALLENGE_TIME_LIMIT_SECONDS = 5_400;

export type ChallengeLandmark = {
  landmark_location_id: number;
  name: string;
};

export type NewDailyChallenge = {
  landmark_location_id: number;
  title: string;
  instructions: string;
  challenge_date: string;
  points_value: number;
  time_limit_seconds: number;
  available_at: string;
  due_at: string;
  active: boolean;
};

export interface DailyChallengeCreationRepository {
  hasChallengeForDate(challengeDate: string): Promise<boolean>;
  getRandomLandmark(): Promise<ChallengeLandmark | null>;
  insertChallengeIfAbsent(challenge: NewDailyChallenge): Promise<boolean>;
}

export type DailyChallengeCreationResult = {
  status: 'created' | 'no_landmarks' | 'already_exists' | 'not_scheduled_time';
  challengeDate: string;
};

export function mountainDate(now: Date): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: DAILY_CHALLENGE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

function mountainHour(now: Date): number {
  return Number(new Intl.DateTimeFormat('en-US', {
    timeZone: DAILY_CHALLENGE_TIME_ZONE,
    hour: '2-digit',
    hourCycle: 'h23',
  }).format(now));
}

function toMountainInstant(date: string, hour: number): string {
  const [year, month, day] = date.split('-').map(Number);
  const localAsUtc = Date.UTC(year, month - 1, day, hour);
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: DAILY_CHALLENGE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(localAsUtc));
  const values = Object.fromEntries(formatted.map(({ type, value }) => [type, value]));
  const displayedAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );
  return new Date(localAsUtc - (displayedAsUtc - localAsUtc)).toISOString();
}

export async function createDailyChallenge(
  repository: DailyChallengeCreationRepository,
  now: Date,
): Promise<DailyChallengeCreationResult> {
  const challengeDate = mountainDate(now);
  if (mountainHour(now) !== 7) {
    return { status: 'not_scheduled_time', challengeDate };
  }

  if (await repository.hasChallengeForDate(challengeDate)) {
    return { status: 'already_exists', challengeDate };
  }

  const landmark = await repository.getRandomLandmark();
  if (!landmark) {
    return { status: 'no_landmarks', challengeDate };
  }

  const challenge: NewDailyChallenge = {
    landmark_location_id: landmark.landmark_location_id,
    title: landmark.name,
    instructions: DAILY_CHALLENGE_INSTRUCTIONS,
    challenge_date: challengeDate,
    points_value: DAILY_CHALLENGE_POINTS,
    time_limit_seconds: DAILY_CHALLENGE_TIME_LIMIT_SECONDS,
    available_at: toMountainInstant(challengeDate, 8),
    due_at: toMountainInstant(challengeDate, 18),
    active: true,
  };

  const inserted = await repository.insertChallengeIfAbsent(challenge);
  return { status: inserted ? 'created' : 'already_exists', challengeDate };
}
