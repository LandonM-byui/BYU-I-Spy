import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, Pressable, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';
import { createFindingJourney } from '../services/createFindingJourney';

type FindingJourneyScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function FindingJourneyScreen({
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: FindingJourneyScreenProps) {
  const [countInput, setCountInput] = useState('');
  const [finds, setFinds] = useState<number[] | null>(null);
  const [countError, setCountError] = useState<string | null>(null);

  const startJourney = () => {
    try {
      const journey = createFindingJourney(Number(countInput));
      setFinds(journey);
      setCountError(null);
    } catch {
      setCountError('Enter a whole number greater than zero.');
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Finding Journey</Text>
        <View accessibilityLabel="Finding Journey help" style={styles.helpIcon}>
          <Text style={styles.helpText}>?</Text>
        </View>
      </View>

      {finds === null ? (
        <View style={styles.prompt}>
          <Text style={styles.promptTitle}>How many finds are in your journey?</Text>
          <TextInput
            accessibilityLabel="Number of finds"
            keyboardType="number-pad"
            onChangeText={(value) => {
              setCountInput(value);
              setCountError(null);
            }}
            placeholder="Enter a number"
            value={countInput}
            style={styles.countInput}
          />
          {countError !== null && <Text style={styles.error}>{countError}</Text>}
          <Pressable
            accessibilityRole="button"
            onPress={startJourney}
            style={styles.createButton}
          >
            <Text style={styles.createButtonText}>Create Journey</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.journeyContent}>
          <View style={styles.journeyPath}>
            <View pointerEvents="none" style={styles.pathLine} />
            {finds.map((findNumber) => (
              <View key={findNumber} style={styles.findRow}>
                <View accessible accessibilityLabel={`Find ${findNumber}`} style={styles.findCircle}>
                  <Text style={styles.findNumber}>#{findNumber}</Text>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}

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
    paddingHorizontal: 20,
    paddingTop: '5%',
  },
  header: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#333333',
    fontSize: 24,
    fontWeight: '600',
  },
  helpIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 19,
  },
  helpText: {
    color: '#555555',
    fontSize: 22,
    fontWeight: '600',
  },
  prompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  promptTitle: {
    color: '#333333',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  countInput: {
    width: '70%',
    height: 52,
    borderWidth: 1,
    borderColor: '#888888',
    borderRadius: 4,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    textAlign: 'center',
    fontSize: 18,
  },
  error: {
    color: '#a12622',
    fontSize: 14,
  },
  createButton: {
    minHeight: 48,
    minWidth: '70%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    backgroundColor: '#777777',
    paddingHorizontal: 16,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  journeyContent: {
    flexGrow: 1,
    paddingVertical: 24,
  },
  journeyPath: {
    position: 'relative',
    paddingVertical: 4,
  },
  pathLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 3,
    marginLeft: -1.5,
    backgroundColor: '#999999',
  },
  findRow: {
    height: 108,
    alignItems: 'center',
    justifyContent: 'center',
  },
  findCircle: {
    width: 74,
    height: 74,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#666666',
    borderRadius: 37,
    backgroundColor: '#e3e3e3',
  },
  findNumber: {
    color: '#333333',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomNavigation: {
    marginHorizontal: -20,
  },
});
