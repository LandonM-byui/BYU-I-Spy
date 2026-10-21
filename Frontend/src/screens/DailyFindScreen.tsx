import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { DailyFindPhotoResult } from '../domain/DailyFindCamera';
import { DailyFindTimer } from '../services/DailyFindTimer';
import NavigationBar from '../components/NavigationBar';

type DailyFindScreenProps = {
  onOpenCamera?: () => Promise<DailyFindPhotoResult>;
  onPhotoSubmitted?: (photo: string, elapsedSeconds: number) => void;
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function DailyFindScreen({
  onOpenCamera,
  onPhotoSubmitted,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: DailyFindScreenProps) {
  const timer = useRef(new DailyFindTimer());
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    timer.current.start();
    interval.current = setInterval(() => {
      setElapsedSeconds(timer.current.getElapsedSeconds());
    }, 250);

    return () => {
      if (interval.current !== null) {
        clearInterval(interval.current);
      }
    };
  }, []);

  const openCamera = async () => {
    try {
      const result = await onOpenCamera?.();
      if (result?.status === 'captured') {
        const finalElapsedSeconds = timer.current.stop();
        setElapsedSeconds(finalElapsedSeconds);
        if (interval.current !== null) {
          clearInterval(interval.current);
          interval.current = null;
        }
        onPhotoSubmitted?.(result.uri, finalElapsedSeconds);
      }
      if (result?.status === 'permission-denied') {
        Alert.alert(
          'Camera permission required',
          'Allow camera access in your device settings to take a Daily Find photo.',
        );
      }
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
        <View style={styles.pictureCard}>
          <Text style={styles.pictureText}>Picture</Text>
          <Text style={styles.pictureText}>of</Text>
          <Text style={styles.pictureText}>thing</Text>
        </View>
        <Text style={styles.timer}>Timer: {DailyFindTimer.format(elapsedSeconds)}</Text>
      </View>

      <View style={styles.cameraArea}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open camera"
          onPress={openCamera}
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
  timer: {
    marginTop: 10,
    color: '#444444',
    fontSize: 18,
  },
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
