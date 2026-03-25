import React, { useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { PlayerContext } from '../navigation/PlayerContext';
import { getSongArt, DEFAULT_ART } from '../constants/Assets';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import DraggableFlatList, { RenderItemParams } from 'react-native-draggable-flatlist';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const SNAP_START = SCREEN_HEIGHT * 0.5;
const SNAP_TOP = SCREEN_HEIGHT * 0.1;

export function QueueScreen({ navigation }: any) {
  const { queue, currentSong, isPlaying, playSong, reorderQueue } = useContext(PlayerContext);
  const { Colors, Gradients } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const contextY = useSharedValue(0);
  const backdropOpacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(SNAP_START, { damping: 20, stiffness: 200, mass: 0.8 });
    backdropOpacity.value = withTiming(1, { duration: 300 });

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      closeSheet();
      return true;
    });
    return () => backHandler.remove();
  }, []);

  const closeSheet = () => {
    backdropOpacity.value = withTiming(0, { duration: 250 });
    translateY.value = withTiming(SCREEN_HEIGHT, { duration: 250 }, () => {
      runOnJS(navigation.goBack)();
    });
  };

  const handlePlaySong = (item: any, queueCopy: any) => {
    playSong(item, queueCopy);
    closeSheet();
  };

  const pan = Gesture.Pan()
    .onStart(() => {
      contextY.value = translateY.value;
    })
    .onUpdate((event) => {
      let nextY = contextY.value + event.translationY;
      if (nextY < SNAP_TOP) {
        nextY = SNAP_TOP + (nextY - SNAP_TOP) * 0.3; // rubber banding
      }
      translateY.value = nextY;
    })
    .onEnd((event) => {
      if (event.velocityY > 1000 || translateY.value > SCREEN_HEIGHT * 0.75) {
        runOnJS(closeSheet)();
      } else if (translateY.value < SCREEN_HEIGHT * 0.3 || event.velocityY < -500) {
        translateY.value = withSpring(SNAP_TOP, { damping: 24, stiffness: 200 });
      } else {
        translateY.value = withSpring(SNAP_START, { damping: 20, stiffness: 200 });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });
  
  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: backdropOpacity.value,
    };
  });

  const renderTrackItem = ({ item, drag, isActive: isDragging }: RenderItemParams<any>) => {
    const isActive = currentSong?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.trackItem, 
          isActive && styles.trackItemActive,
          isDragging && { backgroundColor: 'rgba(255, 255, 255, 0.1)', transform: [{ scale: 1.02 }], elevation: 5 }
        ]}
        onPress={() => handlePlaySong(item, queue)}
        onLongPress={drag}
        delayLongPress={150}
        activeOpacity={0.9}
      >
        <Image 
          source={getSongArt(item)} 
          style={styles.miniArt} 
          defaultSource={DEFAULT_ART}
        />
        
        <View style={styles.trackInfo}>
          <Text 
            style={[styles.trackTitle, isActive && { color: Colors.primary }]} 
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {item.artist}
          </Text>
        </View>

        {isActive && isPlaying && (
          <View style={styles.playingIndicator}>
            <View style={[styles.bar, { height: 12 }]} />
            <View style={[styles.bar, { height: 18 }]} />
            <View style={[styles.bar, { height: 14 }]} />
          </View>
        )}

        {!isActive && (
          <TouchableOpacity onPressIn={drag} hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}>
            <Ionicons name="reorder-two-outline" size={24} color={isDragging ? Colors.primary : Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.backdrop, backdropStyle]}>
        <TouchableOpacity style={styles.backdropTouch} onPress={closeSheet} activeOpacity={1} />
      </Animated.View>

      <Animated.View style={[styles.sheet, animatedStyle]}>
        <LinearGradient
          colors={['#1c1c28', Colors.background]}
          style={styles.sheetGradient}
        />
        
        <GestureDetector gesture={pan}>
          <View style={styles.headerArea}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <Text style={styles.headerTitle}>UP NEXT</Text>
              <TouchableOpacity onPress={closeSheet} style={styles.closeBtn}>
                <Ionicons name="close-circle" size={24} color={Colors.subtext} />
              </TouchableOpacity>
            </View>
          </View>
        </GestureDetector>

        <DraggableFlatList
          data={queue}
          renderItem={renderTrackItem}
          keyExtractor={(item) => item.id}
          onDragEnd={({ data }) => reorderQueue(data)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Queue is empty</Text>
            </View>
          }
          activationDistance={20}
        />
      </Animated.View>
    </View>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  backdropTouch: {
    flex: 1,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -SCREEN_HEIGHT, 
    height: SCREEN_HEIGHT * 2, 
    backgroundColor: Colors.background,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 20,
  },
  sheetGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
  },
  headerArea: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: 'transparent',
  },
  handle: {
    width: 40,
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surfaceLight,
    alignSelf: 'center',
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xs,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '800',
    letterSpacing: 2,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  list: {
    paddingHorizontal: Spacing.md,
    paddingBottom: SCREEN_HEIGHT + Spacing.xxl, 
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xs,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  trackItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  miniArt: {
    width: 50,
    height: 50,
    borderRadius: Radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  trackInfo: {
    flex: 1,
    marginLeft: Spacing.md,
    marginRight: Spacing.sm,
  },
  trackTitle: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  trackArtist: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
  },
  playingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
    paddingRight: Spacing.xs,
  },
  bar: {
    width: 3,
    backgroundColor: Colors.primary,
    borderRadius: 1.5,
  },
  empty: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
  },
});
