import React, { useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Spacing, Radius, FontSize, Shadow } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { AlbumArt } from '../components/AlbumArt';
import { PlayerControls } from '../components/PlayerControls';
import { SeekBar } from '../components/SeekBar';
import { PlayerContext } from '../navigation/PlayerContext';

export function PlayerScreen({ navigation }: any) {
  const {
    currentSong,
    isPlaying,
    shuffle,
    repeat,
    togglePlayPause,
    seek,
    skipNext,
    skipPrev,
    toggleShuffle,
    cycleRepeat,
    toggleVibe,
    allSongs,
  } = useContext(PlayerContext);
  const { Colors, Gradients, Shadow } = useTheme();
  const styles = React.useMemo(() => createStyles(Colors, Shadow), [Colors, Shadow]);

  if (!currentSong) {
    return (
      <View style={styles.empty}>
        <Ionicons name="musical-notes-outline" size={64} color={Colors.subtext} />
        <Text style={styles.emptyText}>Nothing Playing</Text>
        <Text style={styles.emptySubText}>Go to Library and tap a song</Text>
        <TouchableOpacity onPress={() => { if (navigation.canGoBack()) navigation.goBack(); }} style={styles.backBtn}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isVibed = allSongs.find((s) => s.id === currentSong.id)?.isFavorite || false;

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.background, 'rgba(0,0,0,0.8)', Colors.background]}
        style={StyleSheet.absoluteFill}
        locations={[0, 0.4, 0.9]}
      />
      {/* Bottom Vignette */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.6)']}
        style={[StyleSheet.absoluteFill, { top: '60%' }]}
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.mainContent}>
          {/* Top section: Top bar */}
          <View style={styles.topBar}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backCircle}
            >
              <Ionicons name="chevron-down" size={24} color={Colors.text} />
            </TouchableOpacity>
            <View style={styles.titleCenter}>
              <Text style={styles.topLabel}>NOW PLAYING</Text>
            </View>
            <TouchableOpacity
              style={styles.backCircle}
              onPress={() => navigation.navigate('Queue')}
            >
              <Ionicons name="ellipsis-horizontal" size={20} color={Colors.text} />
            </TouchableOpacity>
          </View>

          {/* Middle section: Art and Info */}
          <View style={styles.centerSection}>
            <View style={styles.artContainer}>
              <View style={styles.artGlowBase} />
              <AlbumArt
                uri={currentSong.albumArt}
                songId={currentSong.id}
                size={280}
                isPlaying={isPlaying}
                rotating={true}
              />
            </View>

            <View style={styles.songInfo}>
              <Text style={styles.songTitle} numberOfLines={2}>
                {currentSong.title}
              </Text>
              <Text style={styles.artistName} numberOfLines={1}>
                {currentSong.artist.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Bottom section: Actions, Progress, Controls */}
          <View style={styles.bottomSection}>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.glassBtn}
                onPress={() => toggleVibe(currentSong.id)}
              >
                <Ionicons
                  name={isVibed ? "heart" : "heart-outline"}
                  size={22}
                  color={isVibed ? Colors.primary : Colors.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity style={styles.glassBtn}>
                <Ionicons name="share-social-outline" size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <SeekBar onSeek={seek} />

            <PlayerControls
              isPlaying={isPlaying}
              onPlayPause={togglePlayPause}
              onNext={skipNext}
              onPrev={skipPrev}
              shuffle={shuffle}
              onToggleShuffle={toggleShuffle}
              repeat={repeat}
              onCycleRepeat={cycleRepeat}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const createStyles = (Colors: any, Shadow: any) => StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  safeArea: { flex: 1 },
  mainContent: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: Platform.OS === 'ios' ? 0 : Spacing.md,
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSection: {
    paddingBottom: Spacing.lg,
  },
  empty: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  emptyText: {
    color: Colors.text,
    fontSize: FontSize.xl,
    fontWeight: '700',
  },
  emptySubText: {
    color: Colors.subtext,
    fontSize: FontSize.md,
  },
  backBtn: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  backBtnText: {
    color: Colors.text,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    paddingTop: 50,
    zIndex: 100,
    elevation: 10,
  },
  backCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  titleCenter: { flex: 1, alignItems: 'center' },
  topLabel: {
    color: Colors.textSecondary,
    fontSize: FontSize.xs - 1,
    fontWeight: '800',
    letterSpacing: 3,
  },
  artContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl, // Reduced slightly for better fit
    minHeight: 340, // Match S (size 280 + 60)
  },
  artGlowBase: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: Colors.primary,
    opacity: 0.2,
    transform: [{ scale: 1.6 }],
  },
  songInfo: {
    paddingHorizontal: Spacing.xl * 1.5,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  songTitle: {
    color: Colors.text,
    fontSize: FontSize.xxxl,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 4,
    lineHeight: 40,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  artistName: {
    color: Colors.primary,
    fontSize: FontSize.md,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 2,
    opacity: 0.9,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xxl,
    marginTop: Spacing.xxl, // Pushes this row lower down
    marginBottom: Spacing.lg,
  },
  glassBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  spacer: { height: Spacing.lg },
});
