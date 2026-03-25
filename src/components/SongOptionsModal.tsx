import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Platform,
  Image,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Song, Playlist } from '../services/audioService';
import { CreatePlaylistModal } from './CreatePlaylistModal';

interface SongOptionsModalProps {
  visible: boolean;
  song: Song | null;
  playlists: Playlist[];
  onClose: () => void;
  onPlayNext: (song: Song) => void;
  onAddToQueue: (song: Song) => void;
  onAddToPlaylist: (playlistId: string, songId: string) => void;
  onCreatePlaylist: (name: string) => void;
  onToggleVibe: (song: Song) => void;
  onDelete?: (song: Song) => void;
}


export function SongOptionsModal({
  visible,
  song,
  playlists,
  onClose,
  onPlayNext,
  onAddToQueue,
  onAddToPlaylist,
  onCreatePlaylist,
  onToggleVibe,
  onDelete,
}: SongOptionsModalProps) {
  const [showPlaylistPicker, setShowPlaylistPicker] = React.useState(false);
  const [isCreateModalVisible, setCreateModalVisible] = React.useState(false);
  const { Colors } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors), [Colors]);

  // Reset sub-menu when modal closes
  React.useEffect(() => {
    if (!visible) {
      setShowPlaylistPicker(false);
    }
  }, [visible]);

  if (!song) return null;

  const handleCreatePlaylist = () => {
    setCreateModalVisible(true);
  };

  const OptionItem = ({ icon, label, onPress, destructive, rightElement }: any) => (
    <TouchableOpacity
      style={styles.optionItem}
      onPress={onPress}
    >
      <View style={[styles.iconWrapper, destructive && styles.iconWrapperDestructive]}>
        <Ionicons name={icon} size={22} color={destructive ? '#FF453A' : Colors.primary} />
      </View>
      <Text style={[styles.optionLabel, destructive && { color: '#FF453A' }]}>{label}</Text>
      {rightElement}
    </TouchableOpacity>
  );

  const renderContent = () => {
    if (showPlaylistPicker) {
      return (
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => setShowPlaylistPicker(false)} style={styles.backBtn}>
              <Ionicons name="chevron-back" size={24} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.songInfo}>
              <Text style={styles.songTitle}>Add to Playlist</Text>
            </View>
            <View style={{ width: 32 }} />
          </View>
          
          <View style={styles.divider} />

          <ScrollView style={styles.optionsList} showsVerticalScrollIndicator={false}>
            <OptionItem 
              icon="add-outline" 
              label="Create New Playlist" 
              onPress={handleCreatePlaylist} 
            />
            
            <View style={[styles.divider, { marginVertical: Spacing.xs }]} />

            {playlists.map((p) => (
              <OptionItem
                key={p.id}
                icon="list-outline"
                label={p.name}
                onPress={() => {
                  onAddToPlaylist(p.id, song.id);
                  onClose();
                }}
                rightElement={
                  <Text style={styles.countText}>{p.songIds.length} songs</Text>
                }
              />
            ))}
            
            <View style={{ height: Spacing.xl }} />
          </ScrollView>
        </View>
      );
    }

    return (
      <View style={styles.modalContainer}>
        <View style={styles.header}>
          <View style={styles.songInfo}>
            <Text style={styles.songTitle} numberOfLines={1}>{song.title}</Text>
            <Text style={styles.songArtist} numberOfLines={1}>{song.artist}</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={24} color={Colors.subtext} />
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        <View style={styles.optionsList}>
          <OptionItem 
            icon="play-forward-outline" 
            label="Play Next" 
            onPress={() => { onPlayNext(song); onClose(); }} 
          />
          <OptionItem 
            icon="list-outline" 
            label="Add to Queue" 
            onPress={() => { onAddToQueue(song); onClose(); }} 
          />
          <OptionItem 
            icon="add-circle-outline" 
            label="Add to Playlist" 
            onPress={() => setShowPlaylistPicker(true)} 
          />
          <OptionItem 
            icon={song.isFavorite ? "heart" : "heart-outline"} 
            label={song.isFavorite ? "Vibed" : "Vibe"} 
            onPress={() => { onToggleVibe(song); onClose(); }} 
          />
          
          {onDelete && (
            <>
              <View style={styles.divider} />
              <OptionItem 
                icon="trash-outline" 
                label="Delete from Device" 
                onPress={() => { onDelete(song); onClose(); }} 
                destructive 
              />
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            {renderContent()}
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>

      <CreatePlaylistModal
        visible={isCreateModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={(name) => {
          onCreatePlaylist(name);
          setCreateModalVisible(false);
        }}
      />
    </Modal>
  );
}

const createStyles = (Colors: any) => StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  modalContainer: {
    width: '92%',
    maxHeight: '80%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    marginRight: Spacing.md,
  },
  songInfo: {
    flex: 1,
  },
  songTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: 2,
  },
  songArtist: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
  },
  closeBtn: {
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    opacity: 0.5,
  },
  optionsList: {
    padding: Spacing.sm,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(123, 47, 190, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  iconWrapperDestructive: {
    backgroundColor: 'rgba(255, 64, 129, 0.1)',
  },
  optionLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    fontWeight: '600',
    flex: 1,
  },
  countText: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
    fontWeight: '600',
  },
});
