import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import HomeScreen from './src/screens/HomeScreen';
import LandingScreen from './src/screens/LandingScreen';
import ProfileScreen from './src/screens/ProfileScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<'login' | 'landing' | 'profile'>('login');

  useEffect(() => {
    if (Platform.OS === 'android') {
      void NavigationBar.setVisibilityAsync('hidden');
    }
  }, []);

  return (
    <>
      {currentScreen === 'login' ? (
        <HomeScreen onOpenLanding={() => setCurrentScreen('landing')} />
      ) : currentScreen === 'profile' ? (
        <ProfileScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      ) : (
        <LandingScreen
          onNavigateHome={() => setCurrentScreen('landing')}
          onNavigateProfile={() => setCurrentScreen('profile')}
        />
      )}
      <StatusBar style="auto" />
    </>
  );
}
