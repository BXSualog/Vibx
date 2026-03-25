import React from 'react';
import { createStackNavigator, TransitionPresets } from '@react-navigation/stack';
import { TabNavigator } from './TabNavigator';
import { PlayerScreen } from '../screens/PlayerScreen';
import { QueueScreen } from '../screens/QueueScreen';
import { PlaylistDetailScreen } from '../screens/PlaylistDetailScreen';
import { useTheme } from '../theme/ThemeContext';

const Stack = createStackNavigator();

export function RootNavigator() {
  const { Colors } = useTheme();

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen
        name="PlayerModal"
        component={PlayerScreen}
        options={{
          presentation: 'modal',
          ...TransitionPresets.ModalSlideFromBottomIOS,
          gestureEnabled: true,
          gestureDirection: 'vertical',
        }}
      />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
      <Stack.Screen 
        name="Queue" 
        component={QueueScreen} 
        options={{
          presentation: 'transparentModal',
          animation: 'none',
          headerShown: false,
          cardStyle: { backgroundColor: 'transparent' },
        } as any}
      />
    </Stack.Navigator>
  );
}
