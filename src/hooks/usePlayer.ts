import { useState, useEffect, useCallback, useRef } from 'react';
import { audioService, Song } from '../services/audioService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type RepeatMode = 'none' | 'one' | 'all';

const RECENTS_KEY = '@vibx_recents';
const MAX_RECENTS = 10;

interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  queue: Song[];
  queueIndex: number;
  shuffle: boolean;
  repeat: RepeatMode;
  isLoading: boolean;
  recents: Song[];
}

export function usePlayer() {
  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    isPlaying: false,
    queue: [],
    queueIndex: 0,
    shuffle: false,
    repeat: 'none',
    isLoading: false,
    recents: [],
  });

  const shuffledIndices = useRef<number[]>([]);
  const currentSongIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef(false);
  const isLoadingRef = useRef(false);
  const positionRef = useRef(0);
  const hasHydratedRecentsRef = useRef(false);
  const persistRecentsQueueRef = useRef<Promise<void>>(Promise.resolve());

  const handleSongFinished = useCallback(() => {
    setState((prev) => {
      const { repeat, queue, queueIndex, shuffle } = prev;
      const safeQueue = sanitizeQueue(queue);
      if (safeQueue.length === 0) {
        isLoadingRef.current = false;
        return { ...prev, isPlaying: false, queue: [] };
      }
      const boundedIndex = Math.max(0, Math.min(queueIndex, safeQueue.length - 1));
      if (repeat === 'one') {
        audioService.seek(0).then(() => {
          isLoadingRef.current = false;
          audioService.play();
        });
        return prev;
      }
      let nextIndex = boundedIndex;
      if (shuffle) {
        const idx = shuffledIndices.current.indexOf(boundedIndex);
        const nextShuffled = shuffledIndices.current[(idx + 1) % shuffledIndices.current.length];
        nextIndex = nextShuffled;
      } else {
        nextIndex = boundedIndex + 1;
      }
      if (nextIndex >= safeQueue.length) {
        if (repeat === 'all') {
          nextIndex = 0;
        } else {
          isLoadingRef.current = false;
          return { ...prev, isPlaying: false, queue: safeQueue };
        }
      }
      const nextSong = safeQueue[nextIndex];
      
      audioService.loadSong(nextSong).finally(() => {
        isLoadingRef.current = false;
      });
      currentSongIdRef.current = nextSong.id;

      const newRecents = computeNewRecents(nextSong, prev.recents);
      
      return { 
        ...prev, 
        queue: safeQueue,
        currentSong: nextSong, 
        queueIndex: nextIndex,
        recents: newRecents,
      };
    });
  }, []);

  function normalizeRecentSong(value: unknown): Song | null {
    if (!value || typeof value !== 'object') return null;
    const raw = value as Partial<Song>;
    
    // We need at least an ID and a Title to show anything
    if (!raw.id || !raw.title) return null;
    
    return {
      id: String(raw.id),
      title: String(raw.title),
      uri: raw.uri ? String(raw.uri) : '',
      artist: raw.artist ? String(raw.artist) : 'Unknown',
      duration: typeof raw.duration === 'number' ? raw.duration : 0,
      addedAt: typeof raw.addedAt === 'number' ? raw.addedAt : Date.now(),
      albumArt: raw.albumArt || undefined,
      isFavorite: !!raw.isFavorite,
    };
  }

  function sanitizeRecents(rawRecents: unknown): Song[] {
    if (!Array.isArray(rawRecents)) return [];
    const seen = new Set<string>();
    const output: Song[] = [];
    for (const item of rawRecents) {
      const normalized = normalizeRecentSong(item);
      if (!normalized || seen.has(normalized.id)) continue;
      seen.add(normalized.id);
      output.push(normalized);
      if (output.length >= MAX_RECENTS) break;
    }
    return output;
  }

  function sanitizeQueue(rawQueue: unknown, fallbackSong?: Song): Song[] {
    const base = Array.isArray(rawQueue) ? rawQueue : [];
    const seen = new Set<string>();
    const output: Song[] = [];
    for (const item of base) {
      const normalized = normalizeRecentSong(item);
      if (!normalized || seen.has(normalized.id)) continue;
      seen.add(normalized.id);
      output.push(normalized);
    }
    if (fallbackSong) {
      const normalizedFallback = normalizeRecentSong(fallbackSong);
      if (normalizedFallback && !seen.has(normalizedFallback.id)) {
        output.push(normalizedFallback);
      }
    }
    return output;
  }

  // Pure in-memory computation — no AsyncStorage calls, uses existing recents state
  function computeNewRecents(song: Song, currentRecents: Song[]): Song[] {
    const normalizedSong = normalizeRecentSong(song);
    if (!normalizedSong) return Array.isArray(currentRecents) ? currentRecents : [];
    
    // Filter out the existing version of the song while preserving exact object references
    const filtered = (Array.isArray(currentRecents) ? currentRecents : [])
      .filter((s): s is Song => s !== null && s.id !== normalizedSong.id);
      
    return [normalizedSong, ...filtered].slice(0, MAX_RECENTS);
  }

  // Write-only persistence
  async function persistRecents(newRecents: Song[]): Promise<void> {
    if (!newRecents || newRecents.length === 0) return;
    try {
      await AsyncStorage.setItem(RECENTS_KEY, JSON.stringify(newRecents));
    } catch (error) {
      console.error('[usePlayer] persistRecents error:', error);
    }
  }

  async function loadRecents(): Promise<Song[]> {
    try {
      const raw = await AsyncStorage.getItem(RECENTS_KEY);
      return raw ? sanitizeRecents(JSON.parse(raw)) : [];
    } catch {
      return [];
    }
  }

  const playSong = useCallback(async (song: Song, queue?: Song[]) => {
    const normalizedSong = normalizeRecentSong(song);
    if (!normalizedSong) return;

    // Immediate check using refs to prevent rapid-click overlaps
    if (currentSongIdRef.current === normalizedSong.id && (isPlayingRef.current || isLoadingRef.current)) {
      return;
    }

    // Set immediate markers
    isLoadingRef.current = true;
    currentSongIdRef.current = normalizedSong.id;
    
    try {
      const newQueue = sanitizeQueue(queue ?? [normalizedSong], normalizedSong);
      if (newQueue.length === 0) {
        isLoadingRef.current = false;
        return;
      }
      const idx = newQueue.findIndex((s) => s.id === normalizedSong.id);
      shuffledIndices.current = newQueue.map((_, i) => i).sort(() => Math.random() - 0.5);

      // Optimistic instant UI update — recents updated in-memory with the original song object
      setState((prev) => {
        const newRecents = computeNewRecents(song, prev.recents);
        return {
          ...prev,
          currentSong: song,
          queue: newQueue,
          queueIndex: idx >= 0 ? idx : 0,
          isPlaying: true,
          isLoading: false,
          recents: newRecents,
        };
      });
      isLoadingRef.current = false;

      await audioService.stop();
      await audioService.loadSong(normalizedSong);

    } catch (error) {
      console.error('[usePlayer] playSong error:', error);
      setState((prev) => ({ ...prev, isLoading: false }));
      isLoadingRef.current = false;
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    // Optimistic instant UI update
    setState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
    isPlayingRef.current = !state.isPlaying;

    // Fire and forget audio engine commands
    if (state.isPlaying) {
      audioService.pause();
    } else {
      audioService.play();
    }
  }, [state.isPlaying]);

  const seek = useCallback(async (ms: number) => {
    await audioService.seek(ms);
  }, []);

  const skipNext = useCallback(() => {
    setState((prev) => {
      const { queue, queueIndex, shuffle, repeat } = prev;
      const safeQueue = sanitizeQueue(queue);
      if (safeQueue.length === 0) return prev;
      const boundedIndex = Math.max(0, Math.min(queueIndex, safeQueue.length - 1));
      let nextIndex = queueIndex + 1;
      if (shuffle) {
        const idx = shuffledIndices.current.indexOf(boundedIndex);
        nextIndex = shuffledIndices.current[(idx + 1) % shuffledIndices.current.length];
      }
      if (nextIndex >= safeQueue.length) {
        nextIndex = repeat === 'all' ? 0 : boundedIndex;
      }
      const next = safeQueue[nextIndex];
      if (next) {
        audioService.loadSong(next);
        currentSongIdRef.current = next.id;

        const newRecents = computeNewRecents(next, prev.recents);

        return { 
          ...prev, 
          queue: safeQueue,
          currentSong: next, 
          queueIndex: nextIndex,
          recents: newRecents,
        };
      }
      return prev;
    });
  }, []);

  const skipPrev = useCallback(() => {
    setState((prev) => {
      const { queue, queueIndex } = prev;
      const safeQueue = sanitizeQueue(queue);
      if (safeQueue.length === 0) return prev;
      const boundedIndex = Math.max(0, Math.min(queueIndex, safeQueue.length - 1));
      if (positionRef.current > 3000) {
        audioService.seek(0);
        return prev;
      }
      let prevIndex = boundedIndex - 1;
      if (prevIndex < 0) prevIndex = safeQueue.length - 1;
      const prev2 = safeQueue[prevIndex];
      if (prev2) {
        audioService.loadSong(prev2);
        currentSongIdRef.current = prev2.id;

        const newRecents = computeNewRecents(prev2, prev.recents);

        return { 
          ...prev, 
          queue: safeQueue,
          currentSong: prev2, 
          queueIndex: prevIndex,
          recents: newRecents,
        };
      }
      return prev;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setState((prev) => {
      const newShuffle = !prev.shuffle;
      if (newShuffle) {
        shuffledIndices.current = prev.queue.map((_, i) => i).sort(() => Math.random() - 0.5);
      }
      return { ...prev, shuffle: newShuffle };
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setState((prev) => {
      const modes: RepeatMode[] = ['none', 'all', 'one'];
      const idx = modes.indexOf(prev.repeat);
      return { ...prev, repeat: modes[(idx + 1) % modes.length] };
    });
  }, []);

  const playNext = useCallback((song: Song) => {
    setState((prev) => {
      const { queue, queueIndex } = prev;
      const newQueue = [...queue];
      // Remove if already in queue to avoid duplicates in strange places
      const existingIdx = newQueue.findIndex((s) => s.id === song.id);
      if (existingIdx !== -1) {
        newQueue.splice(existingIdx, 1);
      }
      // Insert after current
      const insertIdx = queue.length === 0 ? 0 : queueIndex + 1;
      newQueue.splice(insertIdx, 0, song);
      return { ...prev, queue: newQueue };
    });
  }, []);

  const addToQueue = useCallback((song: Song) => {
    setState((prev) => {
      const { queue } = prev;
      if (queue.some((s) => s.id === song.id)) return prev;
      return { ...prev, queue: [...queue, song] };
    });
  }, []);

  const reorderQueue = useCallback((newQueue: Song[]) => {
    setState((prev) => {
      // Find the new index of the current song if it exists
      const newIndex = prev.currentSong 
        ? newQueue.findIndex((s) => s.id === prev.currentSong!.id)
        : prev.queueIndex;
      
      return { 
        ...prev, 
        queue: newQueue,
        queueIndex: newIndex >= 0 ? newIndex : prev.queueIndex
      };
    });
  }, []);

  useEffect(() => {
    const unsub = audioService.subscribe((status) => {
      positionRef.current = status.position;
      
      const playingChanged = isPlayingRef.current !== status.isPlaying;
      const songChanged = currentSongIdRef.current !== status.currentSong?.id;

      if (playingChanged || songChanged) {
        isPlayingRef.current = status.isPlaying;
        currentSongIdRef.current = status.currentSong?.id || null;
        
        setState((prev) => ({
          ...prev,
          isPlaying: status.isPlaying,
          currentSong: songChanged ? status.currentSong : prev.currentSong,
        }));
      }
      
      if (status.isFinished && !isLoadingRef.current) {
        isLoadingRef.current = true;
        handleSongFinished();
      }
    });

    // Initial load of recents
    let isMounted = true;
    loadRecents()
      .then((loadedRecents) => {
        if (!isMounted) return;
        
        setState((prev) => {
          // Merge logic: Put current in-memory recents (newly played session songs) at the top,
          // then append loaded history, removing duplicates.
          const inMemory = prev.recents || [];
          const seen = new Set(inMemory.map(s => s.id));
          const combined = [...inMemory];
          
          for (const s of loadedRecents) {
            if (!seen.has(s.id)) {
              seen.add(s.id);
              combined.push(s);
            }
          }
          
          return { ...prev, recents: combined.slice(0, MAX_RECENTS) };
        });
        
        // Mark as hydrated AFTER the state update is queued to ensure first persist doesn't clear history
        setTimeout(() => {
          if (isMounted) hasHydratedRecentsRef.current = true;
        }, 100);
      })
      .catch(() => {
        if (isMounted) hasHydratedRecentsRef.current = true;
      });

    // Handle remote skip commands from notification bar
    audioService.onRemoteNext = () => {
      skipNext();
    };
    audioService.onRemotePrevious = () => {
      skipPrev();
    };

    return () => {
      isMounted = false;
      unsub();
      audioService.onRemoteNext = null;
      audioService.onRemotePrevious = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipNext, skipPrev]);

  // Handle recents persistence separately to keep updaters pure
  useEffect(() => {
    if (hasHydratedRecentsRef.current && state.recents.length > 0) {
      persistRecents(state.recents);
    }
  }, [state.recents]);

  return {
    ...state,
    playSong,
    playNext,
    addToQueue,
    reorderQueue,
    togglePlayPause,
    seek,
    skipNext,
    skipPrev,
    toggleShuffle,
    cycleRepeat,
    loadRecents,
  };
}
