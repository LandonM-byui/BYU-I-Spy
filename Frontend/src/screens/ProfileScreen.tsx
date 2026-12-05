import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import type { CurrentProfileReader, UserProfile } from '../domain/UserProfile';
import { theme } from '../theme/theme';

type ProfileScreenProps = NavigationCallbacks & { profileReader: CurrentProfileReader; onSignOut?: () => void; isSigningOut?: boolean };

export default function ProfileScreen({ profileReader, onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook, onSignOut, isSigningOut }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const loadProfile = async () => { setIsLoading(true); setHasError(false); try { const currentProfile = await profileReader.loadCurrentProfile(); if (!currentProfile) { setHasError(true); return; } setProfile(currentProfile); } catch { setHasError(true); } finally { setIsLoading(false); } };
  useEffect(() => { void loadProfile(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileReader]);
  return <View style={styles.screen}>
    <ScrollView contentContainerStyle={[styles.content, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>
      <Text accessibilityRole="header" style={styles.title}>Your profile</Text>
      {isLoading ? <View style={styles.loadingCard}><Text accessibilityRole="progressbar" style={styles.message}>Loading profile...</Text></View>
        : hasError || !profile ? <View style={styles.loadingCard}><Text accessibilityRole="alert" style={styles.message}>Could not load your profile.</Text><Pressable accessibilityRole="button" onPress={() => void loadProfile()} style={styles.retryButton}><Text style={styles.retryText}>Retry</Text></Pressable></View>
          : <><View style={styles.identity}><View accessibilityLabel="Profile picture placeholder" style={styles.avatar}><Ionicons name="person" size={37} color={theme.colors.brand.darkBlue} /></View><View><Text style={styles.displayName}>{profile.displayName}</Text><Text style={styles.handle}>{profile.username}</Text></View></View><View style={styles.statGrid}><View style={styles.pointCard}><View style={styles.pointIcon}><Ionicons name="flash-outline" size={19} color={theme.colors.text.link} /></View><Text style={styles.statLabel}>Current Points</Text><Text style={styles.statValue}>Current Points: {profile.weeklyPoints}</Text></View><View style={styles.pointCard}><View style={styles.pointIcon}><Ionicons name="trophy-outline" size={19} color={theme.colors.brand.darkBlue} /></View><Text style={styles.statLabel}>Overall Score</Text><Text style={styles.statValue}>Overall Score: {profile.allTimePoints}</Text></View></View><View style={styles.accountSection}><Text style={styles.accountTitle}>Account</Text><Pressable accessibilityRole="button" accessibilityLabel="Log Out" disabled={isSigningOut} onPress={onSignOut} style={styles.signOutButton}><Ionicons name="log-out-outline" size={19} color={theme.colors.status.error} /><Text style={styles.signOutText}>{isSigningOut ? 'Logging Out…' : 'Log Out'}</Text></Pressable></View></>}
    </ScrollView>
    <View style={styles.bottomNavigation}><NavigationBar activeTab="profile" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background.canvas },
  content: { flexGrow: 1, gap: theme.layout.lg, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.xl },
  title: { color: theme.colors.text.primary, fontSize: 28, fontWeight: '700' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: theme.layout.md, paddingVertical: theme.layout.sm },
  avatar: { width: 68, height: 68, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.colors.brand.paleBlue, borderRadius: 34, backgroundColor: theme.colors.background.subtle },
  displayName: { color: theme.colors.text.primary, fontSize: 21, fontWeight: '700' },
  handle: { marginTop: 2, color: theme.colors.text.secondary, fontSize: 15 },
  statGrid: { flexDirection: 'row', gap: theme.layout.md },
  pointCard: { flex: 1, minHeight: 128, padding: theme.layout.md, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  pointIcon: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: theme.colors.background.subtle },
  statLabel: { marginTop: theme.layout.md, color: theme.colors.text.secondary, fontSize: 12, fontWeight: '700' },
  statValue: { marginTop: theme.layout.xs, color: theme.colors.brand.darkBlue, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  accountSection: { marginTop: theme.layout.sm },
  accountTitle: { marginBottom: theme.layout.sm, color: theme.colors.text.primary, fontSize: 17, fontWeight: '700' },
  signOutButton: { minHeight: theme.layout.controlHeight, flexDirection: 'row', alignItems: 'center', gap: theme.layout.sm, paddingHorizontal: theme.layout.md, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: 10, backgroundColor: theme.colors.surface.default },
  signOutText: { color: theme.colors.status.error, fontSize: 16, fontWeight: '700' },
  loadingCard: { minHeight: 150, alignItems: 'center', justifyContent: 'center', padding: theme.layout.lg, borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  message: { color: theme.colors.text.secondary, fontSize: 16, textAlign: 'center' },
  retryButton: { minHeight: theme.layout.controlHeight, alignItems: 'center', justifyContent: 'center', marginTop: theme.layout.md, paddingHorizontal: 18, borderRadius: 8, backgroundColor: theme.colors.button.primary.background },
  retryText: { color: theme.colors.button.primary.text, fontSize: 16, fontWeight: '600' },
  bottomNavigation: { marginTop: 'auto' },
});
