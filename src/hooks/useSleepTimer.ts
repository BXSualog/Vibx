import { useState, useEffect, useRef, useCallback } from 'react';
import { audioService } from '../services/audioService';

export function useSleepTimer() {
  const [timeLeft, setTimeLeft] = useState<number | null>(null); // seconds
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTimeLeft(null);
  }, []);

  const startTimer = useCallback((minutes: number) => {
    stopTimer();
    const seconds = minutes * 60;
    setTimeLeft(seconds);

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === null || prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          audioService.stop(); // Stop the music
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  }, [stopTimer]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    timeLeft,
    isActive: timeLeft !== null,
    startTimer,
    stopTimer,
  };
}
