import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';

import { RootNavigator } from './src/navigation/RootNavigator';
import { PlayerProvider, PlayerContext } from './src/navigation/PlayerContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { LogBox } from 'react-native';

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { isPlayerReady } = React.useContext(PlayerContext);
  const { Colors, isDarkMode } = useTheme();
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    if (isPlayerReady) {
      setAppIsReady(true);
      SplashScreen.hideAsync();
    }
  }, [isPlayerReady]);

  if (!appIsReady) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: Colors.background }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const navTheme = {
    dark: isDarkMode,
    colors: {
      primary: Colors.primary,
      background: Colors.background,
      card: Colors.surface,
      text: Colors.text,
      border: Colors.border,
      notification: Colors.accent,
    },
    fonts: DefaultTheme.fonts,
  };

  return (
    <>
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      <NavigationContainer theme={navTheme}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PlayerProvider>
          <AppContent />
        </PlayerProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
