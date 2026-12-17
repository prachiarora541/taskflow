import { Bell, Moon, Sun, Trash2 } from "lucide-react";
import { useDispatch } from "react-redux";
import {
  completedTasksCleared,
  tasksCleared,
} from "../features/tasks/tasksSlice";
import { useTheme } from "../hooks/useTheme";
import { Page } from "../components/Page";
import { useSelector } from "react-redux";
import { useState } from "react";
import { exportTasksCsv, getPreferences, savePreferences } from "../utils/productivity";

export function SettingsPage() {
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks);
  const { theme, setTheme } = useTheme();
  const [preferences, setPreferences] = useState(getPreferences);
  const dailyGoal = preferences.dailyGoal || 5;
  const dailyAvailableHours = preferences.dailyAvailableHours || 6;
  const updateGoal = (value) => {
    const goal = Number(value);
    const updated = { ...getPreferences(), dailyGoal: goal };
    setPreferences(updated);
    savePreferences(updated);
  };
  const updateAvailableHours = (value) => {
    const hours = Number(value);
    if (!Number.isFinite(hours) || hours < 0.5 || hours > 12) return;
    const updated = { ...getPreferences(), dailyAvailableHours: hours };
    setPreferences(updated);
    savePreferences(updated);
  };
  const updatePreference = (key, value) => {
    const updated = { ...getPreferences(), [key]: value };
    setPreferences(updated);
    savePreferences(updated);
  };
  const enableNotifications = async () => {
    if (!("Notification" in window)) {
      window.alert("Browser notifications are not supported by this browser.");
      return;
    }
    const permission = await Notification.requestPermission();
    updatePreference("notificationsEnabled", permission === "granted");
  };
  const clearCompleted = () => dispatch(completedTasksCleared());
  const reset = () => {
    if (window.confirm("Clear all tasks from this workspace?")) {
      dispatch(tasksCleared());
    }
  };
  return (
    <Page title="Settings" kicker="Workspace preferences">
      <div className="settings-panel">
        <div className="setting-row">
          <div>
            <h2>Daily task goal</h2>
            <p>Set a personal target to guide your daily planning.</p>
          </div>
          <label className="setting-select">
            <span className="sr-only">Daily task goal</span>
            <select value={dailyGoal} onChange={(event) => updateGoal(event.target.value)}>
              {[3, 5, 8, 10, 12].map((goal) => <option value={goal} key={goal}>{goal} tasks</option>)}
            </select>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <h2>Daily available hours</h2>
            <p>Set the time you can spend on tasks each day.</p>
          </div>
          <label className="setting-select">
            <span className="sr-only">Daily available hours</span>
            <select
              value={dailyAvailableHours}
              onChange={(event) => updateAvailableHours(event.target.value)}
            >
              {Array.from({ length: 24 }, (_, index) => (index + 1) / 2).map(
                (hours) => (
                  <option value={hours} key={hours}>
                    {hours === 0.5
                      ? "30 minutes"
                      : `${hours} ${hours === 1 ? "hour" : "hours"}`}
                  </option>
                ),
              )}
            </select>
          </label>
        </div>
        <div className="setting-row">
          <div>
            <h2>Pomodoro durations</h2>
            <p>Configure focus and break lengths in minutes.</p>
          </div>
          <div className="pomodoro-settings">
            <label>
              Focus
              <input
                type="number"
                min="1"
                max="120"
                value={preferences.focusMinutes || 25}
                onChange={(event) => updatePreference("focusMinutes", Number(event.target.value))}
              />
            </label>
            <label>
              Short
              <input
                type="number"
                min="1"
                max="60"
                value={preferences.shortBreakMinutes || 5}
                onChange={(event) => updatePreference("shortBreakMinutes", Number(event.target.value))}
              />
            </label>
            <label>
              Long
              <input
                type="number"
                min="1"
                max="60"
                value={preferences.longBreakMinutes || 15}
                onChange={(event) => updatePreference("longBreakMinutes", Number(event.target.value))}
              />
            </label>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <h2>Browser notifications</h2>
            <p>Request permission for focus completion and reminder notifications.</p>
          </div>
          <button
            className="secondary-button"
            onClick={enableNotifications}
          >
            <Bell size={16} />
            {preferences.notificationsEnabled ? "Enabled" : "Enable notifications"}
          </button>
        </div>
        <div className="setting-row">
          <div>
            <h2>Export your tasks</h2>
            <p>Download your workspace as a CSV spreadsheet.</p>
          </div>
          <button className="secondary-button" onClick={() => exportTasksCsv(tasks)}>Export CSV</button>
        </div>
        <div className="setting-row">
          <div>
            <h2>Appearance</h2>
            <p>Choose how TaskFlow looks for you.</p>
          </div>
          <div className="segmented">
            <button
              className={theme === "light" ? "selected" : ""}
              onClick={() => setTheme("light")}
            >
              <Sun size={16} /> Light
            </button>
            <button
              className={theme === "dark" ? "selected" : ""}
              onClick={() => setTheme("dark")}
            >
              <Moon size={16} /> Dark
            </button>
          </div>
        </div>
        <div className="setting-row">
          <div>
            <h2>Clear completed tasks</h2>
            <p>Remove the finished work from your board.</p>
          </div>
          <button className="secondary-button" onClick={clearCompleted}>
            <Trash2 size={16} /> Clear
          </button>
        </div>
        <div className="setting-row danger">
          <div>
            <h2>Reset workspace</h2>
            <p>Remove every task and start fresh.</p>
          </div>
          <button className="danger-button" onClick={reset}>
            Reset all
          </button>
        </div>
      </div>
    </Page>
  );
}
