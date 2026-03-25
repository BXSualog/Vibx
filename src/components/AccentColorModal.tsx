import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { ACCENT_PRESETS, AccentKey } from '../theme';

interface AccentColorModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (key: AccentKey) => void;
  currentAccent: AccentKey;
}

export function AccentColorModal({
  isVisible,
  onClose,
  onSelect,
  currentAccent,
}: AccentColorModalProps) {
  const { Colors } = useTheme();

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.centeredView}>
          <LinearGradient
            colors={[Colors.surface, Colors.surfaceLight]}
            style={[styles.modalView, { borderColor: Colors.glassBorder }]}
          >
            <View style={styles.header}>
              <Text style={[styles.title, { color: Colors.text }]}>Accent Color</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={28} color={Colors.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.subtitle, { color: Colors.subtext }]}>
              Personalize your VibX experience:
            </Text>

            <ScrollView contentContainerStyle={styles.optionsList}>
              {(Object.keys(ACCENT_PRESETS) as AccentKey[]).map((key) => {
                const preset = ACCENT_PRESETS[key];
                const isSelected = currentAccent === key;

                return (
                  <TouchableOpacity
                    key={key}
                    style={[
                      styles.optionRow,
                      { backgroundColor: isSelected ? Colors.primary + '15' : 'transparent' }
                    ]}
                    onPress={() => {
                      onSelect(key);
                      onClose();
                    }}
                  >
                    <LinearGradient
                      colors={preset.gradient as any}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.colorCircle}
                    />
                    <Text style={[
                      styles.optionLabel,
                      { color: isSelected ? Colors.primaryLight : Colors.text, fontWeight: isSelected ? '700' : '500' }
                    ]}>
                      {preset.name}
                    </Text>
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={22} color={Colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </LinearGradient>
        </View>
      </Pressable>
    </Modal>
  );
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
    maxHeight: '70%',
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
    marginBottom: Spacing.sm,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
  },
  optionsList: {
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radius.lg,
    gap: Spacing.md,
  },
  colorCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  optionLabel: {
    flex: 1,
    fontSize: FontSize.md,
  },
});
