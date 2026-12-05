import { fireEvent, render } from '@testing-library/react-native';
import ProfileScreen from '../src/screens/ProfileScreen';
import type { UserProfile, UserProfileRepository } from '../src/domain/UserProfile';
import { ProfileService } from '../src/services/ProfileService';

const profile: UserProfile = {
  displayName: 'Ada Lovelace',
  username: 'ada',
  weeklyPoints: 250,
  allTimePoints: 1_250,
};

function profileService(loadCurrentProfile = jest.fn().mockResolvedValue(profile)) {
  const repository: UserProfileRepository = { getCurrentProfile: loadCurrentProfile };
  return new ProfileService(repository);
}

describe('ProfileScreen', () => {
  it('shows the signed-in profile and point totals without the deferred Total Found field', async () => {
    const service = profileService();
    const { getByText, queryByText, getByRole } = await render(<ProfileScreen profileReader={service} />);

    expect(await getByText('Ada Lovelace')).toBeTruthy();
    expect(getByText('Your profile')).toBeTruthy();
    expect(getByText('Account')).toBeTruthy();
    expect(getByText('ada')).toBeTruthy();
    expect(getByText('Current Points: 250')).toBeTruthy();
    expect(getByText('Overall Score: 1250')).toBeTruthy();
    expect(queryByText(/Total Found/)).toBeNull();
    expect(getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(getByRole('button', { name: 'Profile' })).toBeTruthy();
  });

  it('shows a loading state while the profile is being fetched', async () => {
    const service = profileService(jest.fn(() => new Promise<never>(() => {})));
    const { getByText } = await render(<ProfileScreen profileReader={service} />);

    expect(getByText('Loading profile...')).toBeTruthy();
  });

  it('shows an error and retries the profile load when requested', async () => {
    const load = jest.fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(profile);
    const { findByText, getByRole } = await render(<ProfileScreen profileReader={profileService(load)} />);

    expect(await findByText('Could not load your profile.')).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Retry' }));
    expect(await findByText('Ada Lovelace')).toBeTruthy();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('sends Home and Profile selections to their navigation actions', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateProfile = jest.fn();
    const { getByRole } = await render(
      <ProfileScreen
        profileReader={profileService()}
        onNavigateHome={onNavigateHome}
        onNavigateProfile={onNavigateProfile}
      />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
  });

  it('sends the logout selection to its supplied action', async () => {
    const onSignOut = jest.fn();
    const { getByRole } = await render(<ProfileScreen profileReader={profileService()} onSignOut={onSignOut} />);

    await fireEvent.press(getByRole('button', { name: 'Log Out' }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});
