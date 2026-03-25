import React, { useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Spacing } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { RepeatMode } from '../hooks/usePlayer';

interface PlayerControlsProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  shuffle: boolean;
  onToggleShuffle: () => void;
  repeat: RepeatMode;
  onCycleRepeat: () => void;
}

function AnimatedButton({ onPress, children, style }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    // Guarantee a visual "bump" even on a 1ms lightning-fast tap
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.85, duration: 40, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 5, tension: 300, useNativeDriver: true })
    ]).start();
    
    // Execute instantly
    if (onPress) onPress();
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.6}
      delayPressIn={0}
      hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }} // Extra touch radius for sloppy quick taps
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </TouchableOpacity>
  );
}

export function PlayerControls({
  isPlaying,
  onPlayPause,
  onNext,
  onPrev,
  shuffle,
  onToggleShuffle,
  repeat,
  onCycleRepeat,
}: PlayerControlsProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);

  const repeatIcon =
    repeat === 'one' ? 'repeat-outline' : repeat === 'all' ? 'repeat' : 'repeat';
  const repeatColor =
    repeat === 'none' ? Colors.subtext : Colors.accent;

  return (
    <View style={styles.container}>
      {/* Shuffle */}
      <View style={styles.secondaryBtnBg}>
        <AnimatedButton onPress={onToggleShuffle}>
          <Ionicons
            name="shuffle"
            size={20}
            color={shuffle ? Colors.accent : Colors.subtext}
          />
        </AnimatedButton>
      </View>

      {/* Prev */}
      <AnimatedButton onPress={onPrev}>
        <Ionicons name="play-skip-back" size={30} color={Colors.text} />
      </AnimatedButton>

      {/* Play/Pause */}
      <AnimatedButton onPress={onPlayPause} style={styles.playBtn}>
        <LinearGradient
          colors={[Colors.primary, Colors.accent]}
          style={styles.playBtnGradient}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={36}
            color={Colors.text}
          />
        </LinearGradient>
      </AnimatedButton>

      {/* Next */}
      <AnimatedButton onPress={onNext}>
        <Ionicons name="play-skip-forward" size={30} color={Colors.text} />
      </AnimatedButton>

      {/* Repeat */}
      <View style={styles.secondaryBtnBg}>
        <AnimatedButton onPress={onCycleRepeat}>
          <View>
            <Ionicons name={repeatIcon} size={20} color={repeatColor} />
            {repeat === 'one' && (
              <View style={styles.oneDot} />
            )}
          </View>
        </AnimatedButton>
      </View>
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: 15, // Pushed seek bar and hearts closer
    paddingBottom: Spacing.xl,
  },
  playBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 15,
    elevation: 12,
  },
  playBtnGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  oneDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
});
