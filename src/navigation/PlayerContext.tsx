import React, { createContext, ReactNode, useEffect } from 'react';
import { usePlayer } from '../hooks/usePlayer';
import { useLibrary } from '../hooks/useLibrary';
import { useNetwork } from '../hooks/useNetwork';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';
import { useSleepTimer } from '../hooks/useSleepTimer';

export const PlayerContext = createContext<
  ReturnType<typeof usePlayer> &
    ReturnType<typeof useLibrary> &
    ReturnType<typeof useNetwork> & {
      isPlayerReady: boolean;
      sleepTimer: ReturnType<typeof useSleepTimer>;
    }
>({} as any);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const player = usePlayer();
  const library = useLibrary();
  const network = useNetwork();
  const sleepTimer = useSleepTimer();
  
  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    async function init() {
      await storageService.init();
      await audioService.init();
      setIsReady(true);
    }
    init();
  }, []);

  return (
    <PlayerContext.Provider
      value={{
        ...player,
        ...library,
        ...network,
        isPlayerReady: isReady,
        sleepTimer,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}
