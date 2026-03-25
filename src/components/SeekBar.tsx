import React, { useRef, useContext } from 'react';
import { View, Text, StyleSheet, PanResponder } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { formatMs } from '../utils/formatTime';
import { useProgress } from '../hooks/useProgress';

interface SeekBarProps {
  onSeek: (ms: number) => void;
}

export function SeekBar({ onSeek }: SeekBarProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  const { position, duration } = useProgress();
  const barWidth = useRef(0);
  const isDragging = useRef(false);
  const dragPosition = useRef(0);
  const durationRef = useRef(duration);

  // Keep ref up to date for PanResponder callback
  durationRef.current = duration;

  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (e) => {
        isDragging.current = true;
        const x = e.nativeEvent.locationX;
        const ratio = Math.max(0, Math.min(1, x / barWidth.current));
        dragPosition.current = ratio;
      },
      onPanResponderMove: (e) => {
        const x = e.nativeEvent.locationX;
        const ratio = Math.max(0, Math.min(1, x / barWidth.current));
        dragPosition.current = ratio;
      },
      onPanResponderRelease: () => {
        isDragging.current = false;
        // Seek requires milliseconds, not pixels! Calculate target time from duration.
        onSeek(dragPosition.current * durationRef.current);
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      <View
        style={styles.track}
        onLayout={(e) => (barWidth.current = e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={styles.trackBg} />
        <View style={[styles.fill, { width: `${progress * 100}%` }]}>
          <LinearGradient
             colors={[Colors.primary, Colors.accent]}
             start={{ x: 0, y: 0 }}
             end={{ x: 1, y: 0 }}
             style={[StyleSheet.absoluteFill, { borderRadius: Radius.pill }]}
          />
        </View>
        <View style={[styles.thumb, { left: `${progress * 100}%` as any }]}>
           <View style={styles.thumbInner} />
        </View>
      </View>
      <View style={styles.labels}>
        <Text style={styles.timeText}>{formatMs(position)}</Text>
        <Text style={styles.timeText}>{formatMs(duration)}</Text>
      </View>
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  track: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  trackBg: {
    height: 4,
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.pill,
    position: 'absolute',
    left: 0,
    right: 0,
  },
  fill: {
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
    position: 'absolute',
    left: 0,
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    position: 'absolute',
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.text,
    shadowColor: Colors.text,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.xs,
  },
  timeText: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
});
