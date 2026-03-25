import React, { useEffect, useRef } from 'react';
import { View, Image, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Radius, Shadow } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { getSongArt, DEFAULT_ART } from '../constants/Assets';

interface AlbumArtProps {
  uri?: string | null;
  songId?: string;
  size?: number;
  isPlaying?: boolean;
  rotating?: boolean;
}


export function AlbumArt({ uri, songId = '', size = 240, isPlaying = false, rotating = false }: AlbumArtProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  const rotation = useRef(new Animated.Value(0)).current;
  const pulseScale = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.4)).current;
  
  const spinAnim = useRef<Animated.CompositeAnimation | null>(null);
  const pulseAnim = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (rotating && isPlaying) {
      spinAnim.current = Animated.loop(
        Animated.timing(rotation, {
          toValue: 1,
          duration: 8000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      
      pulseAnim.current = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulseScale, {
              toValue: 1.25,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseScale, {
              toValue: 1,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulseOpacity, {
              toValue: 0.1,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulseOpacity, {
              toValue: 0.5,
              duration: 2000,
              easing: Easing.inOut(Easing.ease),
              useNativeDriver: true,
            }),
          ]),
        ])
      );

      spinAnim.current.start();
      pulseAnim.current.start();
    } else {
      spinAnim.current?.stop();
      pulseAnim.current?.stop();
      Animated.spring(pulseScale, { toValue: 1, useNativeDriver: true }).start();
      Animated.spring(pulseOpacity, { toValue: 0.4, useNativeDriver: true }).start();
    }
  }, [isPlaying, rotating]);

  const spin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const reverseSpin = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['360deg', '0deg'],
  });

  const S = size + 60; // Larger container for particles


  return (
    <View style={[styles.container, { width: S, height: S }]}>
      {/* Particles Layer */}
      <Animated.View
        style={[
          styles.particlesWrapper,
          {
            width: S,
            height: S,
            transform: [
              { rotate: rotating ? reverseSpin : '0deg' },
              { scale: rotating ? pulseScale : 1 }
            ],
            opacity: rotating ? pulseOpacity : 0,
          }
        ]}
      >
        {[...Array(8)].map((_, i) => {
          const angle = (i * 45) * Math.PI / 180;
          const orbitRadius = (size / 2) + 15 + (i % 2 === 0 ? 12 : -5);
          const cx = S / 2;
          const cy = S / 2;
          const x = cx + orbitRadius * Math.cos(angle);
          const y = cy + orbitRadius * Math.sin(angle);
          const dotSize = i % 2 === 0 ? 6 : 4;
          return (
            <View
              key={i}
              style={[
                styles.particle,
                {
                  left: x - dotSize / 2,
                  top: y - dotSize / 2,
                  width: dotSize,
                  height: dotSize,
                  borderRadius: dotSize / 2,
                  backgroundColor: i % 3 === 0 ? '#FFF' : Colors.primaryLight,
                  shadowColor: Colors.primary,
                }
              ]}
            />
          );
        })}
      </Animated.View>

      {/* Breathing Bloom */}
      <Animated.View 
        style={[
          styles.glowRing, 
          { 
            width: ((size as number) || 200) + 40, 
            height: ((size as number) || 200) + 40, 
            borderRadius: (((size as number) || 200) + 40) / 2,
            backgroundColor: `${Colors.primary}40`,
            transform: [{ scale: rotating ? pulseScale : 1 }],
            opacity: rotating ? Animated.multiply(pulseOpacity, 0.8) : 0.3,
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 25,
            elevation: 10,
          }
        ]} 
      />
      
      {/* Album Art */}
      <Animated.View
        style={[
          styles.artWrapper,
          {
            width: size,
            height: size,
            borderRadius: rotating ? size / 2 : Radius.xl,
            transform: rotating ? [{ rotate: spin }] : [],
          },
          Shadow.glow,
        ]}
      >
        <Image
          source={getSongArt({ id: songId, albumArt: uri })}
          style={[
            styles.image,
            {
              width: size,
              height: size,
              borderRadius: rotating ? size / 2 : Radius.xl,
            },
          ]}
          defaultSource={DEFAULT_ART}
        />
      </Animated.View>
      {rotating && (
        <View
          style={[
            styles.centerDot,
            { left: S / 2 - 8, top: S / 2 - 8 },
          ]}
        />
      )}
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowRing: {
    position: 'absolute',
  },
  particlesWrapper: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  particle: {
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 5,
  },
  artWrapper: {
    overflow: 'hidden',
  },
  image: {
    resizeMode: 'cover',
    backgroundColor: Colors.surface,
  },
  centerDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.surfaceLight,
    zIndex: 10,
    alignSelf: 'center',
  },
});
