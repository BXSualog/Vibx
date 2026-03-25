import React, { useContext } from 'react';
import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

import { HomeScreen } from '../screens/HomeScreen';
import { LibraryScreen } from '../screens/LibraryScreen';
import { VyzeScreen } from '../screens/VyzeScreen';
import { SettingsScreen } from '../screens/SettingsScreen';

import { MiniPlayer } from '../components/MiniPlayer';
import { PlayerContext } from './PlayerContext';
import { useProgress } from '../hooks/useProgress';

const Tab = createBottomTabNavigator();

// Create a separate component that subscribes to PlayerContext for progress updates
// This prevents the entire TabNavigator from re-rendering every time the song position updates
const MemoizedMiniPlayer = React.memo(({ navigation, Colors }: any) => {
  const { currentSong, isPlaying, togglePlayPause, skipNext, skipPrev } =
    useContext(PlayerContext);
  const { position, duration } = useProgress();
  
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  if (!currentSong) return null;

  const progress = duration > 0 ? position / duration : 0;

  return (
    <View style={styles.miniPlayerContainer}>
      <MiniPlayer
        song={currentSong}
        isPlaying={isPlaying}
        onPlayPause={togglePlayPause}
        onNext={skipNext}
        onPrev={skipPrev}
        progress={progress}
        onPress={() => navigation.navigate('PlayerModal')}
      />
    </View>
  );
});

export function TabNavigator({ navigation }: any) {
  const { Colors } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  const TabBarIcon = React.useCallback(({ name, color, focused }: any) => (
    <View style={styles.iconContainer}>
      <Ionicons name={name as any} size={24} color={color} />
      {focused && <View style={[styles.activeDot, { backgroundColor: color }]} />}
    </View>
  ), [styles]);

  return (
    <View style={styles.container}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: Colors.primaryLight,
          tabBarInactiveTintColor: Colors.subtext,
          tabBarShowLabel: false,
          freezeOnBlur: true,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarIcon: (props) => <TabBarIcon name={props.focused ? 'home' : 'home-outline'} {...props} />,
          }}
        />
        <Tab.Screen
          name="Library"
          component={LibraryScreen}
          options={{
            tabBarIcon: (props) => <TabBarIcon name={props.focused ? 'library' : 'library-outline'} {...props} />,
          }}
        />
        <Tab.Screen
          name="Vyze"
          component={VyzeScreen}
          options={{
            tabBarIcon: (props) => <TabBarIcon name={props.focused ? 'planet' : 'planet-outline'} {...props} />,
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            tabBarIcon: (props) => <TabBarIcon name={props.focused ? 'settings' : 'settings-outline'} {...props} />,
          }}
        />
      </Tab.Navigator>

      {/* Floating MiniPlayer above tabs - Isolated subscription */}
      <MemoizedMiniPlayer navigation={navigation} Colors={Colors} />
    </View>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  tabBar: {
    backgroundColor: Colors.overlay || 'rgba(13, 13, 21, 0.95)',
    borderTopWidth: 0,
    elevation: 0,
    height: Platform.OS === 'ios' ? 110 : 100,
    paddingTop: 10,
    paddingBottom: 30,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
    width: 40,
  },
  activeDot: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  miniPlayerContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 110 : 100,
    left: 0,
    right: 0,
  },
});
