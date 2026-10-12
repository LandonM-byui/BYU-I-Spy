import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import HomeScreen from './src/screens/HomeScreen';
import LandingScreen from './src/screens/LandingScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DailyFindScreen from './src/screens/DailyFindScreen';
import { ExpoDailyFindCamera } from './src/data/ExpoDailyFindCamera';
import { captureDailyFindPhoto } from './src/services/captureDailyFindPhoto';
import FindingJourneyScreen from './src/screens/FindingJourneyScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import LogbookScreen from './src/screens/LogbookScreen';

const dailyFindCamera = new ExpoDailyFindCamera();

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'login' | 'landing' | 'profile' | 'daily-find' | 'finding-journey' | 'leaderboard' | 'logbook'
  >('login');

  useEffect(() => {
    if (Platform.OS === 'android') {
      void NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  return (
    <>
      {currentScreen === 'login' ? (
        <HomeScreen onOpenLanding={() => setCurrentScreen('landing')} />
      ) : currentScreen === 'leaderboard' ? (
        <LeaderboardScreen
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
        />
      ) : currentScreen === 'profile' ? (
        <ProfileScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : currentScreen === 'daily-find' ? (
        <DailyFindScreen
          onOpenCamera={() => captureDailyFindPhoto(dailyFindCamera)}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
          onNavigateLeaderboard={() => setCurrentScreen('leaderboard')}
          onNavigateLogbook={() => setCurrentScreen('logbook')}
        />
      ) : currentScreen === 'finding-journey' ? (
        <FindingJourneyScreen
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
