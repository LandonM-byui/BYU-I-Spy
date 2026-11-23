import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import NavigationBar from '../components/NavigationBar';
import type { CurrentProfileReader, UserProfile } from '../domain/UserProfile';

type ProfileScreenProps = {
  profileReader: CurrentProfileReader;
  onNavigateHome?: () => void;
  onNavigateProfile?: () => void;
  onNavigateLeaderboard?: () => void;
  onNavigateLogbook?: () => void;
  onSignOut?: () => void;
  isSigningOut?: boolean;
};

export default function ProfileScreen({
  profileReader,
  onNavigateHome,
  onNavigateProfile,
  onNavigateLeaderboard,
  onNavigateLogbook,
  onSignOut,
  isSigningOut,
}: ProfileScreenProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const loadProfile = async () => {
    setIsLoading(true);
    setHasError(false);
    try {
      const currentProfile = await profileReader.loadCurrentProfile();
      if (!currentProfile) {
        setHasError(true);
        return;
      }
      setProfile(currentProfile);
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProfile();
    // App unmounts this screen when navigating away, so reopening fetches fresh profile values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileReader]);

  return (
    <View style={styles.screen}>
      <View style={styles.profileCard}>
        {isLoading ? (
          <Text accessibilityRole="progressbar" style={styles.message}>Loading profile...</Text>
        ) : hasError || !profile ? (
          <View style={styles.errorContainer}>
            <Text accessibilityRole="alert" style={styles.message}>Could not load your profile.</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void loadProfile()}
              style={styles.retryButton}
            >
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View accessibilityLabel="Profile picture placeholder" style={styles.avatar}>
              <View style={styles.avatarHead} />
              <View style={styles.avatarBody} />
            </View>

            <View style={styles.details}>
              <Text style={styles.displayName}>{profile.displayName}</Text>
              <Text style={styles.handle}>{profile.username}</Text>
              <Text style={styles.stat}>Current Points: {profile.weeklyPoints}</Text>
              <Text style={styles.stat}>Overall Score: {profile.allTimePoints}</Text>
            </View>
          </>
        )}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Log Out"
        disabled={isSigningOut}
        onPress={onSignOut}
        style={styles.signOutButton}
      >
        <Text style={styles.signOutText}>{isSigningOut ? 'Logging Out…' : 'Log Out'}</Text>
      </Pressable>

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
  displayName: {
    color: '#333333',
    fontSize: 20,
    fontWeight: '600',
  },
  handle: {
    marginTop: -8,
    color: '#555555',
    fontSize: 15,
  },
  stat: {
    color: '#444444',
    fontSize: 16,
  },
  message: {
    flex: 1,
    padding: 20,
    color: '#333333',
    fontSize: 16,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  errorContainer: {
    flex: 1,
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
    marginTop: 'auto',
    marginHorizontal: -20,
  },
  signOutButton: {
    alignSelf: 'center',
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#444444',
  },
  signOutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
