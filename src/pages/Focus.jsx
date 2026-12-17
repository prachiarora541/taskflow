import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Timer } from "lucide-react";
import { Page } from "../components/Page";
import {
  getPreferences,
  getProductivity,
  recordFocusSessionWithDuration,
} from "../utils/productivity";

function formatTime(seconds) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function Focus() {
  const [mode, setMode] = useState("focus");
  const preferences = getPreferences();
  const durations = {
    focus: (preferences.focusMinutes || 25) * 60,
    short: (preferences.shortBreakMinutes || 5) * 60,
    long: (preferences.longBreakMinutes || 15) * 60,
  };
  const focusSeconds = durations.focus;
  const shortBreakSeconds = durations.short;
  const [seconds, setSeconds] = useState(durations.focus);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(() => getProductivity().focusSessions);
  const modeRef = useRef(mode);
  const secondsRef = useRef(seconds);

  useEffect(() => {
    if (!running) return undefined;
    const timerId = window.setInterval(() => {
      const remaining = secondsRef.current - 1;
      if (remaining > 0) {
        secondsRef.current = remaining;
        setSeconds(remaining);
        return;
      }
      if (modeRef.current === "focus") {
        setSessions(
          recordFocusSessionWithDuration(preferences.focusMinutes || 25)
            .focusSessions,
        );
        if (
          preferences.notificationsEnabled &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification("Focus session complete", {
            body: "Take a break and recharge.",
          });
        }
      }
      const nextMode =
        modeRef.current === "focus" ? "short" : "focus";
      modeRef.current = nextMode;
      secondsRef.current =
        nextMode === "focus" ? focusSeconds : shortBreakSeconds;
      setMode(nextMode);
      setSeconds(nextMode === "focus" ? focusSeconds : shortBreakSeconds);
      setRunning(false);
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [
    running,
    focusSeconds,
    shortBreakSeconds,
    preferences.focusMinutes,
    preferences.notificationsEnabled,
  ]);

  const chooseMode = (nextMode) => {
    modeRef.current = nextMode;
    secondsRef.current = durations[nextMode];
    setMode(nextMode);
    setSeconds(durations[nextMode]);
    setRunning(false);
  };
  const progress = ((durations[mode] - seconds) / durations[mode]) * 100;
  const productivity = getProductivity();
  const focusHistory = productivity.focusHistory || [];
  const totalFocusMinutes = focusHistory.reduce(
    (total, session) => total + (session.durationMinutes || 0),
    0,
  );

  return (
    <Page title="Focus room" kicker="One thing at a time">
      <div className="focus-layout">
        <section className="focus-panel">
          <div className="focus-mode-switch">
            <button className={mode === "focus" ? "selected" : ""} onClick={() => chooseMode("focus")}>Focus · {preferences.focusMinutes || 25} min</button>
            <button className={mode === "short" ? "selected" : ""} onClick={() => chooseMode("short")}>Short break · {preferences.shortBreakMinutes || 5} min</button>
            <button className={mode === "long" ? "selected" : ""} onClick={() => chooseMode("long")}>Long break · {preferences.longBreakMinutes || 15} min</button>
          </div>
          <div className="focus-clock" aria-live="polite">
            <div className="focus-ring" style={{ "--focus-progress": `${progress}%` }}>
              <Timer size={20} />
              <strong>{formatTime(seconds)}</strong>
              <span>{mode === "focus" ? "FOCUS SESSION" : "TAKE A BREATH"}</span>
            </div>
          </div>
          <p className="focus-encouragement">{mode === "focus" ? "Choose one task. Give it your full attention." : "Step away from your screen and recharge."}</p>
          <div className="focus-actions">
            <button className="primary-button" onClick={() => setRunning(!running)}>{running ? <Pause size={17} /> : <Play size={17} />}{running ? "Pause" : "Start focus"}</button>
            <button className="secondary-button" onClick={() => { setRunning(false); secondsRef.current = durations[mode]; setSeconds(durations[mode]); }}><RotateCcw size={16} /> Reset</button>
          </div>
        </section>
        <aside className="focus-side-card">
          <span className="focus-side-icon"><Timer size={20} /></span>
          <p className="overline">Your focus habit</p>
          <strong>{sessions}</strong>
          <span>completed focus sessions</span>
          <strong>{Math.round(totalFocusMinutes / 60 * 10) / 10} hr</strong>
          <span>total focus time</span>
          {focusHistory.length > 0 && (
            <div className="focus-tip">
              <b>Recent session</b>
              <p>
                {new Date(focusHistory[focusHistory.length - 1].at).toLocaleString([], {
                  month: "short",
                  day: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}
          <div className="focus-tip"><b>Try this</b><p>Write down the one outcome you want from this session before you press start.</p></div>
        </aside>
      </div>
    </Page>
  );
}
