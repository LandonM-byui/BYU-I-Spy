import { fireEvent, render } from '@testing-library/react-native';
import LandingScreen from '../src/screens/LandingScreen';

describe('LandingScreen', () => {
  it('shows the Daily Find and Finding Journey buttons', async () => {
    const { getByRole, getByText } = await render(<LandingScreen />);

    expect(getByText('Explore your campus.')).toBeTruthy();
    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    expect(getByRole('button', { name: 'Finding Journey' })).toBeTruthy();
  });

  it('opens Explore when a campus resource shortcut is pressed', async () => {
    const onNavigateLogbook = jest.fn();
    const { getByRole } = await render(<LandingScreen onNavigateLogbook={onNavigateLogbook} />);

    await fireEvent.press(getByRole('button', { name: 'Browse campus resources' }));

    expect(onNavigateLogbook).toHaveBeenCalledTimes(1);
  });

  it('shows the four bottom navigation buttons', async () => {
    const { getByRole } = await render(<LandingScreen />);

    expect(getByRole('button', { name: 'Leaderboard' })).toBeTruthy();
    expect(getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(getByRole('button', { name: 'Explore' })).toBeTruthy();
    expect(getByRole('button', { name: 'Profile' })).toBeTruthy();
  });

  it('routes Home and Profile selections through the supplied navigation actions', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateProfile = jest.fn();
    const { getByRole } = await render(
      <LandingScreen onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
  });

  it('opens Daily Find when the Daily Find button is pressed', async () => {
    const onOpenDailyFind = jest.fn();
    const { getByRole } = await render(<LandingScreen onOpenDailyFind={onOpenDailyFind} />);

    await fireEvent.press(getByRole('button', { name: 'Daily Find' }));

    expect(onOpenDailyFind).toHaveBeenCalledTimes(1);
  });

  it('opens Finding Journey when its button is pressed', async () => {
    const onOpenFindingJourney = jest.fn();
    const { getByRole } = await render(
      <LandingScreen onOpenFindingJourney={onOpenFindingJourney} />,
    );

    await fireEvent.press(getByRole('button', { name: 'Finding Journey' }));

    expect(onOpenFindingJourney).toHaveBeenCalledTimes(1);
  });
});
