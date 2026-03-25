import React, { createContext, useContext, useState, useEffect } from 'react';
import { Appearance } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors, lightGradients, darkGradients, lightShadows, darkShadows, ACCENT_PRESETS, AccentKey } from './index';

export type ThemeColors = typeof darkColors;
export type ThemeGradients = typeof darkGradients | typeof lightGradients;

export interface ThemeContextType {
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  Colors: ThemeColors;
  Gradients: ThemeGradients;
  Shadow: typeof darkShadows;
  accentKey: AccentKey;
  setAccentKey: (key: AccentKey) => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  isDarkMode: true,
  toggleDarkMode: () => {},
  Colors: darkColors,
  Gradients: darkGradients as ThemeGradients,
  Shadow: darkShadows,
  accentKey: 'purple',
  setAccentKey: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [accentKey, setAccentKeyInternal] = useState<AccentKey>('purple');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Load themes and accents
    Promise.all([
      AsyncStorage.getItem('@theme_mode'),
      AsyncStorage.getItem('@accent_key')
    ]).then(([themeVal, accentVal]) => {
      if (themeVal) setIsDarkMode(themeVal === 'dark');
      else {
        const colorScheme = Appearance.getColorScheme();
        setIsDarkMode(colorScheme === 'dark');
      }
      
      if (accentVal && Object.keys(ACCENT_PRESETS).includes(accentVal)) {
        setAccentKeyInternal(accentVal as AccentKey);
      }
      
      setIsReady(true);
    });
  }, []);

  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const newMode = !prev;
      AsyncStorage.setItem('@theme_mode', newMode ? 'dark' : 'light');
      return newMode;
    });
  };

  const setAccentKey = (key: AccentKey) => {
    setAccentKeyInternal(key);
    AsyncStorage.setItem('@accent_key', key);
  };

  if (!isReady) return null;

  const baseColors = isDarkMode ? darkColors : lightColors;
  const baseGradients = isDarkMode ? darkGradients : lightGradients;
  const currentShadows = isDarkMode ? darkShadows : lightShadows;

  const accent = ACCENT_PRESETS[accentKey];
  
  const currentColors = {
    ...baseColors,
    primary: accent.primary,
    primaryLight: accent.primaryLight,
  };

  const currentGradients = {
    ...baseGradients,
    primary: accent.gradient,
  };

  return (
    <ThemeContext.Provider
      value={{
        isDarkMode,
        toggleDarkMode,
        Colors: currentColors,
        Gradients: currentGradients as any as ThemeGradients,
        Shadow: currentShadows,
        accentKey,
        setAccentKey,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
