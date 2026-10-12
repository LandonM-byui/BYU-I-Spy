import { StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';

type ProfileScreenProps = {
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
};

export default function ProfileScreen({ onNavigateHome, onNavigateProfile, onNavigateLeaderboard, onNavigateLogbook }: ProfileScreenProps) {
  return (
    <View style={styles.screen}>
      <View style={styles.profileCard}>
        <View accessibilityLabel="Profile picture placeholder" style={styles.avatar}>
          <View style={styles.avatarHead} />
          <View style={styles.avatarBody} />
        </View>

        <View style={styles.details}>
          <Text style={styles.username}>Username</Text>
          <Text style={styles.stat}>Current Points: —</Text>
          <Text style={styles.stat}>Overall Score: —</Text>
          <Text style={styles.found}>Total Found: — / —</Text>
        </View>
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
    paddingTop: '8%',
  },
  profileCard: {
    minHeight: 220,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 8,
    backgroundColor: '#e3e3e3',
  },
  avatar: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 44,
    backgroundColor: '#f2f2f2',
  },
  avatarHead: {
    width: 22,
    height: 22,
    borderWidth: 2,
    borderColor: '#777777',
    borderRadius: 11,
  },
  avatarBody: {
    width: 42,
    height: 22,
    marginTop: 3,
    borderWidth: 2,
    borderColor: '#777777',
    borderBottomWidth: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  details: {
    flex: 1,
    gap: 12,
  },
  username: {
    color: '#333333',
    fontSize: 20,
    fontWeight: '600',
  },
  stat: {
    color: '#444444',
    fontSize: 16,
  },
  found: {
    marginTop: 6,
    color: '#333333',
    fontSize: 18,
    fontWeight: '600',
  },
  bottomNavigation: {
    marginTop: 'auto',
    marginHorizontal: -20,
  },
});
