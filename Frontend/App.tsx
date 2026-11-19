import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import HomeScreen from './src/screens/HomeScreen';
import LandingScreen from './src/screens/LandingScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DailyFindScreen from './src/screens/DailyFindScreen';
import { ExpoDailyFindCamera } from './src/data/ExpoDailyFindCamera';
import { SupabaseDailyChallengeFunctions } from './src/data/SupabaseDailyChallengeFunctions';
import { signInWithEmailAndPassword } from './src/data/SupabaseSignIn';
import { supabase } from './src/data/supabase';
import { captureDailyFindPhoto } from './src/services/captureDailyFindPhoto';
import { DailyFindPhotoStore } from './src/services/DailyFindPhotoStore';
import { FindingJourneyService } from './src/services/FindingJourneyService';
import { SupabaseFindingJourneyLandmarks } from './src/data/SupabaseFindingJourneyLandmarks';
import { SupabaseFindingJourneyAwarder } from './src/data/SupabaseFindingJourneyAwarder';
import { LocalFindingJourneyRepository } from './src/data/LocalFindingJourneyRepository';
import FindingJourneyScreen from './src/screens/FindingJourneyScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import LogbookScreen from './src/screens/LogbookScreen';
import { SupabaseFoundLocations } from './src/data/SupabaseFoundLocations';
import { SupabaseWeeklyLeaderboardFunctions } from './src/data/SupabaseWeeklyLeaderboardFunctions';
import { WeeklyLeaderboardService } from './src/services/WeeklyLeaderboardService';
import { SupabaseUserProfileRepository } from './src/data/SupabaseUserProfileRepository';
import { ProfileService } from './src/services/ProfileService';

const dailyFindCamera = new ExpoDailyFindCamera();
const dailyFindPhotoStore = new DailyFindPhotoStore();
const dailyChallengeFunctions = new SupabaseDailyChallengeFunctions(supabase);
const foundLocations = new SupabaseFoundLocations(supabase);
const findingJourneyService = new FindingJourneyService({
  landmarks: new SupabaseFindingJourneyLandmarks(supabase),
  journeys: new LocalFindingJourneyRepository(),
  awards: new SupabaseFindingJourneyAwarder(supabase),
});
const weeklyLeaderboardService = new WeeklyLeaderboardService(
  new SupabaseWeeklyLeaderboardFunctions(supabase),
);
const profileService = new ProfileService(new SupabaseUserProfileRepository(supabase));

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'login' | 'landing' | 'profile' | 'daily-find' | 'finding-journey' | 'leaderboard' | 'logbook'
  >('login');
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const loadFoundLocations = useCallback(() => foundLocations.load(), []);

  const handleSignIn = async (email: string, password: string) => {
    setIsSigningIn(true);
    setSignInError(null);
    try {
      await signInWithEmailAndPassword(supabase, email, password);
      setCurrentScreen('landing');
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'android') {
      void NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  return (
    <>
      {currentScreen === 'login' ? (
        <HomeScreen onSignIn={handleSignIn} errorMessage={signInError} isSigningIn={isSigningIn} />
      ) : currentScreen === 'leaderboard' ? (
        <LeaderboardScreen
          leaderboardReader={weeklyLeaderboardService}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : currentScreen === 'logbook' ? (
        <LogbookScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
          loadFoundLocations={loadFoundLocations}
        />
      ) : currentScreen === 'profile' ? (
        <ProfileScreen
          profileReader={profileService}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : currentScreen === 'daily-find' ? (
        <DailyFindScreen
          onStartChallenge={() => dailyChallengeFunctions.start()}
          onCheckChallenge={(coordinates) => dailyChallengeFunctions.check(coordinates)}
          onOpenCamera={async () => {
            const result = await captureDailyFindPhoto(dailyFindCamera);
            if (result.status === 'captured') {
              dailyFindPhotoStore.save(result.uri);
            }
            dailyFindPhotoStore.logPhotoPresence();
            return result;
          }}
          onPhotoSubmitted={(photo, elapsedSeconds) => {
            // TODO: Validate this photo against the Daily Find in the database before awarding success.
            console.log('Daily Find photo submitted:', {
              photo: dailyFindPhotoStore.getPhoto() ?? photo,
              elapsedSeconds,
            });
          }}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : currentScreen === 'finding-journey' ? (
        <FindingJourneyScreen
          journeyService={findingJourneyService}
          onOpenCamera={() => captureDailyFindPhoto(dailyFindCamera)}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : (
        <LandingScreen
          onOpenDailyFind={() => setCurrentScreen('daily-find')}
          onOpenFindingJourney={() => setCurrentScreen('finding-journey')}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      )}
      <StatusBar style="auto" />
    </>
  );
}
