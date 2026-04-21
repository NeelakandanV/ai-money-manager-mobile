import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import DashboardScreen from './screens/DashboardScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Simple navigation handler
  const navigateTo = (screen) => setCurrentScreen(screen);

  const handleLogin = (userData) => {
    setUser(userData);
    setIsLoggedIn(true);
    navigateTo('dashboard');
  };

  const handleSignup = (userData) => {
    handleLogin(userData);
  };

  const handleLogout = () => {
    setUser(null);
    setIsLoggedIn(false);
    navigateTo('login');
  };

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {currentScreen === 'login' && (
        <LoginScreen 
          onLogin={handleLogin} 
          onNavigateToSignup={() => navigateTo('signup')} 
        />
      )}
      {currentScreen === 'signup' && (
        <SignupScreen 
          onSignup={handleSignup} 
          onNavigateToLogin={() => navigateTo('login')} 
        />
      )}
      {currentScreen === 'dashboard' && <DashboardScreen user={user} onLogout={handleLogout} />}
    </SafeAreaProvider>
  );
}
