import React, { useContext, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize, Shadow } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { PlayerContext } from '../navigation/PlayerContext';
import { Song } from '../services/audioService';
import { getSongArt, getPlaylistArt, DEFAULT_ART } from '../constants/Assets';

import { RecentlyAddedModal } from '../components/RecentlyAddedModal';
import { CreatePlaylistModal } from '../components/CreatePlaylistModal';

const RecentCard = React.memo(({ item, isCurrent, isPlaying, onPress, Colors }: any) => {
  const song = item || {};
  const songId = song.id;
  const songTitle = song.title || 'Unknown Title';
  const songArtist = song.artist || 'Unknown Artist';

  // Strict check for isCurrent
  const isActive = !!songId && isCurrent;

  return (
    <View style={{ width: 130, marginRight: Spacing.md }}>
      <TouchableOpacity
        style={[
          {
            width: 130,
            height: 180,
            backgroundColor: Colors.surface,
            borderRadius: Radius.lg,
            overflow: 'hidden',
          },
          Shadow.card,
          isActive && { borderWidth: 2, borderColor: Colors.primary }
        ]}
        onPress={() => songId && onPress(song)}
        activeOpacity={0.8}
      >
        <View style={{ width: 130, height: 130, backgroundColor: Colors.surfaceLight }}>
          <Image
            source={songId ? getSongArt(song) : DEFAULT_ART}
            style={{ width: 130, height: 130 }}
            defaultSource={DEFAULT_ART}
            resizeMode="cover"
          />
          {isActive && isPlaying && (
            <View style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 130,
              height: 130,
              backgroundColor: 'rgba(0, 0, 0, 0.4)',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Ionicons name="musical-note" size={32} color={Colors.primary} />
            </View>
          )}
        </View>
        <View style={{ padding: 8, height: 50, justifyContent: 'center' }}>
          <Text 
            style={{ color: Colors.text, fontSize: 13, fontWeight: '700' }} 
            numberOfLines={1}
          >
            {songTitle}
          </Text>
          <Text 
            style={{ color: Colors.subtext, fontSize: 11, marginTop: 2 }} 
            numberOfLines={1}
          >
            {songArtist}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
});

function HomeScreenMain({ navigation }: any) {
  const { playSong, allSongs, recents, currentSong, isPlaying, getRecentlyAdded, playlists, createPlaylist } = useContext(PlayerContext);
  const { Colors, Gradients, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);
  const [isRecentModalVisible, setRecentModalVisible] = useState(false);
  const [isCreateModalVisible, setCreateModalVisible] = useState(false);
  const safeRecents = React.useMemo(() => {
    if (!Array.isArray(recents)) return [];
    return recents.filter((song: any) => song && typeof song === 'object' && song.id && song.title);
  }, [recents]);


  const recentlyAdded = getRecentlyAdded();

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scroll}
      >
        {/* Hero Header */}
        <LinearGradient
          colors={Gradients.dark}
          style={styles.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.heroContent}>
            <View style={styles.logoRow}>
              <LinearGradient colors={Gradients.primary} style={styles.logoIcon}>
                <Ionicons name="musical-notes" size={22} color={Colors.text} />
              </LinearGradient>
              <Text style={styles.logoText}>VibX</Text>
            </View>
            <Text style={styles.heroSubtitle}>Your Music, Your Vibe</Text>
          </View>

          {/* Decorative circles */}
          <View style={styles.decor1} />
          <View style={styles.decor2} />
        </LinearGradient>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Ionicons name="library" size={20} color={Colors.primary} />
            <Text style={styles.statValue}>{allSongs.length}</Text>
            <Text style={styles.statLabel}>Songs</Text>
          </View>
          <TouchableOpacity 
            style={styles.statCard} 
            onPress={() => setRecentModalVisible(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="time" size={20} color={recentlyAdded.length > 0 ? Colors.accent : Colors.accentBlue} />
            <Text style={[styles.statValue, recentlyAdded.length > 0 && { color: Colors.accent }]}>
              {recentlyAdded.length}
            </Text>
            <Text style={styles.statLabel}>Recent</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Play / Now Playing */}
        {currentSong ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Now Playing</Text>
            <TouchableOpacity
              style={styles.nowPlayingCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('PlayerModal')}
            >
              <LinearGradient
                colors={Gradients.card}
                style={styles.nowPlayingGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Image
                  source={getSongArt(currentSong)}
                  style={styles.nowPlayingArt}
                  defaultSource={DEFAULT_ART}
                />
                <View style={styles.nowPlayingInfo}>
                  <Text style={styles.nowPlayingTitle} numberOfLines={1}>
                    {currentSong.title}
                  </Text>
                  <Text style={styles.nowPlayingArtist} numberOfLines={1}>
                    {currentSong.artist}
                  </Text>
                  <View style={styles.nowPlayingBadge}>
                    <View style={[styles.dot, isPlaying && styles.dotActive]} />
                    <Text style={styles.badgeText}>{isPlaying ? 'Playing' : 'Paused'}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.subtext} />
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.emptyHero}>
            <Ionicons name="headset-outline" size={48} color={Colors.primary} />
            <Text style={styles.emptyHeroText}>No songs playing</Text>
            <Text style={styles.emptyHeroSub}>Go to Library to start listening</Text>
          </View>
        )}

        {/* Recently Played Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recently Played</Text>
          {safeRecents.length === 0 ? (
            <View style={styles.emptyLibrary}>
              <Ionicons name="musical-notes-outline" size={40} color={Colors.subtext} />
              <Text style={styles.emptyText}>No recent songs</Text>
              <Text style={styles.emptySubText}>Try playing some music from your library</Text>
            </View>
          ) : (
            <FlatList
              horizontal
              data={safeRecents}
              keyExtractor={(song, index) => `hs-recent-${song?.id || index}`}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              removeClippedSubviews={false}
              renderItem={({ item: song }) => (
                <RecentCard
                  item={song}
                  isCurrent={currentSong?.id === song?.id}
                  isPlaying={isPlaying}
                  onPress={(s: Song) => playSong(s, safeRecents)}
                  Colors={Colors}
                />
              )}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
            />
          )}
        </View>

        {/* Playlists Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Playlists</Text>
          {playlists.length === 0 ? (
            <TouchableOpacity 
              style={styles.emptyPlaylistCard}
              onPress={() => {
                setCreateModalVisible(true);
              }}
            >
              <Ionicons name="add-circle-outline" size={32} color={Colors.primary} />
              <Text style={styles.emptyPlaylistText}>Create your first playlist</Text>
            </TouchableOpacity>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalList}>
              {playlists.map((playlist) => (
                <TouchableOpacity
                  key={playlist.id}
                  style={styles.playlistCard}
                  onPress={() => {
                    navigation.navigate('PlaylistDetail', { playlistId: playlist.id });
                  }}
                >
                  <Image
                    source={getPlaylistArt(playlist.id)}
                    style={styles.playlistArt}
                  />
                  <Text style={styles.playlistName} numberOfLines={1}>{playlist.name}</Text>
                  <Text style={styles.playlistSub}>{playlist.songIds.length} songs</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <RecentlyAddedModal
          visible={isRecentModalVisible}
          songs={recentlyAdded}
          onClose={() => setRecentModalVisible(false)}
          onPlaySong={(song) => playSong(song)}
        />

        <CreatePlaylistModal
          visible={isCreateModalVisible}
          onClose={() => setCreateModalVisible(false)}
          onCreate={(name) => {
            createPlaylist(name);
            setCreateModalVisible(false);
          }}
        />
      </ScrollView>
    </View>
  );
}

export const HomeScreen = React.memo(HomeScreenMain);

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scroll: { paddingBottom: 100 },
  hero: {
    minHeight: 180,
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: Spacing.xl,
    overflow: 'hidden',
    position: 'relative',
  },
  heroContent: { zIndex: 1 },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    color: Colors.text,
    fontSize: FontSize.xxxl,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroSubtitle: {
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    letterSpacing: 0.5,
  },
  decor1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(123,47,190,0.15)',
    right: -60,
    top: -60,
  },
  decor2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(224,64,251,0.1)',
    right: 60,
    bottom: -30,
  },
  section: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: Spacing.md,
  },
  nowPlayingCard: {
    borderRadius: Radius.lg,
    overflow: 'hidden',
    ...Shadow.card,
  },
  nowPlayingGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  nowPlayingArt: {
    width: 60,
    height: 60,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
  },
  nowPlayingInfo: { flex: 1 },
  nowPlayingTitle: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '700',
    marginBottom: 3,
  },
  nowPlayingArtist: {
    color: Colors.textSecondary,
    fontSize: FontSize.sm,
    marginBottom: 6,
  },
  nowPlayingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.subtext,
  },
  dotActive: {
    backgroundColor: Colors.accent,
  },
  badgeText: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  emptyHero: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyHeroText: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  emptyHeroSub: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    marginTop: Spacing.xs,
  },
  horizontalList: {
    gap: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  recentTitle: {
    color: Colors.text,
    fontSize: FontSize.sm,
    fontWeight: '600',
    padding: Spacing.sm,
    paddingBottom: 2,
  },
  recentArtist: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
    paddingHorizontal: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  emptyLibrary: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  emptyText: {
    color: Colors.text,
    fontSize: FontSize.lg,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  emptySubText: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  emptyPlaylistCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    marginTop: Spacing.sm,
  },
  emptyPlaylistText: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginTop: Spacing.md,
  },
  playlistCard: {
    width: 140,
    marginRight: Spacing.md,
  },
  playlistArt: {
    width: 140,
    height: 140,
    borderRadius: Radius.xl,
    backgroundColor: 'rgba(123, 47, 190, 0.1)',
    marginBottom: Spacing.sm,
  },
  playlistName: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '700',
    marginBottom: 2,
  },
  playlistSub: {
    color: Colors.subtext,
    fontSize: FontSize.xs,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    alignItems: 'center',
    paddingVertical: Spacing.lg,
    gap: Spacing.xs,
    ...Shadow.card,
  },
  statValue: {
    color: Colors.text,
    fontSize: FontSize.xxl,
    fontWeight: '800',
  },
  statLabel: {
    color: Colors.subtext,
    fontSize: FontSize.sm,
  },
});
