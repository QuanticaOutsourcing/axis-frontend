import { configureStore } from '@reduxjs/toolkit';
import walletReducer from './slices/walletSlice';
import notificationReducer from './slices/notificationSlice';
import userReducer from './slices/userSlice';
import gameReducer from './slices/gameSlice';
import promotionReducer from './slices/promotionSlice';

export const makeStore = () => {
  return configureStore({
    reducer: {
      wallet: walletReducer,
      notifications: notificationReducer,
      user: userReducer,
      game: gameReducer,
      promotion: promotionReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }),
  });
};

// Infer types
export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
