import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface UserPromotion {
  id: string;
  promotionId: string;
  title: string;
  subtitle?: string | null;
  description?: string | null;
  image?: string | null;
  type: string;
  givenAt: string;
  seenAt?: string | null;
  acceptedAt?: string | null;
  expiresAt?: string | null;
  redeemedAt?: string | null;
  isExpired: boolean;
  grantNode?: any;
  ctaText?: string | null;
  ctaHref?: string | null;
}

export interface CampaignMessage {
  id: string;
  title: string;
  body: string;
  ctaText?: string;
  ctaHref?: string;
  image?: string;
  timestamp: string;
}

interface PromotionState {
  activePromotions: UserPromotion[];
  pendingPromotions: UserPromotion[];
  realtimeCampaign: CampaignMessage | null;
  unseenCount: number;
  loading: boolean;
}

const initialState: PromotionState = {
  activePromotions: [],
  pendingPromotions: [],
  realtimeCampaign: null,
  unseenCount: 0,
  loading: false,
};

const promotionSlice = createSlice({
  name: 'promotion',
  initialState,
  reducers: {
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setActivePromotions: (state, action: PayloadAction<UserPromotion[]>) => {
      state.activePromotions = action.payload;
    },
    setPendingPromotions: (state, action: PayloadAction<UserPromotion[]>) => {
      state.pendingPromotions = action.payload;
    },
    addPromotion: (state, action: PayloadAction<UserPromotion>) => {
      const exists = state.activePromotions.some(p => p.id === action.payload.id);
      if (!exists) {
        state.activePromotions.unshift(action.payload);
      }
      if (!action.payload.seenAt) {
        const pendingExists = state.pendingPromotions.some(p => p.id === action.payload.id);
        if (!pendingExists) {
          state.pendingPromotions.unshift(action.payload);
        }
      }
    },
    updatePromotion: (state, action: PayloadAction<{ id: string; changes: Partial<UserPromotion> }>) => {
      const { id, changes } = action.payload;
      const activeIdx = state.activePromotions.findIndex(p => p.id === id);
      if (activeIdx !== -1) {
        state.activePromotions[activeIdx] = { ...state.activePromotions[activeIdx], ...changes };
      }
      if (changes.seenAt || changes.acceptedAt || changes.redeemedAt) {
        state.pendingPromotions = state.pendingPromotions.filter(p => p.id !== id);
      }
    },
    removePromotion: (state, action: PayloadAction<string>) => {
      state.activePromotions = state.activePromotions.filter(p => p.id !== action.payload);
      state.pendingPromotions = state.pendingPromotions.filter(p => p.id !== action.payload);
    },
    setRealtimeCampaign: (state, action: PayloadAction<CampaignMessage>) => {
      state.realtimeCampaign = action.payload;
    },
    clearRealtimeCampaign: (state) => {
      state.realtimeCampaign = null;
    },
    setPromotionUnseenCount: (state, action: PayloadAction<number>) => {
      state.unseenCount = action.payload;
    },
    resetPromotions: () => initialState,
  },
});

export const {
  setLoading,
  setActivePromotions,
  setPendingPromotions,
  addPromotion,
  updatePromotion,
  removePromotion,
  setRealtimeCampaign,
  clearRealtimeCampaign,
  setPromotionUnseenCount,
  resetPromotions,
} = promotionSlice.actions;

export const selectActivePromotions = (state: { promotion: PromotionState }) => state.promotion.activePromotions;
export const selectPendingPromotions = (state: { promotion: PromotionState }) => state.promotion.pendingPromotions;
export const selectRealtimeCampaign = (state: { promotion: PromotionState }) => state.promotion.realtimeCampaign;
export const selectPromotionUnseenCount = (state: { promotion: PromotionState }) => state.promotion.unseenCount;
export const selectPromotionLoading = (state: { promotion: PromotionState }) => state.promotion.loading;

export default promotionSlice.reducer;
