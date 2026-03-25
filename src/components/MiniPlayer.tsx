import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Song } from '../services/audioService';
import { getSongArt, DEFAULT_ART } from '../constants/Assets';

interface MiniPlayerProps {
  song: Song;
  isPlaying: boolean;
  onPlayPause: () => void;
  onNext: () => void;
  onPrev: () => void;
  onPress: () => void;
  progress: number; // 0–1
}


export function MiniPlayer({ song, isPlaying, onPlayPause, onNext, onPrev, onPress, progress }: MiniPlayerProps) {
  const { Colors, Gradients, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  const pressAnim = useRef(new Animated.Value(1)).current;

  const pressIn = () =>
    Animated.spring(pressAnim, { toValue: 0.97, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(pressAnim, { toValue: 1, useNativeDriver: true }).start();

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: pressAnim }] }]}>
      {/* Progress bar at top */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(1, progress)) * 100}%` }]} />
      </View>

      <TouchableOpacity
        style={styles.inner}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        activeOpacity={1}
      >
        {/* Art */}
        <Image
          source={getSongArt(song)}
          style={styles.art}
          defaultSource={DEFAULT_ART}
        />

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {song.title}
          </Text>
          <Text style={styles.artist} numberOfLines={1}>
            {song.artist}
          </Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={onPrev} style={styles.controlBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="play-skip-back" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onPlayPause} style={styles.playBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={28} color={Colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={onNext} style={styles.controlBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="play-skip-forward" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    backgroundColor: Colors.glassBackground || 'rgba(26, 26, 46, 0.97)',
    borderTopWidth: 1,
    borderTopColor: Colors.glassBorder || 'rgba(123, 47, 190, 0.3)',
    borderLeftWidth: 0,
    borderRightWidth: 0,
    overflow: 'hidden',
    shadowColor: '#7B2FBE',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  progressTrack: {
    height: 2,
    backgroundColor: Colors.surfaceLight,
  },
  progressFill: {
    height: 2,
    backgroundColor: Colors.primary,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  art: {
    width: 46,
    height: 46,
    borderRadius: Radius.sm,
    backgroundColor: Colors.surface,
  },
  info: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  controlBtn: {
    padding: Spacing.sm,
  },
  playBtn: {
    padding: Spacing.sm,
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
