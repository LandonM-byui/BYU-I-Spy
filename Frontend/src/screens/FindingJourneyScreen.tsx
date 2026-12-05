import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import { DailyFindPhotoResult } from '../domain/DailyFindCamera';
import { FindingJourney, FindingJourneyLandmark } from '../domain/FindingJourney';
import { FindingJourneyService } from '../services/FindingJourneyService';
import { theme } from '../theme/theme';

type FindingJourneyScreenProps = NavigationCallbacks & { journeyService: Pick<FindingJourneyService, 'resume' | 'start' | 'completeCurrentFind' | 'clear'>; onOpenCamera: () => Promise<DailyFindPhotoResult>; onFindCompleted?: () => void; };

export default function FindingJourneyScreen({ journeyService, onOpenCamera, onFindCompleted, onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook }: FindingJourneyScreenProps) {
  const insets = useSafeAreaInsets();
  const [countInput, setCountInput] = useState('');
  const [journey, setJourney] = useState<FindingJourney | null>(null);
  const [selectedFind, setSelectedFind] = useState<FindingJourneyLandmark | null>(null);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [countError, setCountError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const hasStartedJourneyAction = useRef(false);

  useEffect(() => {
    let active = true;
    setIsInitializing(true);
    setInitializationError(null);
    setJourney(null);
    setSelectedFind(null);
    void journeyService.resume().then((savedJourney) => {
      if (!active || hasStartedJourneyAction.current) return;
      setJourney(savedJourney);
      if (savedJourney?.status === 'active') setSecondsRemaining(Math.max(0, Math.ceil((savedJourney.expiresAt - Date.now()) / 1_000)));
    }).catch(() => {
      if (active) setInitializationError('Could not load your saved finding journey.');
    }).finally(() => {
      if (active) setIsInitializing(false);
    });
    return () => { active = false; };
  }, [journeyService, loadAttempt]);

  useEffect(() => {
    if (journey?.status !== 'active') return;
    let timeoutCheckStarted = false;
    const updateCountdown = () => { const remaining = Math.max(0, Math.ceil((journey.expiresAt - Date.now()) / 1_000)); setSecondsRemaining(remaining); if (remaining === 0 && !timeoutCheckStarted) { timeoutCheckStarted = true; void journeyService.resume().then((expiredJourney) => { if (expiredJourney) setJourney(expiredJourney); }).catch(() => setActionError('Could not update the expired finding journey.')); } };
    updateCountdown();
    const interval = setInterval(updateCountdown, 1_000);
    return () => clearInterval(interval);
  }, [journey?.status, journey?.expiresAt, journeyService]);

  const startJourney = async () => {
    hasStartedJourneyAction.current = true;
    try { const count = Number(countInput); setIsWorking(true); const started = await journeyService.start(count); setJourney(started); setCountError(null); setActionError(null); setSecondsRemaining(Math.max(0, Math.ceil((started.expiresAt - Date.now()) / 1_000))); }
    catch (error) { if (error instanceof Error && error.name === 'InvalidFindCountError') setCountError('Enter a whole number from 1 to 5.'); else setActionError(error instanceof Error ? error.message : 'Could not start this journey.'); }
    finally { setIsWorking(false); }
  };
  const openCamera = async () => {
    setActionError(null); setIsWorking(true);
    try { const photo = await onOpenCamera(); if (photo.status === 'captured') { const updatedJourney = await journeyService.completeCurrentFind({ latitude: photo.latitude, longitude: photo.longitude }); setJourney(updatedJourney); onFindCompleted?.(); setSelectedFind(null); } else if (photo.status === 'permission-denied') setActionError('Allow camera access in your device settings to take a Finding Journey photo.'); else if (photo.status === 'location-denied') setActionError('Allow location access to verify this Finding Journey find.'); }
    catch (error) { setActionError(error instanceof Error ? error.message : 'Could not verify this find. Please try again.'); } finally { setIsWorking(false); }
  };
  const returnToLanding = async () => { await journeyService.clear(); hasStartedJourneyAction.current = false; setJourney(null); setSelectedFind(null); onNavigateHome?.(); };
  const currentFindIndex = journey?.finds.findIndex((find) => !journey.completedFindIds.includes(find.id)) ?? -1;
  const formattedTime = [Math.floor(secondsRemaining / 3_600), Math.floor((secondsRemaining % 3_600) / 60), secondsRemaining % 60].map((part) => String(part).padStart(2, '0')).join(':');
  const completedCount = journey?.completedFindIds.length ?? 0;

  const header = <View style={styles.header}><View><Text accessibilityRole="header" style={styles.title}>Finding Journey</Text><Text style={styles.subtitle}>Your guided campus adventure</Text></View><View accessibilityLabel="Finding Journey help" style={styles.headerIcon}><Ionicons name="map" size={21} color={theme.colors.button.primary.text} /></View></View>;

  return <View style={styles.screen}>
    {isInitializing ? <ScrollView contentContainerStyle={[styles.content, styles.initializationContent, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>{header}<View style={styles.initializationCard}><ActivityIndicator color={theme.colors.text.link} /><Text accessibilityRole="progressbar" style={styles.initializationText}>Loading your journey...</Text></View></ScrollView>
      : initializationError !== null ? <ScrollView contentContainerStyle={[styles.content, styles.initializationContent, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>{header}<View style={styles.initializationCard}><Ionicons name="cloud-offline-outline" size={30} color={theme.colors.status.error} /><Text accessibilityRole="alert" style={styles.initializationError}>{initializationError}</Text><Pressable accessibilityRole="button" accessibilityLabel="Retry loading journey" onPress={() => setLoadAttempt((attempt) => attempt + 1)} style={styles.retryButton}><Text style={styles.retryButtonText}>Retry</Text></Pressable></View></ScrollView>
      : journey === null ? <ScrollView contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>{header}<View style={styles.promptCard}><View style={styles.promptIcon}><Ionicons name="trail-sign-outline" size={31} color={theme.colors.text.link} /></View><Text style={styles.promptTitle}>How many finds are in your journey?</Text><Text style={styles.promptHint}>Choose 1 to 5 landmarks. You have 30 minutes per find.</Text><View style={styles.countChoices}>{[1, 2, 3, 4, 5].map((count) => <Pressable key={count} accessibilityRole="button" accessibilityLabel={`Choose ${count} find${count === 1 ? '' : 's'}`} accessibilityState={{ selected: countInput === String(count) }} disabled={isWorking} onPress={() => { setCountInput(String(count)); setCountError(null); }} style={[styles.countChoice, countInput === String(count) && styles.countChoiceSelected]}><Text style={[styles.countText, countInput === String(count) && styles.countTextSelected]}>{count}</Text></Pressable>)}</View><TextInput accessibilityLabel="Number of finds" keyboardType="number-pad" onChangeText={(value) => { setCountInput(value); setCountError(null); }} placeholder="Enter a number" placeholderTextColor={theme.colors.input.placeholder} value={countInput} style={styles.countInput} /><Text style={styles.inputHint}>Or enter a number from 1 to 5.</Text>{countError !== null && <Text accessibilityRole="alert" style={styles.error}>{countError}</Text>}{actionError !== null && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}<Pressable accessibilityRole="button" accessibilityLabel="Create Journey" disabled={isWorking} onPress={startJourney} style={[styles.primaryButton, isWorking && styles.disabledButton]}><Text style={styles.primaryButtonText}>{isWorking ? 'Starting…' : 'Create Journey'}</Text><Ionicons name="arrow-forward" size={19} color={theme.colors.button.primary.text} /></Pressable></View></ScrollView>
      : journey.status !== 'active' ? <ScrollView contentContainerStyle={[styles.content, styles.summaryContent, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>{header}<View style={styles.summary}><View style={styles.summaryIcon}><Ionicons name={journey.status === 'completed' ? "checkmark-circle" : "time-outline"} size={55} color={journey.status === 'completed' ? theme.colors.status.success : theme.colors.status.warning} /></View><Text style={styles.summaryTitle}>{journey.status === 'completed' ? 'Journey Complete!' : 'Time is up!'}</Text><Text style={styles.summaryPoints}>You earned {journey.points} points.</Text>{journey.status === 'timed-out' && <Text style={styles.summaryDetail}>{journey.completedFindIds.length} of {journey.finds.length} finds completed.</Text>}<Pressable accessibilityRole="button" onPress={returnToLanding} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Return to Landing</Text></Pressable></View></ScrollView>
        : <ScrollView contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>{header}<View style={styles.statusCard}><View><Text style={styles.stopLabel}>Stop {Math.min(currentFindIndex + 1, journey.finds.length)} of {journey.finds.length}</Text><Text style={styles.progressText}>{completedCount} of {journey.finds.length} finds completed</Text></View><View style={styles.timerPill}><Ionicons name="time-outline" size={16} color={theme.colors.brand.darkBlue} /><Text style={styles.timer}>Time remaining: {formattedTime}</Text></View></View><View style={styles.progressTrack}>{journey.finds.map((find, index) => <View key={find.id} style={[styles.progressSegment, index < completedCount && styles.progressComplete, index === currentFindIndex && styles.progressCurrent]} />)}</View>{selectedFind !== null && currentFindIndex >= 0 ? <View style={styles.destinationCard}><Pressable accessibilityRole="button" onPress={() => setSelectedFind(null)} style={styles.backButton}><Ionicons name="arrow-back" size={18} color={theme.colors.text.link} /><Text style={styles.backButtonText}>Back to journey</Text></Pressable><Text style={styles.destinationLabel}>Current destination</Text><Text style={styles.findName}>{selectedFind.name}</Text><View style={styles.pictureCard}>{selectedFind.photoUrl ? <Image accessibilityLabel={`${selectedFind.name} picture`} source={{ uri: selectedFind.photoUrl }} style={styles.challengeImage} /> : <View style={styles.noPhoto}><Ionicons name="image-outline" size={32} color={theme.colors.brand.lightBlue} /><Text style={styles.pictureText}>Picture unavailable</Text></View>}</View>{actionError !== null && <Text accessibilityRole="alert" style={styles.error}>{actionError}</Text>}<Pressable accessibilityRole="button" accessibilityLabel="Open camera" disabled={isWorking} onPress={openCamera} style={[styles.primaryButton, isWorking && styles.disabledButton]}><Ionicons name="camera" size={20} color={theme.colors.button.primary.text} /><Text style={styles.primaryButtonText}>{isWorking ? 'Checking…' : 'Take Photo'}</Text></Pressable></View> : <View style={styles.stopsCard}>{journey.finds.map((find, index) => { const completed = journey.completedFindIds.includes(find.id); const available = index === currentFindIndex && !completed; const stateText = completed ? 'Completed' : available ? 'Available' : 'Locked'; return <Pressable key={find.id} accessibilityRole="button" accessibilityLabel={`Find ${index + 1}`} accessibilityHint={`${find.name}, ${stateText}`} accessibilityState={{ disabled: !available }} disabled={!available} onPress={() => setSelectedFind(find)} style={styles.stopRow}><View style={[styles.stopNumber, completed && styles.stopCompleted, available && styles.stopAvailable]}><Text style={[styles.stopNumberText, (completed || available) && styles.stopNumberTextActive]}>{completed ? '✓' : index + 1}</Text></View><View style={styles.stopCopy}><Text style={styles.stopTitle}>Find {index + 1}</Text><Text style={styles.stopState}>{stateText}</Text></View>{available ? <Ionicons name="chevron-forward" size={21} color={theme.colors.text.link} /> : <Ionicons name={completed ? "checkmark-circle" : "lock-closed-outline"} size={20} color={completed ? theme.colors.status.success : theme.colors.brand.gray} />}</Pressable>; })}</View>}</ScrollView>}
    <View style={styles.bottomNavigation}><NavigationBar activeTab="home" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background.canvas },
  content: { flexGrow: 1, gap: theme.layout.lg, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.xl },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { color: theme.colors.text.primary, fontSize: 28, fontWeight: '700' }, subtitle: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 15 },
  headerIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: theme.colors.button.primary.background },
  initializationContent: { justifyContent: 'flex-start' },
  initializationCard: { alignItems: 'center', gap: theme.layout.md, padding: theme.layout.xl, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  initializationText: { color: theme.colors.text.secondary, fontSize: 16 },
  initializationError: { color: theme.colors.status.error, fontSize: 16, textAlign: 'center', lineHeight: 22 },
  retryButton: { minHeight: theme.layout.controlHeight, minWidth: 120, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: theme.colors.button.primary.background },
  retryButtonText: { color: theme.colors.button.primary.text, fontSize: 16, fontWeight: '700' },
  promptCard: { alignItems: 'center', padding: theme.layout.xl, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  promptIcon: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: 32, backgroundColor: theme.colors.background.subtle },
  promptTitle: { marginTop: theme.layout.lg, color: theme.colors.text.primary, fontSize: 22, fontWeight: '700', textAlign: 'center' }, promptHint: { marginTop: theme.layout.sm, color: theme.colors.text.secondary, fontSize: 15, lineHeight: 21, textAlign: 'center' },
  countChoices: { flexDirection: 'row', gap: theme.layout.sm, marginTop: theme.layout.xl }, countChoice: { width: 43, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: 10, backgroundColor: theme.colors.surface.default }, countChoiceSelected: { borderColor: theme.colors.text.link, backgroundColor: theme.colors.button.primary.background }, countText: { color: theme.colors.text.primary, fontSize: 17, fontWeight: '700' }, countTextSelected: { color: theme.colors.button.primary.text },
  countInput: { width: '100%', minHeight: theme.layout.controlHeight, marginTop: theme.layout.lg, paddingHorizontal: theme.layout.md, borderWidth: 1, borderColor: theme.colors.input.border, borderRadius: 10, backgroundColor: theme.colors.input.background, color: theme.colors.input.text, fontSize: 17, textAlign: 'center' }, inputHint: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 12 }, error: { marginTop: theme.layout.md, color: theme.colors.status.error, fontSize: 14, textAlign: 'center', lineHeight: 20 },
  primaryButton: { minHeight: theme.layout.controlHeight, width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: theme.layout.sm, marginTop: theme.layout.lg, borderRadius: 10, backgroundColor: theme.colors.button.primary.background }, disabledButton: { backgroundColor: theme.colors.brand.gray }, primaryButtonText: { color: theme.colors.button.primary.text, fontSize: 16, fontWeight: '700' },
  statusCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.layout.sm, padding: theme.layout.md, borderRadius: 12, backgroundColor: theme.colors.background.subtle }, stopLabel: { color: theme.colors.brand.darkBlue, fontSize: 17, fontWeight: '700' }, progressText: { marginTop: 2, color: theme.colors.text.secondary, fontSize: 13 }, timerPill: { flexDirection: 'row', alignItems: 'center', gap: 4 }, timer: { color: theme.colors.brand.darkBlue, fontSize: 12, fontWeight: '700' },
  progressTrack: { flexDirection: 'row', gap: theme.layout.xs }, progressSegment: { height: 5, flex: 1, borderRadius: 3, backgroundColor: theme.colors.border.divider }, progressComplete: { backgroundColor: theme.colors.status.success }, progressCurrent: { backgroundColor: theme.colors.brand.lightBlue },
  stopsCard: { overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default }, stopRow: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: theme.layout.md, paddingHorizontal: theme.layout.lg, borderBottomWidth: 1, borderBottomColor: theme.colors.border.divider }, stopNumber: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: theme.colors.background.subtle }, stopAvailable: { backgroundColor: theme.colors.button.primary.background }, stopCompleted: { backgroundColor: theme.colors.status.success }, stopNumberText: { color: theme.colors.text.secondary, fontWeight: '700' }, stopNumberTextActive: { color: theme.colors.button.primary.text }, stopCopy: { flex: 1 }, stopTitle: { color: theme.colors.text.primary, fontSize: 16, fontWeight: '700' }, stopState: { marginTop: 2, color: theme.colors.text.secondary, fontSize: 13 },
  destinationCard: { padding: theme.layout.lg, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default }, backButton: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: theme.layout.xs, minHeight: 32 }, backButtonText: { color: theme.colors.text.link, fontSize: 14, fontWeight: '700' }, destinationLabel: { marginTop: theme.layout.md, color: theme.colors.text.secondary, fontSize: 13, fontWeight: '700', textTransform: 'uppercase', letterSpacing: .6 }, findName: { marginTop: theme.layout.xs, color: theme.colors.text.primary, fontSize: 22, fontWeight: '700' }, pictureCard: { overflow: 'hidden', width: '100%', aspectRatio: 1.25, marginTop: theme.layout.lg, borderRadius: 12, backgroundColor: theme.colors.background.subtle }, challengeImage: { width: '100%', height: '100%', resizeMode: 'cover' }, noPhoto: { flex: 1, alignItems: 'center', justifyContent: 'center' }, pictureText: { marginTop: theme.layout.xs, color: theme.colors.text.secondary, fontSize: 14 },
  summaryContent: { justifyContent: 'flex-start' }, summary: { alignItems: 'center', padding: theme.layout.xl, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default }, summaryIcon: { marginBottom: theme.layout.md }, summaryTitle: { color: theme.colors.text.primary, fontSize: 26, fontWeight: '700', textAlign: 'center' }, summaryPoints: { marginTop: theme.layout.sm, color: theme.colors.brand.darkBlue, fontSize: 19, fontWeight: '700' }, summaryDetail: { marginTop: theme.layout.sm, color: theme.colors.text.secondary, fontSize: 15 }, bottomNavigation: { marginTop: theme.layout.sm },
});
