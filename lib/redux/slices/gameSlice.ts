import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ActiveGame {
  id: string;
  title: string;
  provider: string;
  imageUrl?: string;
  type?: string;
}

interface GameState {
  activeGame: ActiveGame | null;
}

const initialState: GameState = {
  activeGame: null,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setActiveGame: (state, action: PayloadAction<ActiveGame>) => {
      state.activeGame = action.payload;
    },
    clearActiveGame: (state) => {
      state.activeGame = null;
    },
  },
});

export const { setActiveGame, clearActiveGame } = gameSlice.actions;
export default gameSlice.reducer;

export const selectActiveGame = (state: { game: GameState }) => state.game.activeGame;
