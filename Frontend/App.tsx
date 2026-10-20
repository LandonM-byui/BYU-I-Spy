import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import HomeScreen from './src/screens/HomeScreen';
import LandingScreen from './src/screens/LandingScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import DailyFindScreen from './src/screens/DailyFindScreen';
import { ExpoDailyFindCamera } from './src/data/ExpoDailyFindCamera';
import { SupabaseHelloWorldFunction } from './src/data/SupabaseHelloWorldFunction';
import { supabase } from './src/data/supabase';
import { captureDailyFindPhoto } from './src/services/captureDailyFindPhoto';
import { DailyFindPhotoStore } from './src/services/DailyFindPhotoStore';
import { invokeHelloWorld } from './src/services/invokeHelloWorld';
import FindingJourneyScreen from './src/screens/FindingJourneyScreen';
import LeaderboardScreen from './src/screens/LeaderboardScreen';
import LogbookScreen from './src/screens/LogbookScreen';

const dailyFindCamera = new ExpoDailyFindCamera();
const dailyFindPhotoStore = new DailyFindPhotoStore();
const helloWorldFunction = new SupabaseHelloWorldFunction(supabase);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'login' | 'landing' | 'profile' | 'daily-find' | 'finding-journey' | 'leaderboard' | 'logbook'
  >('login');

  const openLandingAndTestSupabase = async () => {
    setCurrentScreen('landing');

    try {
      const result = await invokeHelloWorld(helloWorldFunction);
      console.log('Supabase helloworld response:', result);
    } catch (error) {
      console.error('Supabase helloworld error:', error);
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
        <HomeScreen onOpenLanding={openLandingAndTestSupabase} />
        //<HomeScreen onOpenLanding={() => setCurrentScreen('landing')} />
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
