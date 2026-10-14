import { fireEvent, render } from '@testing-library/react-native';
import ProfileScreen from '../src/screens/ProfileScreen';

describe('ProfileScreen', () => {
  it('shows the user summary and the bottom navigation menu', async () => {
    const { getByText, getByRole } = await render(<ProfileScreen />);

    expect(getByText('Username')).toBeTruthy();
    expect(getByText('Current Points: —')).toBeTruthy();
    expect(getByText('Overall Score: —')).toBeTruthy();
    expect(getByText('Total Found: — / —')).toBeTruthy();
    expect(getByRole('button', { name: 'Home' })).toBeTruthy();
    expect(getByRole('button', { name: 'Profile' })).toBeTruthy();
  });

  it('sends Home and Profile selections to their navigation actions', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateProfile = jest.fn();
    const { getByRole } = await render(
      <ProfileScreen onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
  });
});
