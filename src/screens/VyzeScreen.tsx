import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Spacing, Radius, FontSize } from '../theme';
import { VibeOrb } from '../components/VibeOrb';
import { vyzeService } from '../services/vyzeService';
import { PlayerContext } from '../navigation/PlayerContext';
import { 
  useSpeechRecognitionEvent, 
  ExpoSpeechRecognitionModule,
  ExpoSpeechRecognitionResultEvent,
  ExpoSpeechRecognitionErrorEvent
} from 'expo-speech-recognition';
import { MicButton } from '../components/MicButton';

export const VyzeScreen = React.memo(function VyzeScreen() {
  const { Colors } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  const { currentSong, isPlaying: isGlobalPlaying, togglePlayPause, skipNext, skipPrev, cycleRepeat, toggleShuffle, addToQueue, playSong, shuffle } = useContext(PlayerContext);
  const isVibing = isGlobalPlaying && !!currentSong;

  // Wire player actions into vyzeService on mount
  useEffect(() => {
    vyzeService.onStop = () => togglePlayPause();
    vyzeService.onNext = () => skipNext();
    vyzeService.onPrev = () => skipPrev();
    vyzeService.onLoop = () => cycleRepeat();
    vyzeService.onShuffle = () => toggleShuffle();
    vyzeService.onAddToQueue = (song) => addToQueue(song);
    vyzeService.onPlayWithQueue = (song, queue) => playSong(song, queue);

    return () => {
      vyzeService.onStop = null;
      vyzeService.onNext = null;
      vyzeService.onPrev = null;
      vyzeService.onLoop = null;
      vyzeService.onShuffle = null;
      vyzeService.onAddToQueue = null;
      vyzeService.onPlayWithQueue = null;
    };
  }, [togglePlayPause, skipNext, skipPrev, cycleRepeat, toggleShuffle, addToQueue, playSong]);

  const [isListening, setIsListening] = useState(false);
  const [vyzeMessage, setVyzeMessage] = useState('Hold the mic and tell me your vibe.');
  const [isProcessing, setIsProcessing] = useState(false);

  // Set up expo-speech-recognition event listeners
  useSpeechRecognitionEvent('start', () => {
    setIsListening(true);
    setVyzeMessage('Listening...');
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent('result', (event: ExpoSpeechRecognitionResultEvent) => {
    if (event.results && event.results.length > 0) {
      handleCommand(event.results[0].transcript);
    }
  });

  useSpeechRecognitionEvent('error', (event: ExpoSpeechRecognitionErrorEvent) => {
    setIsListening(false);
    if (event.error === 'no-speech') {
      setVyzeMessage("I didn't quite catch that.");
    } else {
      setVyzeMessage("Oops, I had trouble hearing you. Let's try again.");
    }
    console.error('Speech recognition error:', event.error, event.message);
  });

  const handleCommand = async (command: string) => {
    setVyzeMessage('Thinking...');
    setIsProcessing(true);
    try {
      const response = await vyzeService.processCommand(command);
      setVyzeMessage(response);
    } catch {
      setVyzeMessage('Sorry, something went wrong finding that vibe.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Request permissions once on mount to avoid lag during button press
  useEffect(() => {
    ExpoSpeechRecognitionModule.requestPermissionsAsync();
  }, []);

  const handleMicPressIn = () => {
    setVyzeMessage('Initializing...');
    try {
      ExpoSpeechRecognitionModule.start({ lang: 'en-US' });
    } catch (e: any) {
      setVyzeMessage('Error: ' + (e.message || 'Failed to start microphone'));
    }
  };

  const handleMicPressOut = () => {
    try {
      ExpoSpeechRecognitionModule.stop();
    } catch {}
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.titleContainer}>
            <Text style={styles.titlePrefix}>Talk to</Text>
            <Text style={[styles.titleBrand, { color: Colors.primaryLight }]}>Vyze</Text>
          </View>

          {/* Vyze Speech Bubble */}
          <View style={styles.bubbleContainer}>
            <View style={styles.bubble}>
              <Text style={styles.bubbleText}>{vyzeMessage}</Text>
            </View>
            <View style={styles.bubbleTail} />
            <View style={styles.bubbleTailInner} />
          </View>

          {/* Centered Orb */}
          <View style={styles.orbContainer}>
            <VibeOrb 
              isListening={isListening} 
              isPlaying={isVibing}
              isShuffle={shuffle}
              size={250} 
              albumArt={currentSong?.albumArt}
            />
          </View>

          {/* Bottom bar: mic only */}
          <View style={styles.bottomBar}>
            <MicButton 
              isListening={isListening}
              onPressIn={handleMicPressIn}
              onPressOut={handleMicPressOut}
            />
            <Text style={styles.micHint}>Hold to Talk</Text>
          </View>

        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
});

const createStyles = (Colors: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 40,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    position: 'absolute',
    top: 60,
  },
  titlePrefix: {
    color: Colors.subtext,
    fontSize: FontSize.lg,
    fontWeight: '500',
  },
  titleBrand: {
    fontSize: FontSize.xxl,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  bubbleContainer: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    minHeight: 60,
    justifyContent: 'flex-end',
  },
  bubble: {
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  bubbleText: {
    color: Colors.text,
    fontSize: FontSize.md,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 20,
  },
  bubbleTail: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 12,
    borderRightWidth: 12,
    borderTopWidth: 14,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Colors.border,
    marginTop: -1,
  },
  bubbleTailInner: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 12,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: Colors.surface,
    position: 'absolute',
    bottom: -10,
  },
  orbContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.xxl,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 40,
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: Spacing.xl,
  },
  micHint: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    fontWeight: '600',
    letterSpacing: 1,
    marginTop: -Spacing.md, // Move closer to the new larger mic button container
  },
});
