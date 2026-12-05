import { fireEvent, render, waitFor } from '@testing-library/react-native';
import LeaderboardScreen from '../src/screens/LeaderboardScreen';
import type { WeeklyLeaderboardReader } from '../src/domain/WeeklyLeaderboard';

function leaderboardReader(rows = Array.from({ length: 10 }, (_, index) => ({
  rank: String(index + 1),
  displayName: `Player ${index + 1}`,
  weeklyPoints: String(100 - index),
}))): WeeklyLeaderboardReader {
  return { loadRows: jest.fn().mockResolvedValue(rows) };
}

describe('LeaderboardScreen', () => {
  it('shows the leaderboard columns and entries from the service', async () => {
    const service = leaderboardReader();
    const { getByText } = await render(<LeaderboardScreen leaderboardReader={service} />);

    expect(getByText('Leaderboards')).toBeTruthy();
    expect(getByText("This week's leaders")).toBeTruthy();
    expect(getByText('#')).toBeTruthy();
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('Points')).toBeTruthy();
    expect(getByText('1')).toBeTruthy();
    expect(getByText('Player 1')).toBeTruthy();
    expect(getByText('100')).toBeTruthy();
    expect(service.loadRows).toHaveBeenCalledTimes(1);
  });

  it('shows only real entries and encourages early explorers on a small leaderboard', async () => {
    const rows = [
      { rank: '1', displayName: 'Ada', weeklyPoints: '500' },
      { rank: '2', displayName: 'Lin', weeklyPoints: '400' },
    ];
    const { findByText, queryByText } = await render(<LeaderboardScreen leaderboardReader={leaderboardReader(rows)} />);

    expect(await findByText("You're among the first campus explorers!")).toBeTruthy();
    expect(queryByText('_')).toBeNull();
  });

  it('shows a loading state while the leaderboard request is pending', async () => {
    const service = { loadRows: jest.fn(() => new Promise<never>(() => {})) };
    const { getByText } = await render(<LeaderboardScreen leaderboardReader={service} />);

    expect(getByText('Loading leaderboard...')).toBeTruthy();
  });

  it('shows an error and retries the load when requested', async () => {
    const service = {
      loadRows: jest.fn()
        .mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce([{ rank: '1', displayName: 'Ada', weeklyPoints: '500' }]),
    };
    const { findByText, getByRole } = await render(<LeaderboardScreen leaderboardReader={service} />);

    expect(await findByText('Could not load the leaderboard.')).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: 'Retry' }));
    expect(await findByText('Ada')).toBeTruthy();
    expect(service.loadRows).toHaveBeenCalledTimes(2);
  });

  it('passes navigation selections to the bottom navigation bar', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateProfile = jest.fn();
    const onNavigateLeaderboard = jest.fn();
    const { getByRole } = await render(
      <LeaderboardScreen
        leaderboardReader={leaderboardReader()}
        onNavigateHome={onNavigateHome}
        onNavigateProfile={onNavigateProfile}
        onNavigateLeaderboard={onNavigateLeaderboard}
      />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));
    await fireEvent.press(getByRole('button', { name: 'Leaderboard' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
    expect(onNavigateLeaderboard).toHaveBeenCalledTimes(1);
  });
});
