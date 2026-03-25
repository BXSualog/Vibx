import React, { useEffect } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  withRepeat, 
  withTiming, 
  interpolate,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

interface MicButtonProps {
  isListening: boolean;
  onPressIn: () => void;
  onPressOut: () => void;
}

const Ripple = ({ delay, isListening }: { delay: number; isListening: boolean }) => {
  const { Colors } = useTheme();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    if (isListening) {
      scale.value = withDelay(
        delay,
        withRepeat(withTiming(2.5, { duration: 2000 }), -1, false)
      );
      opacity.value = withDelay(
        delay,
        withRepeat(withTiming(0, { duration: 2000 }), -1, false)
      );
    } else {
      scale.value = withTiming(1);
      opacity.value = withTiming(0);
    }
  }, [isListening]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View 
      style={[
        styles.ripple, 
        { borderColor: Colors.primaryLight }, 
        animatedStyle
      ]} 
    />
  );
};

export function MicButton({ isListening, onPressIn, onPressOut }: MicButtonProps) {
  const { Colors, Gradients } = useTheme();
  
  const scale = useSharedValue(1);

  useEffect(() => {
    if (isListening) {
      scale.value = withSpring(1.2, { damping: 10, stiffness: 100 });
    } else {
      scale.value = withSpring(1);
    }
  }, [isListening]);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    shadowOpacity: interpolate(scale.value, [1, 1.2], [0.4, 0.9]),
    shadowRadius: interpolate(scale.value, [1, 1.2], [12, 25]),
  }));

  return (
    <View style={styles.container}>
      {/* Ripple Rings */}
      <Ripple delay={0} isListening={isListening} />
      <Ripple delay={600} isListening={isListening} />
      <Ripple delay={1200} isListening={isListening} />

      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={({ pressed }) => [
          styles.pressable,
          pressed && styles.pressed
        ]}
      >
        <Animated.View style={[styles.buttonWrapper, animatedButtonStyle]}>
          <LinearGradient
            colors={isListening ? [Colors.accentPink, Colors.primary] : Gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            <Ionicons name="mic" size={42} color="#FFFFFF" />
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 200,
    height: 200,
  },
  pressable: {
    zIndex: 10,
  },
  buttonWrapper: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'transparent',
    shadowColor: '#7B2FBE',
    shadowOffset: { width: 0, height: 10 },
    elevation: 15,
  },
  gradient: {
    width: '100%',
    height: '100%',
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.95,
  },
  ripple: {
    position: 'absolute',
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 1.5,
    zIndex: 1,
  },
});
