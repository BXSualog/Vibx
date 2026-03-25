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

interface FilterModalProps {
  isVisible: boolean;
  onClose: () => void;
  onSelect: (seconds: number) => void;
  currentValue: number;
}

export function FilterModal({
  isVisible,
  onClose,
  onSelect,
  currentValue,
}: FilterModalProps) {
  const { Colors, Gradients } = useTheme();

  const options = [
    { label: 'Off', value: 0 },
    { label: '5s', value: 5 },
    { label: '15s', value: 15 },
    { label: '30s', value: 30 },
    { label: '1m', value: 60 },
  ];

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
              <Text style={[styles.title, { color: Colors.text }]}>Library Filter</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="close-circle" size={28} color={Colors.subtext} />
              </TouchableOpacity>
            </View>

            <Text style={[styles.subtitle, { color: Colors.subtext }]}>
              Skip files shorter than:
            </Text>

            <View style={styles.optionsGrid}>
              {options.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={styles.optionItem}
                  onPress={() => {
                    onSelect(opt.value);
                    onClose();
                  }}
                >
                  <LinearGradient
                    colors={currentValue === opt.value ? Gradients.primary : [Colors.surfaceLight, Colors.surfaceLight]}
                    style={[
                      styles.optionGradient,
                      currentValue !== opt.value && { borderWidth: 1, borderColor: Colors.border }
                    ]}
                  >
                    <Text style={styles.optionText}>
                      {opt.label}
                    </Text>
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.hint, { color: Colors.subtext }]}>
              This will apply when you sync your device downloads.
            </Text>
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
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: FontSize.md,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  optionItem: {
    width: '45%',
    aspectRatio: 2.2,
  },
  optionGradient: {
    flex: 1,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    color: '#FFF',
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  hint: {
    textAlign: 'center',
    fontSize: FontSize.xs,
    marginTop: Spacing.sm,
  },
});
