import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import { DailyFindPhotoResult } from '../domain/DailyFindCamera';
import { DailyChallenge, DailyChallengeCheck } from '../domain/DailyChallenge';
import { DailyFindTimer } from '../services/DailyFindTimer';
import { theme } from '../theme/theme';

type DailyFindScreenProps = NavigationCallbacks & {
  onOpenCamera?: () => Promise<DailyFindPhotoResult>;
  onChallengeCompleted?: () => void;
  challenge?: DailyChallenge | null;
  onStartChallenge?: () => Promise<DailyChallenge>;
  onCheckChallenge?: (coordinates: { latitude: number; longitude: number }) => Promise<DailyChallengeCheck>;
};

export default function DailyFindScreen({ onOpenCamera, onChallengeCompleted, challenge: initialChallenge, onStartChallenge, onCheckChallenge, onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook }: DailyFindScreenProps) {
  const insets = useSafeAreaInsets();
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const initialSecondsRemaining = useRef(initialChallenge?.attempt.seconds_remaining ?? 5_400);
  const [secondsRemaining, setSecondsRemaining] = useState(initialChallenge?.attempt.seconds_remaining ?? 5_400);
  const [challenge, setChallenge] = useState(initialChallenge ?? null);
  const [successPoints, setSuccessPoints] = useState<number | null>(null);
  const [notCloseEnough, setNotCloseEnough] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = true;
    if (onStartChallenge) void onStartChallenge().then((started) => { if (active) { setChallenge(started); initialSecondsRemaining.current = started.attempt.seconds_remaining; setSecondsRemaining(started.attempt.seconds_remaining); } }).catch(() => { if (active) Alert.alert('Daily Find unavailable', 'Could not start today’s Daily Find. Please try again.'); });
    interval.current = setInterval(() => setSecondsRemaining((remaining) => {
      if (remaining <= 1) { setExpired(true); if (interval.current !== null) clearInterval(interval.current); interval.current = null; return 0; }
      return remaining - 1;
    }), 1_000);
    return () => { if (interval.current !== null) clearInterval(interval.current); active = false; };
  }, []);

  const openCamera = async () => {
    try {
      const result = await onOpenCamera?.();
      if (result?.status === 'captured') {
        let check: DailyChallengeCheck | undefined;
        try { check = await onCheckChallenge?.({ latitude: result.latitude, longitude: result.longitude }); } catch { Alert.alert('Could not verify location', 'Your Daily Find is still active. Please try taking another photo.'); return; }
        if (check?.success) { setNotCloseEnough(false); setSuccessPoints(check.points); onChallengeCompleted?.(); if (interval.current !== null) { clearInterval(interval.current); interval.current = null; } } else if (check && !check.success) setNotCloseEnough(true);
      }
      if (result?.status === 'permission-denied') Alert.alert('Camera permission required', 'Allow camera access in your device settings to take a Daily Find photo.');
      if (result?.status === 'location-denied') Alert.alert('Location permission required', 'Allow location access to check your Daily Find.');
    } catch { Alert.alert('Camera unavailable', 'The camera could not be opened. Please try again.'); }
  };

  return <View style={styles.screen}>
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, theme.layout.xl) }]} showsVerticalScrollIndicator={false}>
      <View style={styles.header}><View><Text accessibilityRole="header" style={styles.title}>Daily Find</Text><Text style={styles.subtitle}>Today’s campus adventure</Text></View><View accessibilityLabel="Daily Find help" style={styles.headerIcon}><Ionicons name="compass" size={21} color={theme.colors.button.primary.text} /></View></View>
      <View style={styles.timerCard}><Ionicons name="time-outline" size={20} color={theme.colors.brand.darkBlue} /><Text style={styles.timer}>Timer: {DailyFindTimer.format(secondsRemaining)}</Text></View>
      <View style={styles.challengeCard}>
        <Text style={styles.findLabel}>Find:</Text>
        {challenge ? <Text style={styles.challengeTitle}>{challenge.challenge.title}</Text> : <Text style={styles.waitingTitle}>Today’s clue is getting ready.</Text>}
        {challenge ? <Text style={styles.instructions}>{challenge.challenge.instructions}</Text> : null}
        <Text style={styles.clueLabel}>Photo clue</Text>
        <View style={styles.pictureCard}>{challenge?.challenge.photo_url ? <Image accessibilityLabel="Daily Find picture" source={{ uri: challenge.challenge.photo_url }} style={styles.challengeImage} /> : <View style={styles.placeholder}><Ionicons name="image-outline" size={34} color={theme.colors.brand.lightBlue} /><Text style={styles.pictureText}>Picture</Text><Text style={styles.pictureText}>of</Text><Text style={styles.pictureText}>thing</Text></View>}</View>
      </View>
      <View style={styles.verifyCard}>
        <View style={styles.verifyHeading}><View style={styles.verifyIcon}><Ionicons name="camera-outline" size={22} color={theme.colors.text.link} /></View><View><Text style={styles.verifyTitle}>Verify your location</Text><Text style={styles.verifyText}>Take a photo at the clue location to check your find.</Text></View></View>
        {notCloseEnough ? <Text accessibilityRole="alert" style={styles.notCloseEnough}>Not close enough yet. Move closer and try again.</Text> : null}
        {successPoints !== null ? <Text accessibilityRole="alert" style={styles.success}>Success! You earned {successPoints} points.</Text> : null}
        {expired ? <Text accessibilityRole="alert" style={styles.expired}>Time is up. Daily Find has ended.</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Open camera" onPress={openCamera} disabled={expired || successPoints !== null} style={[styles.cameraButton, (expired || successPoints !== null) && styles.disabledButton]}><Ionicons name="camera" size={22} color={theme.colors.button.primary.text} /><Text style={styles.cameraText}>{successPoints !== null ? 'Find verified' : expired ? 'Daily Find ended' : 'Open camera'}</Text></Pressable>
      </View>
    </ScrollView>
    <View style={styles.bottomNavigation}><NavigationBar activeTab="home" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background.canvas },
  content: { flexGrow: 1, gap: theme.layout.lg, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: theme.colors.text.primary, fontSize: 28, fontWeight: '700' },
  subtitle: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 15 },
  headerIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: theme.colors.button.primary.background },
  timerCard: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.layout.sm, borderRadius: 12, backgroundColor: theme.colors.background.subtle },
  timer: { color: theme.colors.brand.darkBlue, fontSize: 16, fontWeight: '700' },
  challengeCard: { padding: theme.layout.lg, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  findLabel: { color: theme.colors.text.secondary, fontSize: 14, fontWeight: '700', textTransform: 'uppercase', letterSpacing: .7 },
  challengeTitle: { marginTop: theme.layout.xs, color: theme.colors.text.primary, fontSize: 22, fontWeight: '700' },
  waitingTitle: { marginTop: theme.layout.xs, color: theme.colors.text.primary, fontSize: 18, fontWeight: '700' },
  instructions: { marginTop: theme.layout.sm, color: theme.colors.text.secondary, fontSize: 15, lineHeight: 21 },
  clueLabel: { marginTop: theme.layout.lg, marginBottom: theme.layout.sm, color: theme.colors.text.primary, fontSize: 16, fontWeight: '700' },
  pictureCard: { overflow: 'hidden', width: '100%', aspectRatio: 1.25, borderRadius: 12, backgroundColor: theme.colors.background.subtle },
  placeholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  pictureText: { color: theme.colors.text.secondary, fontSize: 15 },
  challengeImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  verifyCard: { padding: theme.layout.lg, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.muted },
  verifyHeading: { flexDirection: 'row', gap: theme.layout.md },
  verifyIcon: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 21, backgroundColor: theme.colors.surface.default },
  verifyTitle: { color: theme.colors.text.primary, fontSize: 17, fontWeight: '700' },
  verifyText: { flexShrink: 1, marginTop: 2, color: theme.colors.text.secondary, fontSize: 14, lineHeight: 19 },
  cameraButton: { minHeight: theme.layout.controlHeight, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.layout.sm, marginTop: theme.layout.lg, borderRadius: 10, backgroundColor: theme.colors.button.primary.background },
  disabledButton: { backgroundColor: theme.colors.brand.gray },
  cameraText: { color: theme.colors.button.primary.text, fontSize: 16, fontWeight: '700' },
  notCloseEnough: { marginTop: theme.layout.md, color: theme.colors.status.warning, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  success: { marginTop: theme.layout.md, color: theme.colors.status.success, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  expired: { marginTop: theme.layout.md, color: theme.colors.status.error, fontSize: 15, fontWeight: '700', lineHeight: 21 },
  bottomNavigation: { marginTop: theme.layout.sm },
});
