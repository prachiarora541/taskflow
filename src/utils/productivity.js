const PRODUCTIVITY_KEY = "taskflowProductivity";
const ACTIVITY_KEY = "taskflowActivity";
const PREFERENCES_KEY = "taskflowPreferences";

function readJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Unable to read ${key} from localStorage.`, error);
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Unable to save ${key} to localStorage.`, error);
  }
}

export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getProductivity() {
  return readJson(PRODUCTIVITY_KEY, {
    points: 0,
    completedTaskIds: [],
    dailyCompletions: {},
    focusSessions: 0,
  });
}

export function recordTaskCompletion(task) {
  const stats = getProductivity();
  const alreadyCounted = stats.completedTaskIds.includes(task.id);
  const today = getLocalDateKey();
  const priorityPoints = { Urgent: 25, High: 20, Medium: 12, Low: 8 };
  const xpEarned = alreadyCounted ? 0 : priorityPoints[task.priority] || 10;
  const next = {
    ...stats,
    completedTaskIds: alreadyCounted
      ? stats.completedTaskIds
      : [...stats.completedTaskIds, task.id],
    dailyCompletions: {
      ...stats.dailyCompletions,
      [today]: (stats.dailyCompletions[today] || 0) + 1,
    },
    points: stats.points + xpEarned,
  };
  writeJson(PRODUCTIVITY_KEY, next);
  return next;
}

export function recordFocusSession() {
  const stats = getProductivity();
  const next = {
    ...stats,
    focusSessions: stats.focusSessions + 1,
    focusHistory: [
      ...(stats.focusHistory || []),
      { at: new Date().toISOString(), durationMinutes: 25 },
    ].slice(-100),
  };
  writeJson(PRODUCTIVITY_KEY, next);
  return next;
}

export function recordFocusSessionWithDuration(durationMinutes) {
  const stats = getProductivity();
  const next = {
    ...stats,
    focusSessions: stats.focusSessions + 1,
    focusHistory: [
      ...(stats.focusHistory || []),
      { at: new Date().toISOString(), durationMinutes },
    ].slice(-100),
  };
  writeJson(PRODUCTIVITY_KEY, next);
  return next;
}

export function getCurrentStreak(dailyCompletions = getProductivity().dailyCompletions) {
  const today = new Date();
  let streak = 0;
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!dailyCompletions[getLocalDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (dailyCompletions[getLocalDateKey(cursor)]) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function recordActivity(action, taskTitle) {
  const entries = readJson(ACTIVITY_KEY, []);
  const next = [
    { id: `${Date.now()}-${Math.random()}`, action, taskTitle, at: new Date().toISOString() },
    ...entries,
  ].slice(0, 30);
  writeJson(ACTIVITY_KEY, next);
  return next;
}

export function getRecentActivity() {
  return readJson(ACTIVITY_KEY, []);
}

export function getPreferences() {
  const saved = readJson(PREFERENCES_KEY, {});
  return {
    dailyGoal: 5,
    dailyAvailableHours: 6,
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    notificationsEnabled: false,
    reminderMinutes: 30,
    ...(saved && typeof saved === "object" && !Array.isArray(saved)
      ? saved
      : {}),
  };
}

export function savePreferences(preferences) {
  writeJson(PREFERENCES_KEY, preferences);
}

export function buildNextRecurringTask(task) {
  if (!task.recurrence || task.recurrence === "None") return null;
  const dueDate = task.dueDate ? new Date(`${task.dueDate}T12:00:00`) : new Date();
  if (task.recurrence === "Daily") dueDate.setDate(dueDate.getDate() + 1);
  if (task.recurrence === "Weekly") dueDate.setDate(dueDate.getDate() + 7);
  if (task.recurrence === "Monthly") {
    const dayOfMonth = dueDate.getDate();
    dueDate.setDate(1);
    dueDate.setMonth(dueDate.getMonth() + 1);
    const lastDay = new Date(dueDate.getFullYear(), dueDate.getMonth() + 1, 0).getDate();
    dueDate.setDate(Math.min(dayOfMonth, lastDay));
  }
  const now = new Date().toISOString();
  return {
    ...task,
    id: `task-${Date.now()}-recurring`,
    dueDate: getLocalDateKey(dueDate),
    status: "todo",
    createdAt: now,
    updatedAt: now,
    subtasks: (task.subtasks || []).map((subtask) => ({
      ...subtask,
      id: `subtask-${Date.now()}-${Math.random()}`,
      completed: false,
    })),
  };
}

export function exportTasksCsv(tasks) {
  const columns = [
    "Title",
    "Description",
    "Status",
    "Priority",
    "Category",
    "Start date",
    "Due date",
    "Estimated minutes",
    "Actual minutes",
    "Tags",
    "Created",
    "Updated",
    "Recurrence",
  ];
  const rows = tasks.map((task) => [
    task.title,
    task.description || "",
    task.status,
    task.priority,
    task.category,
    task.startDate || "",
    task.dueDate || "",
    task.estimatedMinutes || 0,
    task.actualMinutes || 0,
    (task.tags || []).join("; "),
    task.createdAt || "",
    task.updatedAt || "",
    task.recurrence || "None",
  ]);
  const escapeCell = (value) => `"${String(value).replace(/"/g, '""')}"`;
  const csv = [columns, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = `taskflow-tasks-${getLocalDateKey()}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
