import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface WalletState {
  GCAmount: number;    // Gold Coins (per giocare)
  SCAmount: number;    // Sweep Coins (riscattabili)
  lastUpdated?: string;
  error?: string | null;
}

const initialState: WalletState = {
  GCAmount: 0,
  SCAmount: 0,
  lastUpdated: undefined,
  error: null,
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    // Direct setters (usati da WebSocket updates)
    setGCAmount: (state, action: PayloadAction<number>) => {
      state.GCAmount = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    setSCAmount: (state, action: PayloadAction<number>) => {
      state.SCAmount = action.payload;
      state.lastUpdated = new Date().toISOString();
    },

    // Set both at once
    setWalletBalances: (state, action: PayloadAction<{ gc: number; sc: number }>) => {
      state.GCAmount = action.payload.gc;
      state.SCAmount = action.payload.sc;
      state.lastUpdated = new Date().toISOString();
    },
    
    // Utilities
    addGCAmount: (state, action: PayloadAction<number>) => {
      state.GCAmount += action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    
    subtractSCAmount: (state, action: PayloadAction<number>) => {
      state.SCAmount = Math.max(0, state.SCAmount - action.payload);
      state.lastUpdated = new Date().toISOString();
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    
    resetWallet: (state) => {
      state.GCAmount = 0;
      state.SCAmount = 0;
      state.lastUpdated = undefined;
      state.error = null;
    },
  },
});

export const { 
  setGCAmount, 
  setSCAmount, 
  setWalletBalances,
  addGCAmount, 
  subtractSCAmount,
  setError,
  resetWallet 
} = walletSlice.actions;

// Selectors
export const selectGCAmount = (state: { wallet: WalletState }) => state.wallet.GCAmount;
export const selectSCAmount = (state: { wallet: WalletState }) => state.wallet.SCAmount;
export const selectWallet = (state: { wallet: WalletState }) => ({
  GCAmount: state.wallet.GCAmount,
  SCAmount: state.wallet.SCAmount,
  lastUpdated: state.wallet.lastUpdated,
});

export default walletSlice.reducer;
