import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as MediaLibrary from 'expo-media-library';
import { Song, Playlist } from './audioService';
import { sanitizeFilename, ensureDir, MUSIC_DIR } from '../utils/fileHelpers';

const LIBRARY_KEY = '@vibx_library';
const PLAYLISTS_KEY = '@vibx_playlists';
const MIN_DURATION_KEY = '@vibx_min_duration';

class StorageService {
  async init(): Promise<void> {
    await ensureDir(MUSIC_DIR);
  }

  async loadLibrary(): Promise<Song[]> {
    try {
      const raw = await AsyncStorage.getItem(LIBRARY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  async saveLibrary(songs: Song[]): Promise<void> {
    await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(songs));
  }

  async loadPlaylists(): Promise<Playlist[]> {
    try {
      const raw = await AsyncStorage.getItem(PLAYLISTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  async savePlaylists(playlists: Playlist[]): Promise<void> {
    await AsyncStorage.setItem(PLAYLISTS_KEY, JSON.stringify(playlists));
  }

  async saveSong(
    sourceUri: string,
    metadata: { title: string; artist: string; duration?: number }
  ): Promise<Song> {
    await ensureDir(MUSIC_DIR);
    const filename = sanitizeFilename(metadata.title) + '_' + Date.now() + '.mp3';
    const destUri = MUSIC_DIR + filename;

    await FileSystem.copyAsync({ from: sourceUri, to: destUri });

    const song: Song = {
      id: Date.now().toString(),
      title: metadata.title,
      artist: metadata.artist,
      uri: destUri,
      duration: metadata.duration ?? 0,
      addedAt: Date.now(),
    };

    const library = await this.loadLibrary();
    library.unshift(song);
    await this.saveLibrary(library);
    return song;
  }



  async deleteSong(songId: string): Promise<void> {
    const library = await this.loadLibrary();
    const song = library.find((s) => s.id === songId);
    if (song) {
      try {
        await FileSystem.deleteAsync(song.uri, { idempotent: true });
      } catch {}
    }
    const updated = library.filter((s) => s.id !== songId);
    await this.saveLibrary(updated);
  }

  async getMinDuration(): Promise<number> {
    try {
      const val = await AsyncStorage.getItem(MIN_DURATION_KEY);
      return val ? parseInt(val, 10) : 30; // Default 30s
    } catch {
      return 30;
    }
  }

  async setMinDuration(seconds: number): Promise<void> {
    await AsyncStorage.setItem(MIN_DURATION_KEY, seconds.toString());
  }

  async getStorageInfo(): Promise<{ total: number; used: number; free: number }> {
    try {
      const info = await FileSystem.getFreeDiskStorageAsync();
      const total = await FileSystem.getTotalDiskCapacityAsync();
      return { total, used: total - info, free: info };
    } catch {
      return { total: 0, used: 0, free: 0 };
    }
  }

  async syncLocalDownloads(): Promise<number> {
    const { status, canAskAgain, accessPrivileges } = await MediaLibrary.requestPermissionsAsync();
    
    if (status !== 'granted') {
      if (status === 'undetermined') {
        throw new Error('Permission to access media library was not requested yet.');
      }
      
      if (!canAskAgain) {
        throw new Error('Media permission permanently denied. Please enable it in Android Settings > Apps > VibX > Permissions.');
      }
      
      throw new Error('Permission to access media library is required to sync your local downloads.');
    }

    // On some versions/platforms, 'granted' might still mean 'limited'
    const isLimited = accessPrivileges === 'limited';

    const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
    const downloadAlbum = albums.find(
      (a) => {
        const title = a.title.toLowerCase();
        return title === 'download' || title === 'downloads' || title === 'music' || title === 'audio';
      }
    );

    console.log(`[StorageService] Found ${albums.length} albums. Target album: ${downloadAlbum?.title ?? 'None'}`);
    let assets: MediaLibrary.Asset[] = [];
    let hasNextPage = true;
    let endCursor: string | undefined;

    while (hasNextPage) {
      const options: MediaLibrary.AssetsOptions = {
        mediaType: 'audio',
        first: 100,
        after: endCursor,
        sortBy: [[MediaLibrary.SortBy.creationTime, true]],
      };

      if (downloadAlbum) {
        options.album = downloadAlbum;
      }

      const result = await MediaLibrary.getAssetsAsync(options);
      
      let chunk = result.assets;
      if (!downloadAlbum) {
        // Fallback filter
        chunk = chunk.filter(a => {
          const path = a.uri.toLowerCase();
          return path.includes('download') || path.includes('music') || path.includes('audio');
        });
      }

      assets = [...assets, ...chunk];
      hasNextPage = result.hasNextPage;
      endCursor = result.endCursor;

      // Safety break to prevent infinite loops if something goes wrong (though hasNextPage should be reliable)
      if (assets.length > 5000) break; 
    }
    
    console.log(`[StorageService] Total assets discovered: ${assets.length}`);

    const supportedExtensions = ['.mp3', '.m4a', '.wav', '.aac', '.flac', '.ogg'];
    const minDuration = await this.getMinDuration();
    
    const mp3s = assets.filter((a) => {
      const ext = a.filename.substring(a.filename.lastIndexOf('.')).toLowerCase();
      const isShort = a.duration < minDuration;
      return supportedExtensions.includes(ext) && !isShort;
    });
    
    if (mp3s.length === 0) return 0;

    const library = await this.loadLibrary();
    const newSongs: Song[] = [];

    for (const asset of mp3s) {
      const exists = library.some((s) => s.id === asset.id || s.uri === asset.uri);
      if (!exists) {
        const title = asset.filename.replace(/\.[^/.]+$/, '');
        newSongs.push({
          id: asset.id,
          title: title,
          artist: 'Local Device',
          uri: asset.uri,
          duration: asset.duration * 1000,
          addedAt: asset.creationTime || Date.now(),
          albumArt: undefined, // Will be handled by a placeholder if needed in UI
        });
      }
    }

    if (newSongs.length > 0) {
      const updatedLibrary = [...library, ...newSongs];
      await this.saveLibrary(updatedLibrary);
    }

    return newSongs.length;
  }

  async clearCache(): Promise<void> {
    try {
      const cacheDir = (FileSystem as any).cacheDirectory;
      if (cacheDir) {
        const files = await FileSystem.readDirectoryAsync(cacheDir);
        await Promise.all(
          files.map((f) =>
            FileSystem.deleteAsync(cacheDir + f, { idempotent: true })
          )
        );
      }
    } catch {}
  }
}

export const storageService = new StorageService();
