import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
  Platform,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Song } from '../services/audioService';
import { getSongArt, DEFAULT_ART } from '../constants/Assets';

interface RecentlyAddedModalProps {
  visible: boolean;
  songs: Song[];
  onClose: () => void;
  onPlaySong: (song: Song) => void;
}


export function RecentlyAddedModal({
  visible,
  songs,
  onClose,
  onPlaySong,
}: RecentlyAddedModalProps) {
  const { Colors } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  const renderItem = ({ item }: { item: Song }) => (
    <TouchableOpacity 
      style={styles.songItem} 
      onPress={() => {
        onPlaySong(item);
        onClose();
      }}
    >
      <Image
        source={getSongArt(item)}
        style={styles.art}
        defaultSource={DEFAULT_ART}
      />
      <View style={styles.songInfo}>
        <Text style={styles.title} numberOfLines={1}>{item.title || 'Unknown Title'}</Text>
        <Text style={styles.artist} numberOfLines={1}>{item.artist || 'Unknown Artist'}</Text>
      </View>
      <Ionicons name="play-circle" size={24} color={Colors.primary} />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContainer}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.headerTitle}>Recently Added</Text>
                  <Text style={styles.headerSub}>Last 24 Hours</Text>
                </View>
                <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color={Colors.subtext} />
                </TouchableOpacity>
              </View>

              <View style={styles.divider} />

              {songs.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="time-outline" size={48} color={Colors.surfaceLight} />
                  <Text style={styles.emptyText}>No songs added in the last 24h</Text>
                </View>
              ) : (
                <FlatList
                  data={songs}
                  keyExtractor={(item) => item.id}
                  renderItem={renderItem}
                  contentContainerStyle={styles.list}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center', // Center this one since it's a list
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '70%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '800',
  },
  headerSub: {
    color: Colors.primary,
    fontSize: FontSize.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  list: {
    padding: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    marginBottom: Spacing.sm,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: Radius.md,
  },
  art: {
    width: 44,
    height: 44,
    borderRadius: Radius.sm,
    marginRight: Spacing.md,
  },
  songInfo: {
    flex: 1,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '600',
    marginBottom: 2,
  },
  artist: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  emptyState: {
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.subtext,
    fontSize: FontSize.md,
    textAlign: 'center',
  },
});
