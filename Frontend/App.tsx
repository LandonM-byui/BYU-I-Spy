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
import { invokeHelloWorld } from './src/services/invokeHelloWorld';
import FindingJourneyScreen from './src/screens/FindingJourneyScreen';

const dailyFindCamera = new ExpoDailyFindCamera();
const helloWorldFunction = new SupabaseHelloWorldFunction(supabase);

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<
    'login' | 'landing' | 'profile' | 'daily-find' | 'finding-journey'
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
      ) : currentScreen === 'profile' ? (
        <ProfileScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      ) : currentScreen === 'daily-find' ? (
        <DailyFindScreen
          onOpenCamera={() => captureDailyFindPhoto(dailyFindCamera)}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      ) : currentScreen === 'finding-journey' ? (
        <FindingJourneyScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      ) : (
        <LandingScreen
          onOpenDailyFind={() => setCurrentScreen('daily-find')}
          onOpenFindingJourney={() => setCurrentScreen('finding-journey')}
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      )}
      <StatusBar style="auto" />
    </>
  );
}
