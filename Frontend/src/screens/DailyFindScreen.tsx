import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { DailyFindPhotoResult } from '../domain/DailyFindCamera';
import { DailyChallenge, DailyChallengeCheck } from '../domain/DailyChallenge';
import { DailyFindTimer } from '../services/DailyFindTimer';
import NavigationBar from '../components/NavigationBar';

type DailyFindScreenProps = {
  onOpenCamera?: () => Promise<DailyFindPhotoResult>;
  onPhotoSubmitted?: (photo: string, elapsedSeconds: number) => void;
  challenge?: DailyChallenge | null;
  onStartChallenge?: () => Promise<DailyChallenge>;
  onCheckChallenge?: (coordinates: { latitude: number; longitude: number }) => Promise<DailyChallengeCheck>;
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function DailyFindScreen({
  onOpenCamera,
  onPhotoSubmitted,
  challenge: initialChallenge,
  onStartChallenge,
  onCheckChallenge,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: DailyFindScreenProps) {
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialSecondsRemaining = useRef(initialChallenge?.attempt.seconds_remaining ?? 5_400);
  const [secondsRemaining, setSecondsRemaining] = useState(initialChallenge?.attempt.seconds_remaining ?? 5_400);
  const [challenge, setChallenge] = useState(initialChallenge ?? null);
  const [successPoints, setSuccessPoints] = useState<number | null>(null);
  const [notCloseEnough, setNotCloseEnough] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = true;
    if (onStartChallenge) {
      void onStartChallenge().then((started) => {
        if (active) {
          setChallenge(started);
          initialSecondsRemaining.current = started.attempt.seconds_remaining;
          setSecondsRemaining(started.attempt.seconds_remaining);
        }
      }).catch(() => {
        if (active) Alert.alert('Daily Find unavailable', 'Could not start today’s Daily Find. Please try again.');
      });
    }
    interval.current = setInterval(() => {
      setSecondsRemaining((remaining) => {
        if (remaining <= 1) {
          setExpired(true);
          if (interval.current !== null) clearInterval(interval.current);
          interval.current = null;
          return 0;
        }
        return remaining - 1;
      });
    }, 1_000);

    return () => {
      if (interval.current !== null) {
        clearInterval(interval.current);
      }
      active = false;
    };
  }, []);

  const openCamera = async () => {
    try {
      const result = await onOpenCamera?.();
      if (result?.status === 'captured') {
        let check: DailyChallengeCheck | undefined;
        try {
          check = await onCheckChallenge?.({ latitude: result.latitude, longitude: result.longitude });
        } catch {
          Alert.alert('Could not verify location', 'Your Daily Find is still active. Please try taking another photo.');
          return;
        }
        if (check?.success) {
          const finalElapsedSeconds = initialSecondsRemaining.current - secondsRemaining;
          setNotCloseEnough(false);
          setSuccessPoints(check.points);
          if (interval.current !== null) {
            clearInterval(interval.current);
            interval.current = null;
          }
          onPhotoSubmitted?.(result.uri, finalElapsedSeconds);
        } else if (check && !check.success) {
          setNotCloseEnough(true);
        }
      }
      if (result?.status === 'permission-denied') {
        Alert.alert(
          'Camera permission required',
          'Allow camera access in your device settings to take a Daily Find photo.',
        );
      }
      if (result?.status === 'location-denied') Alert.alert('Location permission required', 'Allow location access to check your Daily Find.');
    } catch {
      Alert.alert('Camera unavailable', 'The camera could not be opened. Please try again.');
    }
  };

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Daily Find</Text>
        <View accessibilityLabel="Daily Find help" style={styles.helpIcon}>
          <Text style={styles.helpText}>?</Text>
        </View>
      </View>

      <View style={styles.challenge}>
        <Text style={styles.findLabel}>Find:</Text>
        {challenge ? <Text style={styles.challengeTitle}>{challenge.challenge.title}</Text> : null}
        {challenge ? <Text style={styles.instructions}>{challenge.challenge.instructions}</Text> : null}
        <View style={styles.pictureCard}>
          {challenge?.challenge.photo_url ? (
            <Image accessibilityLabel="Daily Find picture" source={{ uri: challenge.challenge.photo_url }} style={styles.challengeImage} />
          ) : <><Text style={styles.pictureText}>Picture</Text><Text style={styles.pictureText}>of</Text><Text style={styles.pictureText}>thing</Text></>}
        </View>
        <Text style={styles.timer}>Timer: {DailyFindTimer.format(secondsRemaining)}</Text>
        {notCloseEnough ? <Text accessibilityRole="alert" style={styles.notCloseEnough}>Not close enough yet. Move closer and try again.</Text> : null}
        {successPoints !== null ? <Text accessibilityRole="alert" style={styles.result}>Success! You earned {successPoints} points.</Text> : null}
        {expired ? <Text accessibilityRole="alert" style={styles.result}>Time is up. Daily Find has ended.</Text> : null}
      </View>

      <View style={styles.cameraArea}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open camera"
          onPress={openCamera}
          disabled={expired || successPoints !== null}
          style={styles.cameraButton}
        >
          <View style={styles.cameraBody}>
            <View style={styles.cameraLens} />
          </View>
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
  challenge: {
    alignItems: 'center',
    paddingTop: 22,
  },
  findLabel: {
    marginBottom: 8,
    color: '#333333',
    fontSize: 24,
    fontWeight: '600',
  },
  challengeTitle: { color: '#333333', fontSize: 20, fontWeight: '600', textAlign: 'center', marginBottom: 6 },
  instructions: { color: '#444444', fontSize: 16, textAlign: 'center', marginBottom: 10 },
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
  pictureText: {
    color: '#444444',
    fontSize: 22,
  },
  challengeImage: { width: '100%', height: '100%', resizeMode: 'contain' },
  timer: {
    marginTop: 10,
    color: '#444444',
    fontSize: 18,
  },
  result: { marginTop: 12, color: '#166534', fontSize: 18, fontWeight: '600' },
  notCloseEnough: { marginTop: 12, color: '#9a3412', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  cameraArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraButton: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 38,
    backgroundColor: '#e3e3e3',
  },
  cameraBody: {
    width: 40,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#555555',
    borderRadius: 5,
  },
  cameraLens: {
    width: 12,
    height: 12,
    borderWidth: 2,
    borderColor: '#555555',
    borderRadius: 6,
  },
  bottomNavigation: {
    marginHorizontal: -20,
  },
});
