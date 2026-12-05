import { fireEvent, render } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import NavigationBar from '../src/components/NavigationBar';
import { theme } from '../src/theme/theme';

jest.mock('@expo/vector-icons', () => {
  const { Text } = require('react-native');
  return {
    Ionicons: ({ name, ...props }: { name: string }) => <Text {...props} accessibilityLabel={`icon-${name}`}>{name}</Text>,
  };
});

function renderNavigationBar(element: React.ReactElement) {
  return render(<SafeAreaProvider>{element}</SafeAreaProvider>);
}

describe('NavigationBar', () => {
  it('shows the four tabs in the requested order and identifies the active tab', async () => {
    const { getByRole } = await renderNavigationBar(<NavigationBar activeTab="explore" />);

    expect(getByRole('button', { name: 'Home' }).props.accessibilityState).toMatchObject({ selected: false });
    expect(getByRole('button', { name: 'Explore' }).props.accessibilityState).toMatchObject({ selected: true });
    expect(getByRole('button', { name: 'Leaderboard' }).props.accessibilityState).toMatchObject({ selected: false });
    expect(getByRole('button', { name: 'Profile' }).props.accessibilityState).toMatchObject({ selected: false });
  });

  it('uses each tab callback for its matching destination', async () => {
    const onNavigateHome = jest.fn();
    const onNavigateLogbook = jest.fn();
    const onNavigateLeaderboard = jest.fn();
    const onNavigateProfile = jest.fn();
    const { getByRole } = await renderNavigationBar(
      <NavigationBar
        onNavigateHome={onNavigateHome}
        onNavigateLogbook={onNavigateLogbook}
        onNavigateLeaderboard={onNavigateLeaderboard}
        onNavigateProfile={onNavigateProfile}
      />,
    );

    await fireEvent.press(getByRole('button', { name: 'Home' }));
    await fireEvent.press(getByRole('button', { name: 'Explore' }));
    await fireEvent.press(getByRole('button', { name: 'Leaderboard' }));
    await fireEvent.press(getByRole('button', { name: 'Profile' }));

    expect(onNavigateHome).toHaveBeenCalledTimes(1);
    expect(onNavigateLogbook).toHaveBeenCalledTimes(1);
    expect(onNavigateLeaderboard).toHaveBeenCalledTimes(1);
    expect(onNavigateProfile).toHaveBeenCalledTimes(1);
  });

  it('uses solid active icons, outline inactive icons, and no active-tab line', async () => {
    const { getByRole, getByLabelText, queryByLabelText } = await renderNavigationBar(
      <NavigationBar activeTab="explore" />,
    );

    expect(getByLabelText('icon-home-outline')).toBeTruthy();
    expect(getByLabelText('icon-map')).toBeTruthy();
    expect(getByLabelText('icon-trophy-outline')).toBeTruthy();
    expect(getByLabelText('icon-person-outline')).toBeTruthy();
    expect(queryByLabelText('icon-map-outline')).toBeNull();
    expect(StyleSheet.flatten(getByRole('button', { name: 'Explore' }).props.style)).not.toHaveProperty('borderTopWidth');
    expect(StyleSheet.flatten(getByLabelText('icon-map').props.style)).toMatchObject({
      color: theme.colors.navigation.selected,
    });
  });
});
