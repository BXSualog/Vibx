import { useState, useEffect, useCallback, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { storageService } from '../services/storageService';
import { Song, Playlist } from '../services/audioService';

export type SortOrder = 'az' | 'recent' | 'playlist';

export function useLibrary() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('recent');
  const [isLoading, setIsLoading] = useState(true);

  const isSyncingRef = useRef(false);
  const syncCountRef = useRef(0);
  const isSyncLoopRunningRef = useRef(false);

  const loadLibrary = useCallback(async () => {
    setIsLoading(true);
    try {
      const [lib, pList] = await Promise.all([
        storageService.loadLibrary(),
        storageService.loadPlaylists(),
      ]);
      
      let currentPlaylists = pList ?? [];
      
      // Ensure "Vibed" playlist exists
      if (!currentPlaylists.some(p => p.name === 'Vibed')) {
        const vibedPlaylist: Playlist = {
          id: 'vibed-playlist-' + Date.now(),
          name: 'Vibed',
          songIds: lib.filter(s => s.isFavorite).map(s => s.id), // Initialize with existing favorites if any
          createdAt: Date.now(),
        };
        currentPlaylists = [vibedPlaylist, ...currentPlaylists];
        await storageService.savePlaylists(currentPlaylists);
      }

      setSongs(lib);
      setPlaylists(currentPlaylists);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAutoSync = useCallback(async () => {
    if (isSyncingRef.current) return;
    isSyncingRef.current = true;
    try {
      const added = await storageService.syncLocalDownloads();
      if (added > 0) {
        await loadLibrary();
      }
    } catch (err) {
      // Silently fail for auto-sync to avoid bothering user
    } finally {
      isSyncingRef.current = false;
    }
  }, [loadLibrary]);

  const startTimerSync = useCallback(() => {
    if (isSyncLoopRunningRef.current) return;
    isSyncLoopRunningRef.current = true;
    syncCountRef.current = 0;

    const runLoop = async () => {
      while (isSyncLoopRunningRef.current && syncCountRef.current < 10) {
        await handleAutoSync();
        syncCountRef.current++;
        
        if (isSyncLoopRunningRef.current && syncCountRef.current < 10) {
          await new Promise(resolve => setTimeout(resolve, 10000));
        }
      }
      isSyncLoopRunningRef.current = false;
    };

    runLoop();
  }, [handleAutoSync]);

  const stopTimerSync = useCallback(() => {
    isSyncLoopRunningRef.current = false;
  }, []);

  useEffect(() => {
    loadLibrary();

    // Start auto sync initially when hook mounts
    startTimerSync();

    const appStateSubscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        startTimerSync();
      } else if (nextAppState === 'background' || nextAppState === 'inactive') {
        stopTimerSync();
      }
    });

    return () => {
      stopTimerSync();
      appStateSubscription.remove();
    };
  }, [loadLibrary, startTimerSync, stopTimerSync]);

  const addSong = useCallback((song: Song) => {
    setSongs((prev) => [song, ...prev]);
  }, []);

  const deleteSong = useCallback(async (songId: string) => {
    await storageService.deleteSong(songId);
    setSongs((prev) => prev.filter((s) => s.id !== songId));
    // Also remove from playlists
    setPlaylists((prev) => {
      const updated = prev.map((p) => ({
        ...p,
        songIds: p.songIds.filter((id) => id !== songId),
      }));
      storageService.savePlaylists(updated);
      return updated;
    });
  }, []);

  const createPlaylist = useCallback(async (name: string) => {
    const newPlaylist: Playlist = {
      id: Date.now().toString(),
      name,
      songIds: [],
      createdAt: Date.now(),
    };
    setPlaylists((prev) => {
      const updated = [newPlaylist, ...prev];
      storageService.savePlaylists(updated);
      return updated;
    });
    return newPlaylist;
  }, []);

  const deletePlaylist = useCallback(async (playlistId: string) => {
    setPlaylists((prev) => {
      const playlistToDelete = prev.find(p => p.id === playlistId);
      if (playlistToDelete?.name === 'Vibed') return prev;

      const updated = prev.filter((p) => p.id !== playlistId);
      storageService.savePlaylists(updated);
      return updated;
    });
  }, []);

  const addSongToPlaylist = useCallback(async (playlistId: string, songId: string) => {
    setPlaylists((prev) => {
      const updated = prev.map((p) =>
        p.id === playlistId
          ? { ...p, songIds: p.songIds.includes(songId) ? p.songIds : [...p.songIds, songId] }
          : p
      );
      storageService.savePlaylists(updated);
      return updated;
    });
  }, []);

  const filteredAndSorted = useCallback((): Song[] => {
    let result = [...songs];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) => s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q)
      );
    }
    if (sortOrder === 'az') {
      result.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      // Sort by addedAt descending (newest first), then by title
      result.sort((a, b) => (b.addedAt - a.addedAt) || a.title.localeCompare(b.title));
    }
    return result;
  }, [songs, searchQuery, sortOrder]);

  const toggleVibe = useCallback(async (songId: string) => {
    let isNowFavorite = false;
    
    // 1. Update Song State
    setSongs((prev) => {
      const newSongs = prev.map((s) => {
        if (s.id === songId) {
          isNowFavorite = !s.isFavorite;
          return { ...s, isFavorite: isNowFavorite };
        }
        return s;
      });
      storageService.saveLibrary(newSongs);
      return newSongs;
    });

    // 2. Update Playlist State
    setPlaylists((prev) => {
      const updatedList = prev.map((p) => {
        if (p.name === 'Vibed') {
          const hasSong = p.songIds.includes(songId);
          if (isNowFavorite && !hasSong) {
            return { ...p, songIds: [songId, ...p.songIds] }; // Add to top
          } else if (!isNowFavorite && hasSong) {
            return { ...p, songIds: p.songIds.filter(id => id !== songId) }; // Remove
          }
        }
        return p;
      });
      storageService.savePlaylists(updatedList);
      return updatedList;
    });
  }, []);

  const getRecentlyAdded = useCallback(() => {
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    return songs.filter((s) => s.addedAt > oneDayAgo);
  }, [songs]);

  return {
    songs: filteredAndSorted(),
    allSongs: songs,
    playlists,
    searchQuery,
    setSearchQuery,
    sortOrder,
    setSortOrder,
    isLoading,
    loadLibrary,
    addSong,
    deleteSong,
    toggleVibe,
    getRecentlyAdded,
    createPlaylist,
    deletePlaylist,
    addSongToPlaylist,
  };
}
