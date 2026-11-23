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
import { SupabaseAuthRepository } from './src/data/SupabaseAuthRepository';
import { AuthService } from './src/services/AuthService';
import type { SignUpDetails } from './src/domain/AuthRepository';
import SignUpModal from './src/components/SignUpModal';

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
const authService = new AuthService(new SupabaseAuthRepository(supabase));

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'login' | 'landing' | 'profile' | 'daily-find' | 'finding-journey' | 'leaderboard' | 'logbook'
  >('login');
  const [signInError, setSignInError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [isSignUpOpen, setIsSignUpOpen] = useState(false);
  const [signUpError, setSignUpError] = useState<string | null>(null);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const loadFoundLocations = useCallback(() => foundLocations.load(), []);

  const handleSignIn = async (email: string, password: string) => {
    setIsSigningIn(true);
    setSignInError(null);
    try {
      await authService.signIn(email, password);
      setCurrentScreen('landing');
    } catch (error) {
      setSignInError(error instanceof Error ? error.message : 'Sign in failed. Please try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignUp = async (details: SignUpDetails) => {
    setIsSigningUp(true);
    setSignUpError(null);
    try {
      const result = await authService.signUp(details);
      setIsSignUpOpen(false);
      if (result.hasSession) {
        setCurrentScreen('landing');
      } else {
        setSignInError('Account created. Check your email to confirm it, then log in.');
      }
    } catch (error) {
      setSignUpError(error instanceof Error ? error.message : 'Account creation failed. Please try again.');
    } finally {
      setIsSigningUp(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await authService.signOut();
      setCurrentScreen('login');
      setSignInError(null);
    } finally {
      setIsSigningOut(false);
    }
  };

  useEffect(() => {
    if (Platform.OS === 'android') {
      void NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    void authService.restoreSession()
      .then((account) => {
        if (isMounted && account) setCurrentScreen('landing');
      })
      .catch((error) => {
        if (isMounted) {
          setSignInError(error instanceof Error ? error.message : 'Could not restore your session.');
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      {currentScreen === 'login' ? (
        <HomeScreen
          onSignIn={handleSignIn}
          onOpenSignUp={() => {
            setSignInError(null);
            setSignUpError(null);
            setIsSignUpOpen(true);
          }}
          errorMessage={signInError}
          isSigningIn={isSigningIn}
        />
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
          onSignOut={() => void handleSignOut()}
          isSigningOut={isSigningOut}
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
      <SignUpModal
        visible={isSignUpOpen}
        onClose={() => setIsSignUpOpen(false)}
        onSignUp={(details) => void handleSignUp(details)}
        errorMessage={signUpError}
        isSigningUp={isSigningUp}
      />
      <StatusBar style="auto" />
    </>
  );
}
