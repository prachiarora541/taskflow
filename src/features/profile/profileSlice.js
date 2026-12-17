import { createSlice } from "@reduxjs/toolkit";

const initialState = null;

const profileSlice = createSlice({
  name: "profile",
  initialState,
  reducers: {
    profileRegistered(_state, action) {
      return action.payload;
    },
    profileUpdated(state, action) {
      return { ...state, ...action.payload };
    },
  },
});

export const { profileRegistered, profileUpdated } = profileSlice.actions;

export default profileSlice.reducer;
