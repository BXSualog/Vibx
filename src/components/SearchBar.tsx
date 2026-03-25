import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  placeholder?: string;
}

export function SearchBar({ value, onChangeText, placeholder = 'Search songs...' }: SearchBarProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={Colors.subtext} style={styles.icon} />
      <View style={styles.inputWrapper}>
        <Text
          style={[styles.input, !value && styles.placeholder]}
          onPress={() => {}}
        >
          {value || placeholder}
        </Text>
      </View>
      {!!value && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
          <Ionicons name="close-circle" size={18} color={Colors.subtext} />
        </TouchableOpacity>
      )}
    </View>
  );
}

// Real TextInput version
import { TextInput } from 'react-native';

export function SearchBarInput({ value, onChangeText, onSubmitEditing, placeholder = 'Search songs...' }: SearchBarProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={Colors.subtext} style={styles.icon} />
      <TextInput
        style={styles.textInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.subtext}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        onSubmitEditing={onSubmitEditing}
      />
      {!!value && (
        <TouchableOpacity onPress={() => onChangeText('')} style={styles.clearBtn}>
          <Ionicons name="close-circle" size={18} color={Colors.subtext} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surfaceLight,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  icon: {
    marginRight: Spacing.sm,
  },
  inputWrapper: {
    flex: 1,
  },
  input: {
    color: Colors.text,
    fontSize: FontSize.md,
  },
  placeholder: {
    color: Colors.subtext,
  },
  clearBtn: {
    marginLeft: Spacing.sm,
    padding: Spacing.xs,
  },
  textInput: {
    flex: 1,
    color: Colors.text,
    fontSize: FontSize.md,
    padding: 0,
  },
});
