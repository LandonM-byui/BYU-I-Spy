import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../theme/theme';

export type NavigationCallbacks = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export type NavigationTab = 'home' | 'explore' | 'leaderboard' | 'profile';

type NavigationBarProps = NavigationCallbacks & {
  activeTab?: NavigationTab;
};

const navigationItems = [
  { key: 'home', label: 'Home', inactiveIcon: 'home-outline', activeIcon: 'home' },
  { key: 'explore', label: 'Explore', inactiveIcon: 'map-outline', activeIcon: 'map' },
  { key: 'leaderboard', label: 'Leaderboard', inactiveIcon: 'trophy-outline', activeIcon: 'trophy' },
  { key: 'profile', label: 'Profile', inactiveIcon: 'person-outline', activeIcon: 'person' },
] as const;

const callbackNames = {
  home: 'onNavigateHome',
  explore: 'onNavigateLogbook',
  leaderboard: 'onNavigateLeaderboard',
  profile: 'onNavigateProfile',
} as const;

export default function NavigationBar({ activeTab, ...callbacks }: NavigationBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.safeArea, { paddingBottom: insets.bottom }]}>
      <View accessibilityLabel="App navigation" style={styles.bar}>
        {navigationItems.map(({ key, label, inactiveIcon, activeIcon }) => {
          const selected = activeTab === key;
          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected }}
              onPress={callbacks[callbackNames[key]]}
              style={styles.item}
            >
              <Ionicons
                name={selected ? activeIcon : inactiveIcon}
                size={22}
                style={[styles.icon, selected && styles.selectedIcon]}
              />
              <Text style={[styles.label, selected && styles.selectedText]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: theme.colors.navigation.background,
  },
  bar: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: theme.colors.navigation.divider,
    backgroundColor: theme.colors.navigation.background,
  },
  item: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
  },
  icon: {
    color: theme.colors.navigation.unselected,
  },
  selectedIcon: {
    color: theme.colors.navigation.selected,
  },
  label: {
    color: theme.colors.navigation.unselected,
    fontSize: 12,
    fontWeight: '500',
  },
  selectedText: {
    color: theme.colors.navigation.selected,
    fontWeight: '700',
  },
});
