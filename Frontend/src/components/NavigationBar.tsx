import { Pressable, StyleSheet, Text, View } from 'react-native';

export type NavigationCallbacks = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

type NavigationBarProps = NavigationCallbacks;

const navigationItems = [
  { label: 'Sign', icon: '🪧' },
  { label: 'Home', icon: '⌂' },
  { label: 'Book', icon: '📖' },
  { label: 'Profile', icon: '👤' },
];

export default function NavigationBar({ onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook }: NavigationBarProps) {
  return (
    <View accessibilityLabel="App navigation" style={styles.bar}>
      {navigationItems.map(({ label, icon }) => (
        <Pressable
          key={label}
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={
            label === 'Home'
              ? onNavigateHome
              : label === 'Profile'
                ? onNavigateProfile
                : label === 'Sign'
                  ? onNavigateLeaderboard
                : onNavigateLogbook
          }
          style={styles.item}
        >
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.label}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#b0b0b0',
    backgroundColor: '#e3e3e3',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  icon: {
    color: '#333333',
    fontSize: 20,
  },
  label: {
    color: '#333333',
    fontSize: 11,
  },
});
