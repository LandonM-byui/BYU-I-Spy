import { fireEvent, render } from '@testing-library/react-native';
import LandingScreen from '../src/screens/LandingScreen';

describe('LandingScreen', () => {
  it('shows the Daily Find and Finding Journey buttons', async () => {
    const { getByRole } = await render(<LandingScreen />);

    expect(getByRole('button', { name: 'Daily Find' })).toBeTruthy();
    expect(getByRole('button', { name: 'Finding Journey' })).toBeTruthy();
  });

  it('shows the four bottom navigation buttons', async () => {
    const { getByRole } = await render(<LandingScreen />);

    expect(getByRole('button', { name: 'Sign' })).toBeTruthy();
    expect(getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(getByRole('button', { name: 'Book' })).toBeTruthy();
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
});
