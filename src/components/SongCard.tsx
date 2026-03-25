import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Spacing, Radius, FontSize, Shadow } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import { Song } from '../services/audioService';
import { formatMs } from '../utils/formatTime';
import { getSongArt, DEFAULT_ART } from '../constants/Assets';

interface SongCardProps {
  song: Song;
  isActive?: boolean;
  onPress: () => void;
  onDelete?: () => void;
  onAddToFavorites?: () => void;
  onOptionsPress?: (song: Song) => void;
}


export const SongCard = React.memo(function SongCard({ song, isActive, onPress, onDelete, onAddToFavorites, onOptionsPress }: SongCardProps) {
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);


  const handleLongPress = () => {
    if (onOptionsPress) {
      onOptionsPress(song);
    } else {
      Alert.alert(song.title, 'Choose an action', [
        { text: 'Play', onPress },
        ...(onAddToFavorites ? [{ text: 'Add to Favorites', onPress: onAddToFavorites }] : []),
        ...(onDelete ? [{ text: 'Delete', style: 'destructive' as const, onPress: onDelete }] : []),
        { text: 'Cancel', style: 'cancel' as const },
      ]);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, isActive && styles.activeContainer]}
      onPress={onPress}
      onLongPress={handleLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.artWrapper}>
        <Image
          source={getSongArt(song)}
          style={styles.art}
          defaultSource={DEFAULT_ART}
        />
        {isActive && (
          <View style={styles.activeOverlay}>
            <Ionicons name="musical-note" size={16} color={Colors.accent} />
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={[styles.title, isActive && styles.activeTitle]} numberOfLines={1}>
          {song.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {song.artist}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.duration}>{song.duration > 0 ? formatMs(song.duration) : '—'}</Text>
        <TouchableOpacity
          style={styles.moreBtn}
          onPress={() => onOptionsPress ? onOptionsPress(song) : handleLongPress()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="ellipsis-vertical" size={18} color={Colors.subtext} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
});

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.xs,
    borderRadius: Radius.lg,
    backgroundColor: Colors.surface,
    ...Shadow.card,
  },
  activeContainer: {
    backgroundColor: Colors.surfaceLight,
    borderWidth: 1,
    borderColor: Colors.glassBorder || 'rgba(123, 47, 190, 0.5)',
  },
  artWrapper: {
    position: 'relative',
    marginRight: Spacing.md,
  },
  art: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceLight,
  },
  activeOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: Colors.overlay || 'rgba(13,13,21,0.55)',
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: 3,
  },
  activeTitle: {
    color: Colors.accent,
  },
  artist: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
  },
  right: {
    alignItems: 'flex-end',
    gap: Spacing.xs,
  },
  duration: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  moreBtn: {
    padding: Spacing.xs,
  },
});
