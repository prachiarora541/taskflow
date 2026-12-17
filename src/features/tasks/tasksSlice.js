import { createSlice } from "@reduxjs/toolkit";

const initialState = [];

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    taskAdded(state, action) {
      state.unshift(action.payload);
    },
    taskUpdated: {
      reducer(state, action) {
        const { id, changes, updatedAt } = action.payload;
        const task = state.find((item) => item.id === id);

        if (task) {
          Object.assign(task, changes, { updatedAt });
        }
      },
      prepare({ id, changes }) {
        return {
          payload: {
            id,
            changes,
            updatedAt: new Date().toISOString(),
          },
        };
      },
    },
    taskDeleted(state, action) {
      return state.filter((task) => task.id !== action.payload);
    },
    completedTasksCleared(state) {
      return state.filter((task) => task.status !== "done");
    },
    tasksCleared() {
      return initialState;
    },
    tasksDuplicated(state, action) {
      const source = state.find((task) => task.id === action.payload);
      if (!source) return;
      const now = new Date().toISOString();
      state.unshift({
        ...source,
        id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: `${source.title} (copy)`,
        status: "todo",
        createdAt: now,
        updatedAt: now,
        subtasks: (source.subtasks || []).map((subtask) => ({
          ...subtask,
          id: `subtask-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          completed: false,
        })),
        comments: [...(source.comments || [])],
      });
    },
    tasksBulkStatusUpdated(state, action) {
      const { ids, status } = action.payload;
      const selected = new Set(ids);
      const now = new Date().toISOString();
      state.forEach((task) => {
        if (selected.has(task.id)) {
          task.status = status;
          task.updatedAt = now;
        }
      });
    },
    tasksBulkDeleted(state, action) {
      const selected = new Set(action.payload);
      return state.filter((task) => !selected.has(task.id));
    },
    legacyTasksCleared(state, action) {
      const legacyIds = new Set(action.payload);
      if (
        state.length === legacyIds.size &&
        state.every((task) => legacyIds.has(task.id))
      ) {
        return initialState;
      }

      return state;
    },
  },
});

export const {
  taskAdded,
  taskUpdated,
  taskDeleted,
  tasksDuplicated,
  tasksBulkStatusUpdated,
  tasksBulkDeleted,
  completedTasksCleared,
  tasksCleared,
  legacyTasksCleared,
} = tasksSlice.actions;

export default tasksSlice.reducer;
