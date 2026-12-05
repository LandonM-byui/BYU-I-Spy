import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import NavigationBar from '../components/NavigationBar';
import type { NavigationCallbacks } from '../components/NavigationBar';
import type { WeeklyLeaderboardReader, WeeklyLeaderboardRow } from '../domain/WeeklyLeaderboard';
import { theme } from '../theme/theme';

type LeaderboardScreenProps = NavigationCallbacks & { leaderboardReader: WeeklyLeaderboardReader };

export default function LeaderboardScreen({ leaderboardReader, onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook }: LeaderboardScreenProps) {
  const insets = useSafeAreaInsets();
  const [rows, setRows] = useState<WeeklyLeaderboardRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const visibleRows = rows.filter((row) => row.rank !== '_' && row.displayName !== '_' && row.weeklyPoints !== '_');

  const loadLeaderboard = async () => {
    setIsLoading(true);
    setHasError(false);
    try { setRows(await leaderboardReader.loadRows()); } catch { setHasError(true); } finally { setIsLoading(false); }
  };

  useEffect(() => {
    void loadLeaderboard();
    // The screen is unmounted on navigation away and loads again when reopened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaderboardReader]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, theme.layout.xl) }]}>
        <View style={styles.headerIcon}><Ionicons name="trophy" size={23} color={theme.colors.button.primary.text} /></View>
        <View><Text accessibilityRole="header" style={styles.title}>Leaderboards</Text><Text style={styles.subtitle}>This week's leaders</Text></View>
      </View>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View accessibilityLabel="Leaderboard" style={styles.table}>
          <View style={[styles.row, styles.headerRow]}>
            <Text style={[styles.cell, styles.rank]}>#</Text><Text style={[styles.cell, styles.name]}>Name</Text><Text style={[styles.cell, styles.points]}>Points</Text>
          </View>
          {isLoading ? <Text accessibilityRole="progressbar" style={styles.message}>Loading leaderboard...</Text>
            : hasError ? <View style={styles.errorContainer}><Text accessibilityRole="alert" style={styles.message}>Could not load the leaderboard.</Text><Pressable accessibilityRole="button" onPress={() => void loadLeaderboard()} style={styles.retryButton}><Text style={styles.retryText}>Retry</Text></Pressable></View>
              : visibleRows.map((row, index) => <View key={`${row.rank}-${index}`} style={styles.row}><Text style={[styles.cell, styles.rank]}>{row.rank}</Text><Text style={[styles.cell, styles.name]} numberOfLines={1}>{row.displayName}</Text><Text style={[styles.cell, styles.points]}>{row.weeklyPoints}</Text></View>)}
        </View>
        {!isLoading && !hasError && visibleRows.length > 0 && visibleRows.length < 3 ? <Text style={styles.earlyExplorerMessage}>You're among the first campus explorers!</Text> : null}
      </ScrollView>
      <View style={styles.bottomNavigation}><NavigationBar activeTab="leaderboard" onNavigateHome={onNavigateHome} onNavigateProfile={onNavigateProfile} onNavigateLeaderboard={onNavigateLeaderboard} onNavigateLogbook={onNavigateLogbook} /></View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background.canvas },
  header: { flexDirection: 'row', alignItems: 'center', gap: theme.layout.md, paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.lg },
  headerIcon: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: theme.colors.button.primary.background },
  title: { color: theme.colors.text.primary, fontSize: 28, fontWeight: '700' },
  subtitle: { marginTop: 2, color: theme.colors.text.secondary, fontSize: 15 },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: theme.layout.screenPadding, paddingBottom: theme.layout.lg },
  table: { overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border.divider, borderRadius: theme.layout.cardRadius, backgroundColor: theme.colors.surface.default },
  row: { minHeight: 58, flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: theme.colors.border.divider },
  headerRow: { minHeight: 48, borderBottomColor: theme.colors.border.default, backgroundColor: theme.colors.surface.muted },
  cell: { paddingHorizontal: 12, paddingVertical: 15, color: theme.colors.text.primary, fontSize: 16 },
  rank: { width: '16%', textAlign: 'center', fontWeight: '700' },
  name: { flex: 1 },
  points: { width: '27%', textAlign: 'center', fontWeight: '700' },
  message: { padding: 20, color: theme.colors.text.secondary, fontSize: 16, textAlign: 'center' },
  errorContainer: { alignItems: 'center' },
  retryButton: { marginHorizontal: 20, marginBottom: 16, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, backgroundColor: theme.colors.button.primary.background },
  retryText: { color: theme.colors.button.primary.text, fontSize: 16, fontWeight: '600' },
  earlyExplorerMessage: { marginTop: theme.layout.md, color: theme.colors.text.secondary, fontSize: 14, fontStyle: 'italic', textAlign: 'center' },
  bottomNavigation: { marginTop: theme.layout.sm },
});
