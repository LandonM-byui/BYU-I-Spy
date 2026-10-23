export type DailyChallenge = {
  challenge: {
    challenge_id: string;
    title: string;
    instructions: string;
    photo_url: string;
  };
  attempt: {
    started_at: string;
    completed_at: string | null;
    verification_status: string;
    points_earned: number;
    seconds_remaining: number;
  };
};

export type DailyChallengeCheck = {
  points: number;
  success: boolean;
  distance_meters: number;
};
