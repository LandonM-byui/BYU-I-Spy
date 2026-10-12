import { fireEvent, render } from '@testing-library/react-native';
import LeaderboardScreen from '../src/screens/LeaderboardScreen';

describe('LeaderboardScreen', () => {
  it('shows the leaderboard columns and ranked players', async () => {
    const { getByText } = await render(<LeaderboardScreen />);

    expect(getByText('Leaderboards')).toBeTruthy();
    expect(getByText('#')).toBeTruthy();
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('Points')).toBeTruthy();
    expect(getByText('1')).toBeTruthy();
    expect(getByText('2')).toBeTruthy();
    expect(getByText('3')).toBeTruthy();
    expect(getByText('4')).toBeTruthy();
    expect(getByText('5')).toBeTruthy();
    expect(getByText('6')).toBeTruthy();
  });

  it('passes navigation selections to the bottom navigation bar', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateProfile = jest.fn();
    const onNavigateLeaderboard = jest.fn();
    const { getByRole } = await render(
      <LeaderboardScreen
        onNavigateHome={onNavigateHome}
        onNavigateProfile={onNavigateProfile}
        onNavigateLeaderboard={onNavigateLeaderboard}
      />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await fireEvent.press(getByRole('button', { name: 'Sign' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
    expect(onNavigateLeaderboard).toHaveBeenCalledTimes(1);
  });
});
