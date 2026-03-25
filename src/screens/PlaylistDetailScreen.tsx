import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Spacing, Radius, FontSize } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { PlayerContext } from '../navigation/PlayerContext';
import { SongCard } from '../components/SongCard';
import { SongOptionsModal } from '../components/SongOptionsModal';
import { Song } from '../services/audioService';
import { getPlaylistArt, DEFAULT_ART } from '../constants/Assets';

const { width } = Dimensions.get('window');

export function PlaylistDetailScreen({ route, navigation }: any) {
  const { playlistId } = route.params;
  const {
    playlists,
    allSongs,
    playSong,
    playNext,
    addToQueue,
    addSongToPlaylist,
    createPlaylist,
    toggleVibe,
    deleteSong,
    currentSong,
  } = useContext(PlayerContext);
  
  const { Colors, Shadow, Gradients } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow, Gradients), [Colors, Shadow, Gradients]);

  const playlist = playlists.find((p) => p.id === playlistId);
  const playlistSongs = React.useMemo(() => {
    if (!playlist) return [];
    return playlist.songIds
      .map((id) => allSongs.find((s) => s.id === id))
      .filter((s): s is Song => !!s);
  }, [playlist, allSongs]);

  // Modal State
  const [selectedSong, setSelectedSong] = React.useState<Song | null>(null);
  const [isModalVisible, setModalVisible] = React.useState(false);

  if (!playlist) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Playlist not found</Text>
      </View>
    );
  }

  const handleOptionsPress = (song: Song) => {
    setSelectedSong(song);
    setModalVisible(true);
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Image
        source={getPlaylistArt(playlistId)}
        style={styles.artwork}
        defaultSource={DEFAULT_ART}
      />
      
      <View style={styles.infoContainer}>
        <Text style={styles.title}>{playlist.name}</Text>
        <Text style={styles.subtitle}>{playlistSongs.length} songs</Text>
        
        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={styles.playBtn}
            onPress={() => playlistSongs.length > 0 && playSong(playlistSongs[0], playlistSongs)}
          >
            <LinearGradient
               colors={Gradients.accent}
               style={styles.playBtnGradient}
               start={{ x: 0, y: 0 }}
               end={{ x: 1, y: 0 }}
            >
              <Ionicons name="play" size={20} color="#FFF" />
              <Text style={styles.playBtnText}>Play All</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.shuffleBtn}
            onPress={() => {
              if (playlistSongs.length > 0) {
                const shuffled = [...playlistSongs].sort(() => Math.random() - 0.5);
                playSong(shuffled[0], shuffled);
              }
            }}
          >
            <View style={styles.shuffleBtnInner}>
              <Ionicons name="shuffle-outline" size={24} color={Colors.primary} />
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={28} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>Playlist</Text>
        <View style={{ width: 44 }} />
      </View>

      <FlatList
        data={playlistSongs}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SongCard
            song={item}
            isActive={currentSong?.id === item.id}
            onPress={() => playSong(item, playlistSongs)}
            onOptionsPress={handleOptionsPress}
          />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />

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
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any, Gradients: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  backBtn: {
    padding: Spacing.xs,
  },
  navTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  list: { paddingBottom: 120 },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  artwork: {
    width: width * 0.55,
    height: width * 0.55,
    borderRadius: Radius.xl,
    backgroundColor: 'rgba(123, 47, 190, 0.1)',
    marginBottom: Spacing.lg,
  },
  infoContainer: {
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: Spacing.xxl,
  },
  title: {
    color: Colors.text,
    fontSize: FontSize.xxl,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    color: Colors.subtext,
    fontSize: FontSize.md,
    marginBottom: Spacing.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    width: '100%',
    justifyContent: 'center',
  },
  playBtn: {
    flex: 1,
    maxWidth: 200,
    borderRadius: Radius.pill,
    overflow: 'hidden',
    ...Shadow.primary,
  },
  playBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  playBtnText: {
    color: '#FFF',
    fontSize: FontSize.md,
    fontWeight: '700',
  },
  shuffleBtn: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  shuffleBtnInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    textAlign: 'center',
    marginTop: 100,
  },
});
