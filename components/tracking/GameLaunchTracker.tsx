'use client';

import { useEffect, useRef } from 'react';
import { useAppSelector } from '@/lib/redux/hooks';
import { selectActiveGame } from '@/lib/redux/slices/gameSlice';
import { optimoveTracking } from '@/lib/services/optimove-tracking';

export function GameLaunchTracker() {
  const activeGame = useAppSelector(selectActiveGame);
  const lastGameId = useRef<string | null>(null);

  useEffect(() => {
    if (activeGame && activeGame.id !== lastGameId.current) {
      lastGameId.current = activeGame.id;
      optimoveTracking.trackGameLaunch(
        activeGame.id,
        activeGame.provider,
        activeGame.type || 'unknown'
      );
    } else if (!activeGame) {
      lastGameId.current = null;
    }
  }, [activeGame]);

  return null;
}
