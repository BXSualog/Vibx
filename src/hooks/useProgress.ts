import { useState, useEffect } from 'react';
import { audioService } from '../services/audioService';

export function useProgress() {
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    // We subscribe directly to audioService to get updates at ~500ms intervals
    // without triggering global PlayerContext re-renders across the entire app.
    const unsub = audioService.subscribe((status) => {
      setPosition(status.position);
      setDuration(status.duration);
    });
    return () => unsub();
  }, []);

  return { position, duration };
}
