import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { SongCard } from '../components/SongCard';
import { SearchBarInput } from '../components/SearchBar';
import { PlayerContext } from '../navigation/PlayerContext';
import { storageService } from '../services/storageService';
import { SongOptionsModal } from '../components/SongOptionsModal';
import { CreatePlaylistModal } from '../components/CreatePlaylistModal';
import { Song, Playlist } from '../services/audioService';

export const LibraryScreen = React.memo(function LibraryScreen({ navigation }: any) {
  const {
    songs,
    allSongs,
    playlists,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    isLoading: isLibraryLoading,
    playSong,
    playNext,
    addToQueue,
    addSongToPlaylist,
    createPlaylist,
    deleteSong,
    deletePlaylist,
    toggleVibe,
    currentSong,
    loadLibrary,
  } = useContext(PlayerContext);
  
  const { Colors, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);

  // Modal State
  const [selectedSong, setSelectedSong] = React.useState<Song | null>(null);
  const [isModalVisible, setModalVisible] = React.useState(false);
  const [isCreateModalVisible, setCreateModalVisible] = React.useState(false);
  const [localSearchText, setLocalSearchText] = React.useState(searchQuery);

  // Sync local search with global search if it changes from outside (e.g. clear)
  React.useEffect(() => {
    setLocalSearchText(searchQuery);
  }, [searchQuery]);

  const handleOptionsPress = (song: Song) => {
    setSelectedSong(song);
    setModalVisible(true);
  };

  const handleSearchSubmit = () => {
    setSearchQuery(localSearchText);
  };

  const [isSyncing, setIsSyncing] = React.useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const addedCount = await storageService.syncLocalDownloads();
      await loadLibrary();
      if (addedCount > 0) {
        Alert.alert('✅ Sync Complete', `Added ${addedCount} new songs from your device.`);
      } else {
        Alert.alert('Info', 'No new audio files found in your Downloads folder.');
      }
    } catch (err: any) {
      Alert.alert('Sync Error', err.message ?? 'Failed to access media library.');
    } finally {
      setIsSyncing(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Library</Text>
          <Text style={styles.headerSub}>
            {sortOrder === 'playlist' ? `${playlists.length} playlists` : `${allSongs.length} songs`}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.syncBtn} 
          onPress={handleSync}
          disabled={isSyncing}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <>
              <Ionicons name="sync-outline" size={20} color={Colors.primary} />
              <Text style={styles.syncBtnText}>Sync Local</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPlaylist = ({ item }: { item: Playlist }) => (
    <TouchableOpacity 
      style={styles.playlistCard}
      onPress={() => {
        navigation.navigate('PlaylistDetail', { playlistId: item.id });
      }}
    >
      <View style={styles.playlistIcon}>
        <Ionicons name="musical-notes" size={24} color={Colors.primary} />
      </View>
      <View style={styles.playlistInfo}>
        <Text style={styles.playlistName}>{item.name}</Text>
        <Text style={styles.playlistCount}>{item.songIds.length} songs</Text>
      </View>
      {item.name !== 'Vibed' && (
        <TouchableOpacity onPress={() => deletePlaylist(item.id)}>
          <Ionicons name="trash-outline" size={20} color={Colors.subtext} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Ionicons 
        name={sortOrder === 'playlist' ? "list-outline" : "musical-notes-outline"} 
        size={64} 
        color={Colors.surfaceLight} 
      />
      <Text style={styles.emptyTitle}>
        {sortOrder === 'playlist' 
          ? 'No playlists created' 
          : searchQuery ? 'No results found' : 'Your library is empty'}
      </Text>
      {sortOrder === 'playlist' && (
        <TouchableOpacity 
          style={styles.createBtn}
          onPress={() => {
            setCreateModalVisible(true);
          }}
        >
          <Text style={styles.createBtnText}>Create Playlist</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {renderHeader()}
      
      <SearchBarInput 
        value={localSearchText} 
        onChangeText={(text) => {
          setLocalSearchText(text);
          if (text === '') setSearchQuery(''); // Clear search results immediately if input is empty
        }} 
        onSubmitEditing={handleSearchSubmit}
      />

      <View style={styles.sortRow}>
        <TouchableOpacity
          style={[styles.sortBtn, sortOrder === 'playlist' && styles.sortBtnActive]}
          onPress={() => setSortOrder('playlist')}
        >
          <Ionicons name="list" size={14} color={sortOrder === 'playlist' ? Colors.background : Colors.subtext} />
          <Text style={[styles.sortText, sortOrder === 'playlist' && styles.sortTextActive]}>Playlist</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sortBtn, sortOrder === 'az' && styles.sortBtnActive]}
          onPress={() => setSortOrder('az')}
        >
          <Ionicons name="text" size={14} color={sortOrder === 'az' ? Colors.background : Colors.subtext} />
          <Text style={[styles.sortText, sortOrder === 'az' && styles.sortTextActive]}>A–Z</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.sortBtn, sortOrder === 'recent' && styles.sortBtnActive]}
          onPress={() => setSortOrder('recent')}
        >
          <Ionicons name="time" size={14} color={sortOrder === 'recent' ? Colors.background : Colors.subtext} />
          <Text style={[styles.sortText, sortOrder === 'recent' && styles.sortTextActive]}>Recent</Text>
        </TouchableOpacity>
      </View>

      {sortOrder === 'playlist' ? (
        <FlatList
          data={playlists}
          keyExtractor={(item) => item.id}
          renderItem={renderPlaylist}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
        />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <SongCard
              song={item}
              isActive={currentSong?.id === item.id}
              onPress={() => playSong(item, songs)}
              onOptionsPress={handleOptionsPress}
            />
          )}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
        />
      )}

      <SongOptionsModal
        visible={isModalVisible}
        song={selectedSong}
        playlists={playlists}
        onClose={() => setModalVisible(false)}
        onPlayNext={(song) => playNext(song)}
        onAddToQueue={(song) => addToQueue(song)}
        onAddToPlaylist={(pId, sId) => addSongToPlaylist(pId, sId)}
        onCreatePlaylist={(name) => createPlaylist(name)}
        onToggleVibe={(song) => toggleVibe(song.id)}
        onDelete={(song) => {
          Alert.alert('Delete Song', `Are you sure you want to delete "${song.title}"?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => deleteSong(song.id) },
          ]);
        }}
      />

      <CreatePlaylistModal
        visible={isCreateModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onCreate={(name) => {
          createPlaylist(name);
          setCreateModalVisible(false);
        }}
      />
    </View>
  );
});

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  list: { paddingBottom: 90 },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 60,
    paddingBottom: Spacing.md,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerLeft: { flex: 1 },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(123, 47, 190, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(123, 47, 190, 0.2)',
  },
  syncBtnText: {
    color: Colors.primary,
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  headerTitle: {
    color: Colors.text,
    fontSize: FontSize.xxxl,
    fontWeight: '800',
  },
  headerSub: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  sortRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  sortText: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    fontWeight: '600',
  },
  sortTextActive: { color: Colors.background },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    paddingHorizontal: Spacing.xxl,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    color: Colors.subtext,
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  playlistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: Radius.lg,
    marginBottom: Spacing.sm,
    marginHorizontal: Spacing.lg,
  },
  playlistIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(123, 47, 190, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  playlistCount: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  createBtn: {
    marginTop: Spacing.lg,
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
  },
  createBtnText: {
    color: Colors.background,
    fontSize: FontSize.sm,
    fontWeight: '700',
  },
});
