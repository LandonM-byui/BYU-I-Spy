import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';
import type { WeeklyLeaderboardReader, WeeklyLeaderboardRow } from '../domain/WeeklyLeaderboard';

type LeaderboardScreenProps = {
  leaderboardReader: WeeklyLeaderboardReader;
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function LeaderboardScreen({
  leaderboardReader,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: LeaderboardScreenProps) {
  const [rows, setRows] = useState<WeeklyLeaderboardRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadLeaderboard = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      setRows(await leaderboardReader.loadRows());
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadLeaderboard();
    // The screen is unmounted on navigation away and loads again when reopened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaderboardReader]);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Leaderboards</Text>
      <View accessibilityLabel="Leaderboard" style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={[styles.cell, styles.rank]}>#</Text>
          <Text style={[styles.cell, styles.name]}>Name</Text>
          <Text style={[styles.cell, styles.points]}>Points</Text>
        </View>
        {isLoading ? (
          <Text accessibilityRole="progressbar" style={styles.message}>Loading leaderboard...</Text>
        ) : hasError ? (
          <View style={styles.errorContainer}>
            <Text accessibilityRole="alert" style={styles.message}>Could not load the leaderboard.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void loadLeaderboard()}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : rows.map((row, index) => (
          <View key={`${row.rank}-${index}`} style={styles.row}>
            <Text style={[styles.cell, styles.rank]}>{row.rank}</Text>
            <Text style={[styles.cell, styles.name]}>{row.displayName}</Text>
            <Text style={[styles.cell, styles.points]}>{row.weeklyPoints}</Text>
          </View>
        ))}
      </View>
      <View style={styles.bottomNavigation}>
        <NavigationBar
          onNavigateHome={onNavigateHome}
          onNavigateProfile={onNavigateProfile}
          onNavigateLeaderboard={onNavigateLeaderboard}
          onNavigateLogbook={onNavigateLogbook}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    paddingHorizontal: 20,
    paddingTop: '8%',
  },
  title: {
    marginBottom: 12,
    color: '#333333',
    fontSize: 26,
    fontWeight: '600',
  },
  table: {
    flex: 1,
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 8,
    backgroundColor: '#e3e3e3',
  },
  row: {
    minHeight: 58,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#999999',
  },
  headerRow: {
    minHeight: 64,
    borderBottomWidth: 2,
    borderBottomColor: '#777777',
  },
  cell: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    color: '#333333',
    fontSize: 17,
  },
  rank: {
    width: '18%',
    borderRightWidth: 1,
    borderRightColor: '#999999',
    textAlign: 'center',
  },
  name: {
    flex: 1,
    borderRightWidth: 1,
    borderRightColor: '#999999',
  },
  points: {
    width: '28%',
    textAlign: 'center',
  },
  message: {
    padding: 20,
    color: '#333333',
    fontSize: 16,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
  },
  retryButton: {
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#444444',
  },
  retryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomNavigation: {
    marginTop: 16,
    marginHorizontal: -20,
  },
});
