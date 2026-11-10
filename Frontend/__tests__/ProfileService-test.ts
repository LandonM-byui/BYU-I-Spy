import type { UserProfile, UserProfileRepository } from '../src/domain/UserProfile';
import { ProfileService } from '../src/services/ProfileService';

const profile: UserProfile = {
  displayName: 'Ada Lovelace',
  username: 'ada',
  weeklyPoints: 250,
  allTimePoints: 1_250,
};

describe('ProfileService', () => {
  it('loads the currently signed-in user profile', async () => {
    const repository: UserProfileRepository = {
      getCurrentProfile: jest.fn().mockResolvedValue(profile),
    };

    await expect(new ProfileService(repository).loadCurrentProfile()).resolves.toEqual(profile);
    expect(repository.getCurrentProfile).toHaveBeenCalledTimes(1);
  });

  it('propagates profile loading errors', async () => {
    const error = new Error('Profile unavailable.');
    const repository: UserProfileRepository = {
      getCurrentProfile: jest.fn().mockRejectedValue(error),
    };

    await expect(new ProfileService(repository).loadCurrentProfile()).rejects.toBe(error);
  });
});
