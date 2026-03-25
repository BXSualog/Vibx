import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Easing, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../theme/ThemeContext';
import { Radius, Shadow } from '../theme';

interface VibeOrbProps {
  isListening: boolean;
  isPlaying?: boolean;
  isShuffle?: boolean;
  size?: number;
  albumArt?: string;
}

const PARTICLE_COUNT = 10;

function VibeParticle({ isPlaying, Colors, index }: any) {
  const anim = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  // Random trajectory for each particle
  const angle = (index / PARTICLE_COUNT) * Math.PI * 2 + (Math.random() - 0.5);
  const distance = 80 + Math.random() * 40;
  const x = Math.cos(angle) * distance;
  const y = Math.sin(angle) * distance - 20; // Bias slightly upwards

  useEffect(() => {
    let animation: Animated.CompositeAnimation;

    if (isPlaying) {
      animation = Animated.loop(
        Animated.sequence([
          Animated.delay(index * 200), // Staggered start
          Animated.parallel([
            Animated.timing(anim, {
              toValue: 1,
              duration: 1500 + Math.random() * 1000,
              easing: Easing.out(Easing.quad),
              useNativeDriver: true,
            }),
            Animated.sequence([
              Animated.timing(opacity, { toValue: 0.6, duration: 400, useNativeDriver: true }),
              Animated.timing(opacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
            ])
          ]),
          // Reset
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      );
      animation.start();
    } else {
      Animated.timing(opacity, { toValue: 0, duration: 500, useNativeDriver: true }).start();
    }

    return () => animation?.stop();
  }, [isPlaying]);

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, x],
  });

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, y],
  });

  const scale = anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1.2, 0.5],
  });

  return (
    <Animated.View
      style={[
        styles.particle,
        {
          backgroundColor: index % 2 === 0 ? Colors.primary : Colors.accent,
          opacity,
          transform: [{ translateX }, { translateY }, { scale }],
        }
      ]}
    />
  );
}

export function VibeOrb({ isListening, isPlaying, isShuffle, size = 200, albumArt }: VibeOrbProps) {
  const { Colors, Gradients } = useTheme();

  // Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const blinkAnim = useRef(new Animated.Value(1)).current;
  const danceAnim = useRef(new Animated.Value(0)).current;

  // New animations
  const spinAnim = useRef(new Animated.Value(0)).current;
  const idleLookAnim = useRef(new Animated.Value(0)).current;
  const idleScaleAnim = useRef(new Animated.Value(1)).current;

  // Dancing/Nodding animation when playing a song
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(danceAnim, {
            toValue: 8, // Nod down
            duration: 250,
            easing: Easing.out(Easing.back(1.5)),
            useNativeDriver: true,
          }),
          Animated.timing(danceAnim, {
            toValue: 0, // Back up
            duration: 250,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          })
        ])
      ).start();
    } else {
      Animated.timing(danceAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [isPlaying]);

  useEffect(() => {
    // Continuous floating animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -10,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        })
      ])
    ).start();

    // Random blinking
    const blinkInterval = setInterval(() => {
      Animated.sequence([
        Animated.timing(blinkAnim, {
          toValue: 0.1,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(blinkAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }, Math.random() * 3000 + 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Idle Animation Logic
  const isIdle = !isPlaying && !isListening;

  useEffect(() => {
    let focusInterval: NodeJS.Timeout;

    if (isIdle) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(idleScaleAnim, {
            toValue: 0.95,
            duration: 2500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(idleScaleAnim, {
            toValue: 1,
            duration: 2500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          })
        ])
      ).start();

      focusInterval = setInterval(() => {
        const direction = Math.random() > 0.5 ? 1 : -1;
        const lookAmount = 8 + Math.random() * 6;
        Animated.sequence([
          Animated.timing(idleLookAnim, {
            toValue: direction * lookAmount,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.delay(1000 + Math.random() * 2000),
          Animated.timing(idleLookAnim, {
            toValue: 0,
            duration: 600,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          })
        ]).start();
      }, 6000);
    } else {
      idleScaleAnim.stopAnimation();
      Animated.timing(idleScaleAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
      Animated.timing(idleLookAnim, { toValue: 0, duration: 400, useNativeDriver: true }).start();
    }

    return () => clearInterval(focusInterval);
  }, [isIdle]);

  // Shuffle Spin Animation
  useEffect(() => {
    let spinLoop: Animated.CompositeAnimation;
    if (isShuffle) {
      spinLoop = Animated.loop(
        Animated.timing(spinAnim, {
          toValue: 1,
          duration: 7000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      );
      spinLoop.start();
    } else {
      spinAnim.stopAnimation();
      Animated.timing(spinAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
    }
  }, [isShuffle]);

  useEffect(() => {
    // Listening pulse animation
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          })
        ])
      ).start();
    } else {
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [isListening]);

  const eyeSize = size * 0.12;
  const eyeOffset = size * 0.2;

  // Combine floating and dancing translations
  const totalTranslateY = Animated.add(floatAnim, danceAnim);

  const rotateInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const inverseRotateInterpolate = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Particles around the orb */}
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => (
        <VibeParticle key={i} index={i} isPlaying={isPlaying} Colors={Colors} />
      ))}

      {/* Outer Glow / Pulse */}
      <Animated.View
        style={[
          styles.glow,
          {
            width: size * 1.2,
            height: size * 1.2,
            backgroundColor: isListening ? Colors.primary : Colors.accent,
            transform: [{ scale: pulseAnim }],
            opacity: isListening ? 0.3 : 0.1,
          }
        ]}
      />

      {/* Main Orb */}
      <Animated.View
        style={[
          styles.orb,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            transform: [
              { translateY: totalTranslateY },
              { scale: idleScaleAnim },
              { rotate: rotateInterpolate }
            ],
            ...Shadow.glow, // Applying a heavy ambient shadow
            shadowColor: isListening ? Colors.primary : Colors.accent,
          }
        ]}
      >
        <LinearGradient
          colors={isListening ? Gradients.primary : Gradients.accent}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Album Art Background */}
          {albumArt && (
            <View style={StyleSheet.absoluteFill}>
              <Image
                source={{ uri: albumArt }}
                style={[StyleSheet.absoluteFill, { opacity: 0.6 }]}
                resizeMode="cover"
              />
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(0,0,0,0.3)' }]} />
            </View>
          )}

          {/* Inner Highlight for 2.5D effect */}
          {!albumArt && <View style={[styles.highlight, { width: size * 0.6, height: size * 0.6, borderRadius: size * 0.3 }]} />}

          {/* Eyes - Counter rotate to stay upright while the orb spins! */}
          <Animated.View style={[styles.face, { transform: [{ translateX: idleLookAnim }, { rotate: inverseRotateInterpolate }] }]}>
            <Animated.View style={[styles.eye, {
              width: eyeSize * 0.7,
              height: eyeSize * 1.5,
              borderRadius: eyeSize * 0.8,
              transform: [{ scaleY: blinkAnim }],
              marginRight: 60
            }]} />
            <Animated.View style={[styles.eye, {
              width: eyeSize * 0.7,
              height: eyeSize * 1.5,
              borderRadius: eyeSize * 0.8,
              transform: [{ scaleY: blinkAnim }]
            }]} />
          </Animated.View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    borderRadius: 999,
  },
  orb: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  gradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlight: {
    position: 'absolute',
    top: '10%',
    left: '15%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    transform: [{ rotate: '-45deg' }],
  },
  face: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '-10%', // Lift eyes slightly
  },
  eye: {
    backgroundColor: '#FFFFFF',
    ...Shadow.card,
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
