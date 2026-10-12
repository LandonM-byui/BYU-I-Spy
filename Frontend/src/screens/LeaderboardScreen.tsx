import { StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';

type LeaderboardScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

const ranks = [1, 2, 3, 4, 5, 6];

export default function LeaderboardScreen({
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
}: LeaderboardScreenProps) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Leaderboards</Text>
      <View accessibilityLabel="Leaderboard" style={styles.table}>
        <View style={[styles.row, styles.headerRow]}>
          <Text style={[styles.cell, styles.rank]}>#</Text>
          <Text style={[styles.cell, styles.name]}>Name</Text>
          <Text style={[styles.cell, styles.points]}>Points</Text>
        </View>
        {ranks.map((rank) => (
          <View key={rank} style={styles.row}>
            <Text style={[styles.cell, styles.rank]}>{rank}</Text>
            <Text style={[styles.cell, styles.name]}>—</Text>
            <Text style={[styles.cell, styles.points]}>—</Text>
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
  bottomNavigation: {
    marginTop: 16,
    marginHorizontal: -20,
  },
});
