import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';

interface SleepTimerModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (minutes: number) => void;
  onStop: () => void;
  isActive: boolean;
  timeLeft: number | null;
}

export function SleepTimerModal({
  isVisible,
  onClose,
  onSelect,
  onStop,
  isActive,
  timeLeft,
}: SleepTimerModalProps) {
  const { Colors, Gradients } = useTheme();

  const options = [5, 15, 30, 45, 60];

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={[styles.centeredView]}>
          <LinearGradient
            colors={[Colors.surface, Colors.surfaceLight]}
            style={[styles.modalView, { borderColor: Colors.glassBorder }]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: Colors.text }]}>Sleep Timer</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={28} color={Colors.subtext} />
              </TouchableOpacity>
            </View>

            {isActive ? (
              <View style={styles.activeContainer}>
                <Text style={[styles.statusLabel, { color: Colors.subtext }]}>Timer is running</Text>
                <Text style={[styles.timerValue, { color: Colors.primaryLight }]}>
                  {formatSeconds(timeLeft || 0)}
                </Text>
                <TouchableOpacity
                  style={[styles.stopButton, { backgroundColor: Colors.error + '20' }]}
                  onPress={() => {
                    onStop();
                    onClose();
                  }}
                >
                  <Text style={[styles.stopButtonText, { color: Colors.error }]}>Stop Timer</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.optionsGrid}>
                {options.map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    style={styles.optionItem}
                    onPress={() => {
                      onSelect(mins);
                      onClose();
                    }}
                  >
                    <LinearGradient
                      colors={Gradients.primary}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.optionGradient}
                    >
                      <Text style={styles.optionText}>{mins}m</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {!isActive && (
              <Text style={[styles.hint, { color: Colors.subtext }]}>
                Playback will stop automatically after the selected time.
              </Text>
            )}
          </LinearGradient>
        </View>
      </Pressable>
    </Modal>
  );
}

function formatSeconds(s: number): string {
  const minutes = Math.floor(s / 60);
  const seconds = Math.floor(s % 60);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centeredView: {
    width: '85%',
    maxWidth: 400,
  },
  modalView: {
    borderRadius: 32,
    padding: Spacing.xl,
    borderWidth: 1.5,
    shadowColor: '#7B2FBE',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 20,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  activeContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  statusLabel: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.xs,
  },
  timerValue: {
    fontSize: 48,
    fontWeight: '800',
    marginBottom: Spacing.xl,
  },
  stopButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    width: '100%',
    alignItems: 'center',
  },
  stopButtonText: {
    fontWeight: '700',
    fontSize: FontSize.md,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  optionItem: {
    width: '30%',
    aspectRatio: 1.2,
  },
  optionGradient: {
    flex: 1,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    color: '#FFF',
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  hint: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    marginTop: Spacing.sm,
  },
});
