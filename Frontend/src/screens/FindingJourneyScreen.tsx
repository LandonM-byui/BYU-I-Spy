import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { FindingJourney, FindingJourneyLandmark } from '../domain/FindingJourney';
import { DailyFindPhotoResult } from '../domain/DailyFindCamera';
import { FindingJourneyService } from '../services/FindingJourneyService';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';

type FindingJourneyScreenProps = NavigationCallbacks & {
  journeyService: Pick<FindingJourneyService, 'resume' | 'start' | 'completeCurrentFind' | 'clear'>;
  onOpenCamera: () => Promise<DailyFindPhotoResult>;
  onFindCompleted?: () => void;
};

export default function FindingJourneyScreen({
  journeyService,
  onOpenCamera,
  onFindCompleted,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: FindingJourneyScreenProps) {
  const [countInput, setCountInput] = useState('');
  const [journey, setJourney] = useState<FindingJourney | null>(null);
  const [selectedFind, setSelectedFind] = useState<FindingJourneyLandmark | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [countError, setCountError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const hasStartedJourneyAction = useRef(false);

  useEffect(() => {
    let active = true;
    void journeyService.resume().then((savedJourney) => {
      if (!active || hasStartedJourneyAction.current) return;
      setJourney(savedJourney);
      if (savedJourney?.status === 'active') {
        setSecondsRemaining(Math.max(0, Math.ceil((savedJourney.expiresAt - Date.now()) / 1_000)));
      }
    }).catch(() => {
      if (active) setActionError('Could not load your saved finding journey.');
    });
    return () => {
      active = false;
    };
  }, [journeyService]);

  useEffect(() => {
    if (journey?.status !== 'active') return;

    let timeoutCheckStarted = false;
    const updateCountdown = () => {
      const remaining = Math.max(0, Math.ceil((journey.expiresAt - Date.now()) / 1_000));
      setSecondsRemaining(remaining);
      if (remaining === 0 && !timeoutCheckStarted) {
        timeoutCheckStarted = true;
        void journeyService.resume().then((expiredJourney) => {
          if (expiredJourney) setJourney(expiredJourney);
        }).catch(() => {
          setActionError('Could not update the expired finding journey.');
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1_000);
    return () => clearInterval(interval);
  }, [journey?.status, journey?.expiresAt, journeyService]);

  const startJourney = async () => {
    hasStartedJourneyAction.current = true;
    try {
      const count = Number(countInput);
      setIsWorking(true);
      const started = await journeyService.start(count);
      setJourney(started);
      setCountError(null);
      setActionError(null);
      setSecondsRemaining(Math.max(0, Math.ceil((started.expiresAt - Date.now()) / 1_000)));
    } catch (error) {
      if (error instanceof Error && error.name === 'InvalidFindCountError') {
        setCountError('Enter a whole number from 1 to 5.');
      } else {
        setActionError(error instanceof Error ? error.message : 'Could not start this journey.');
      }
    } finally {
      setIsWorking(false);
    }
  };

  const openCamera = async () => {
    setActionError(null);
    setIsWorking(true);
    try {
      const photo = await onOpenCamera();
      if (photo.status === 'captured') {
        const updatedJourney = await journeyService.completeCurrentFind({
          latitude: photo.latitude,
          longitude: photo.longitude,
        });
        setJourney(updatedJourney);
        onFindCompleted?.();
        setSelectedFind(null);
      } else if (photo.status === 'permission-denied') {
        setActionError('Allow camera access in your device settings to take a Finding Journey photo.');
      } else if (photo.status === 'location-denied') {
        setActionError('Allow location access to verify this Finding Journey find.');
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Could not verify this find. Please try again.');
    } finally {
      setIsWorking(false);
    }
  };

  const returnToLanding = async () => {
    await journeyService.clear();
    hasStartedJourneyAction.current = false;
    setJourney(null);
    setSelectedFind(null);
    onNavigateHome?.();
  };

  const currentFindIndex = journey?.finds.findIndex((find) => !journey.completedFindIds.includes(find.id)) ?? -1;
  const formattedTime = [
    Math.floor(secondsRemaining / 3_600),
    Math.floor((secondsRemaining % 3_600) / 60),
    secondsRemaining % 60,
  ].map((part) => String(part).padStart(2, '0')).join(':');

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Finding Journey</Text>
        <View accessibilityLabel="Finding Journey help" style={styles.helpIcon}>
          <Text style={styles.helpText}>?</Text>
        </View>
      </View>

      {journey === null ? (
        <View style={styles.prompt}>
          <Text style={styles.promptTitle}>How many finds are in your journey?</Text>
          <Text style={styles.promptHint}>Choose 1 to 5 landmarks. You have 30 minutes per find.</Text>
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
          {countError !== null && <Text accessibilityRole="alert" style={styles.error}>{countError}</Text>}
          {actionError !== null && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
          <Pressable accessibilityRole="button" disabled={isWorking} onPress={startJourney} style={styles.createButton}>
            <Text style={styles.createButtonText}>{isWorking ? 'Starting…' : 'Create Journey'}</Text>
          </Pressable>
        </View>
      ) : journey.status !== 'active' ? (
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>
            {journey.status === 'completed' ? 'Journey Complete!' : 'Time is up!'}
          </Text>
          <Text style={styles.summaryPoints}>You earned {journey.points} points.</Text>
          {journey.status === 'timed-out' && (
            <Text style={styles.summaryDetail}>
              {journey.completedFindIds.length} of {journey.finds.length} finds completed.
            </Text>
          )}
          <Pressable accessibilityRole="button" onPress={returnToLanding} style={styles.createButton}>
            <Text style={styles.createButtonText}>Return to Landing</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.journeyContent}>
          <Text style={styles.points}>Journey points: {journey.points}</Text>
          <Text style={styles.timer}>Time remaining: {formattedTime}</Text>
          {selectedFind !== null && currentFindIndex >= 0 ? (
            <View style={styles.activeFind}>
              <Pressable accessibilityRole="button" onPress={() => setSelectedFind(null)} style={styles.backButton}>
                <Text style={styles.backButtonText}>Back to journey</Text>
              </Pressable>
              <Text style={styles.findLabel}>Find:</Text>
              <Text style={styles.findName}>{selectedFind.name}</Text>
              <View style={styles.pictureCard}>
                {selectedFind.photoUrl ? (
                  <Image accessibilityLabel={`${selectedFind.name} picture`} source={{ uri: selectedFind.photoUrl }} style={styles.challengeImage} />
                ) : <Text style={styles.pictureText}>Picture unavailable</Text>}
              </View>
              {actionError !== null && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}
              <Pressable accessibilityRole="button" accessibilityLabel="Open camera" disabled={isWorking} onPress={openCamera} style={styles.createButton}>
                <Text style={styles.createButtonText}>{isWorking ? 'Checking…' : 'Take Photo'}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.journeyPath}>
              <View pointerEvents="none" style={styles.pathLine} />
              {journey.finds.map((find, index) => {
                const completed = journey.completedFindIds.includes(find.id);
                const available = index === currentFindIndex && !completed;
                const stateText = completed ? 'Completed' : available ? 'Available' : 'Locked';
                return (
                  <View key={find.id} style={styles.findRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Find ${index + 1}`}
                      accessibilityHint={`${find.name}, ${stateText}`}
                      accessibilityState={{ disabled: !available }}
                      disabled={!available}
                      onPress={() => setSelectedFind(find)}
                      style={[styles.findCircle, completed && styles.completedCircle, !available && !completed && styles.lockedCircle]}
                    >
                      <Text style={styles.findNumber}>#{index + 1}</Text>
                      <Text style={styles.findState}>{stateText}</Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      <View style={styles.bottomNavigation}>
        <NavigationBar activeTab="home" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} />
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
  title: { color: '#333333', fontSize: 24, fontWeight: '600' },
  helpIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 19,
  },
  helpText: { color: '#555555', fontSize: 22, fontWeight: '600' },
  prompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  promptTitle: { color: '#333333', fontSize: 22, fontWeight: '600', textAlign: 'center' },
  promptHint: { color: '#555555', fontSize: 15, textAlign: 'center' },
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
  error: { color: '#a12622', fontSize: 14, textAlign: 'center', marginTop: 12 },
  createButton: {
    minHeight: 48,
    minWidth: '70%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 4,
    backgroundColor: '#777777',
    paddingHorizontal: 16,
    marginTop: 16,
  },
  createButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  journeyContent: { flexGrow: 1, paddingVertical: 16 },
  points: { textAlign: 'center', color: '#333333', fontSize: 18, fontWeight: '600' },
  timer: { marginTop: 8, color: '#444444', fontSize: 16, textAlign: 'center' },
  journeyPath: { position: 'relative', paddingVertical: 16 },
  pathLine: {
    position: 'absolute',
    top: 16,
    bottom: 16,
    left: '50%',
    width: 3,
    marginLeft: -1.5,
    backgroundColor: '#999999',
  },
  findRow: { height: 108, alignItems: 'center', justifyContent: 'center' },
  findCircle: {
    width: 82,
    height: 82,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#666666',
    borderRadius: 41,
    backgroundColor: '#e3e3e3',
  },
  lockedCircle: { borderColor: '#b0b0b0', backgroundColor: '#c7c7c7' },
  completedCircle: { borderColor: '#37824a', backgroundColor: '#d9efdd' },
  findNumber: { color: '#333333', fontSize: 18, fontWeight: '600' },
  findState: { color: '#555555', fontSize: 11 },
  activeFind: { alignItems: 'center', paddingTop: 16 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8 },
  backButtonText: { color: '#333333', fontSize: 15, textDecorationLine: 'underline' },
  findLabel: { marginTop: 8, color: '#333333', fontSize: 22, fontWeight: '600' },
  findName: { marginVertical: 8, color: '#333333', fontSize: 20, textAlign: 'center' },
  pictureCard: {
    width: 180,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 6,
    backgroundColor: '#e3e3e3',
  },
  pictureText: { color: '#444444', fontSize: 15 },
  challengeImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  summary: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  summaryTitle: { color: '#333333', fontSize: 26, fontWeight: '700', textAlign: 'center' },
  summaryPoints: { marginTop: 16, color: '#333333', fontSize: 21, fontWeight: '600' },
  summaryDetail: { marginTop: 8, color: '#555555', fontSize: 16 },
  bottomNavigation: { marginHorizontal: -20 },
});
