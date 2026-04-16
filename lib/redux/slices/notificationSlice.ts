import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Notification {
  id: string;
  message: string;
  title?: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  data?: Record<string, any>;
}

interface NotificationState {
  notifications: Notification[];
  isConnected: boolean;
  unseenCount: number;
}

const initialState: NotificationState = {
  notifications: [],
  isConnected: false,
  unseenCount: 0,
};

export const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Omit<Notification, 'read'>>) => {
      state.notifications.unshift({
        ...action.payload,
        read: false,
      });
      state.unseenCount += 1;
    },

    setNotifications: (state, action: PayloadAction<Notification[]>) => {
      state.notifications = action.payload;
    },

    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unseenCount = Math.max(0, state.unseenCount - 1);
      }
    },

    markAllAsRead: (state) => {
      state.notifications.forEach(n => n.read = true);
      state.unseenCount = 0;
    },

    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
    },

    setUnseenCount: (state, action: PayloadAction<number>) => {
      state.unseenCount = action.payload;
    },

    resetNotifications: (state) => {
      state.notifications = [];
      state.isConnected = false;
      state.unseenCount = 0;
    },
  },
});

export const { 
  addNotification, 
  setNotifications,
  markAsRead, 
  markAllAsRead, 
  setConnectionStatus, 
  setUnseenCount,
  resetNotifications 
} = notificationSlice.actions;

// Selectors
export const selectNotifications = (state: { notifications: NotificationState }) => state.notifications.notifications;
export const selectUnseenCount = (state: { notifications: NotificationState }) => state.notifications.unseenCount;
export const selectConnectionStatus = (state: { notifications: NotificationState }) => state.notifications.isConnected;

export default notificationSlice.reducer;
