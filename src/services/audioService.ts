import { createAudioPlayer, setAudioModeAsync, AudioPlayer, AudioStatus, requestNotificationPermissionsAsync } from 'expo-audio';
import { Image, Platform } from 'react-native';
import { Asset } from 'expo-asset';
import { getSongArt } from '../constants/Assets';

export interface Song {
  id: string;
  title: string;
  artist: string;
  uri: string;
  duration: number; // ms
  albumArt?: string;
  addedAt: number;
  isFavorite?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  songIds: string[];
  createdAt: number;
}

export type RepeatMode = 'none' | 'one' | 'all';

type StatusCallback = (status: {
  isPlaying: boolean;
  position: number;
  duration: number;
  isFinished: boolean;
  currentSong: Song | null;
}) => void;

class AudioService {
  private player: AudioPlayer | null = null;
  private currentSong: Song | null = null;
  private subscribers: StatusCallback[] = [];
  private loadMutex: Promise<void> | null = null;
  onRemoteNext: (() => void) | null = null;
  onRemotePrevious: (() => void) | null = null;

  async init() {
    if (Platform.OS === 'android') {
      await requestNotificationPermissionsAsync();
    }
    await setAudioModeAsync({
      shouldPlayInBackground: true,
      playsInSilentMode: true,
      interruptionMode: 'doNotMix'
    });
  }

  subscribe(cb: StatusCallback) {
    this.subscribers.push(cb);
    return () => {
      this.subscribers = this.subscribers.filter((s) => s !== cb);
    };
  }

  private notify(status: AudioStatus) {
    if (!status.isLoaded) return;
    const s = {
      isPlaying: status.playing,
      position: status.currentTime * 1000,
      duration: status.duration * 1000,
      isFinished: status.didJustFinish,
      currentSong: this.currentSong,
    };
    this.subscribers.forEach((cb) => cb(s));
  }

  async loadSong(song: Song): Promise<void> {
    // Chain the previous mutex to ensure strict sequential execution
    const previousLoad = this.loadMutex || Promise.resolve();
    
    const currentLoad = (async () => {
      try {
        await previousLoad;
        await this.stop();
        this.currentSong = song;
        
        console.log(`[AudioService] Loading: ${song.title}`);
        this.player = createAudioPlayer(
          { uri: song.uri }, 
          { updateInterval: 500 }
        );

        this.player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
          this.notify(status);
        });

        // Fetch and resolve artwork to a real local URI or valid remote URL
        const artSource = getSongArt(song);
        let artworkUrl: string | undefined;

        try {
          if (typeof artSource === 'number') {
            const asset = Asset.fromModule(artSource);
            await asset.downloadAsync();
            artworkUrl = asset.localUri || asset.uri;
          } else if (artSource && typeof artSource === 'object' && 'uri' in (artSource as any)) {
            artworkUrl = (artSource as any).uri;
          }
        } catch (e) {
          console.warn('[AudioService] Failed to resolve artwork:', e);
        }

        // Native java.net.URL needs a protocol.
        if (artworkUrl && !artworkUrl.includes('://')) {
          artworkUrl = 'file://' + artworkUrl; 
        }

        const metadata = {
          title: song.title,
          artist: song.artist,
          albumTitle: 'VibX',
          artworkUrl: artworkUrl || song.albumArt || undefined,
        };

        this.player?.setActiveForLockScreen(true, metadata, {
          showSeekForward: false,
          showSeekBackward: false,
          showNext: true,
          showPrevious: true,
          // Backup property names just in case of version mismatch
          showNextTrack: true,
          showPreviousTrack: true,
        } as any);

        // Listen for remote commands
        this.player?.addListener('remoteNext', () => {
          console.log('[AudioService] Remote Next received');
          this.onRemoteNext?.();
        });
        this.player?.addListener('remotePrevious', () => {
          console.log('[AudioService] Remote Previous received');
          this.onRemotePrevious?.();
        });
        
        this.player?.play();
      } catch (error) {
        console.error('[AudioService] loadSong error:', error);
        throw error;
      }
    })();

    this.loadMutex = currentLoad;
    
    try {
      await currentLoad;
    } finally {
      // Clean up the mutex if we are the last one in the chain
      if (this.loadMutex === currentLoad) {
        this.loadMutex = null;
      }
    }
  }

  async play() {
    this.player?.play();
  }

  async pause() {
    this.player?.pause();
  }

  async seek(ms: number) {
    if (this.player) {
      await this.player.seekTo(ms / 1000);
    }
  }

  async stop() {
    if (this.player) {
      try {
        this.player.pause();
        this.player.remove();
      } catch (e) {
        console.error('[AudioService] stop error:', e);
      }
      this.player = null;
    }
  }

  getCurrent(): Song | null {
    return this.currentSong;
  }
}

export const audioService = new AudioService();
