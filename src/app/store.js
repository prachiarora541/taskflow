import { configureStore } from "@reduxjs/toolkit";
import profileReducer from "../features/profile/profileSlice";
import tasksReducer from "../features/tasks/tasksSlice";
import { loadPersistedState, persistState } from "./persistence";

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    profile: profileReducer,
  },
  preloadedState: loadPersistedState(),
});

store.subscribe(() => {
  persistState(store.getState());
});
