import { Pressable, StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';

type LandingScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
};

export default function LandingScreen({ onNavigateHome, onNavigateProfile }: LandingScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.buttons}>
        <Pressable accessibilityRole="button" style={styles.button}>
          <Text style={styles.buttonLabel}>Daily Find</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.button}>
          <Text style={styles.buttonLabel}>Finding Journey</Text>
        </Pressable>
      </View>
      <View style={styles.bottomNavigation}>
        <NavigationBar onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} />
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
