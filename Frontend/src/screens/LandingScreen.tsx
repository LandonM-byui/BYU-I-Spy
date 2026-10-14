import { Pressable, StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';

type LandingScreenProps = {
  onOpenDailyFind?: () => void;
  onOpenFindingJourney?: () => void;
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function LandingScreen({
  onOpenDailyFind,
  onOpenFindingJourney,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: LandingScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" accessibilityLabel="Daily Find" onPress={onOpenDailyFind} style={styles.button}>
          <Text style={styles.buttonLabel}>Daily Find</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Finding Journey"
          onPress={onOpenFindingJourney}
          style={styles.button}
        >
          <Text style={styles.buttonLabel}>Finding Journey</Text>
        </Pressable>
      </View>
      <View style={styles.bottomNavigation}>
        <NavigationBar onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 24,
    paddingTop: '18%',
  },
  buttons: {
    gap: 16,
  },
  bottomNavigation: {
    marginTop: 'auto',
    marginHorizontal: -24,
  },
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    backgroundColor: '#777777',
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
