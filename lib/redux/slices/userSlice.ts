import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  id: string | null;
  username: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImage: string | null;
  phoneNumber: string | null;
  emailVerified: boolean | null;
  phoneVerified: boolean | null;
  lastUpdated: string | null;
}

const initialState: UserState = {
  id: null,
  username: null,
  email: null,
  firstName: null,
  lastName: null,
  profileImage: null,
  phoneNumber: null,
  emailVerified: null,
  phoneVerified: null,
  lastUpdated: null,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<Partial<UserState>>) => {
      return { ...state, ...action.payload };
    },
    clearUser: () => initialState,
  },
});

export const { setUser, clearUser } = userSlice.actions;

// Selectors
export const selectUser = (state: { user: UserState }) => state.user;
export const selectUserId = (state: { user: UserState }) => state.user.id;

export default userSlice.reducer;
