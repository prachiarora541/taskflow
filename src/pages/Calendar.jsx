import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { ChevronLeft, ChevronRight, CircleCheck, Circle, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Page } from "../components/Page";
import { getLocalDateKey } from "../utils/productivity";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function shiftMonth(date, amount) {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1);
}

export function Calendar() {
  const tasks = useSelector((state) => state.tasks);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(getLocalDateKey());
  const cells = useMemo(() => {
    const firstWeekday = (month.getDay() + 6) % 7;
    const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    const daysInPreviousMonth = new Date(month.getFullYear(), month.getMonth(), 0).getDate();
    return Array.from({ length: 42 }, (_, index) => {
      const dayNumber = index - firstWeekday + 1;
      const date = new Date(month.getFullYear(), month.getMonth(), dayNumber);
      return {
        date,
        key: getLocalDateKey(date),
        day: dayNumber < 1 ? daysInPreviousMonth + dayNumber : dayNumber > daysInMonth ? dayNumber - daysInMonth : dayNumber,
        outside: dayNumber < 1 || dayNumber > daysInMonth,
      };
    });
  }, [month]);
  const tasksByDate = useMemo(() => tasks.reduce((grouped, task) => {
    if (task.dueDate) grouped[task.dueDate] = [...(grouped[task.dueDate] || []), task];
    return grouped;
  }, {}), [tasks]);
  const selectedTasks = tasksByDate[selectedDate] || [];
  const monthTitle = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(month);
  const navigateMonth = (amount) => {
    const nextMonth = shiftMonth(month, amount);
    setMonth(nextMonth);
    setSelectedDate(getLocalDateKey(nextMonth));
  };

  return (
    <Page title="Calendar" kicker="Plan your time">
      <div className="calendar-panel">
        <div className="calendar-toolbar">
          <div>
            <h2>{monthTitle}</h2>
            <p>See your deadlines and plan the work ahead.</p>
          </div>
          <div className="calendar-nav">
            <Link className="primary-button" to={`/dashboard?new=true&dueDate=${selectedDate}`}><Plus size={16} /> New task</Link>
            <button className="icon-button" onClick={() => navigateMonth(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
            <button className="secondary-button" onClick={() => { const today = new Date(); setMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelectedDate(getLocalDateKey()); }}>Today</button>
            <button className="icon-button" onClick={() => navigateMonth(1)} aria-label="Next month"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="calendar-grid">
          {weekdays.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
          {cells.map(({ date, key, day, outside }) => {
            const dayTasks = tasksByDate[key] || [];
            return (
              <button
                className={`calendar-day ${outside ? "outside" : ""} ${selectedDate === key ? "selected" : ""} ${key === getLocalDateKey() ? "today" : ""}`}
                key={key}
                onClick={() => setSelectedDate(key)}
                aria-label={`${date.toLocaleDateString()}, ${dayTasks.length} tasks`}
              >
                <span className="calendar-day-number">{day}</span>
                {dayTasks.slice(0, 2).map((task) => <span className={`calendar-task-dot ${task.status}`} key={task.id}>{task.title}</span>)}
                {dayTasks.length > 2 && <small className="calendar-more">+{dayTasks.length - 2} more</small>}
              </button>
            );
          })}
        </div>
        <section className="calendar-agenda">
          <div className="panel-title">
            <div><p className="overline">Selected day</p><h2>{new Date(`${selectedDate}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h2></div>
            <span>{selectedTasks.length} {selectedTasks.length === 1 ? "task" : "tasks"}</span>
          </div>
          {selectedTasks.length ? selectedTasks.map((task) => (
            <Link className="agenda-task" to={`/tasks/${task.id}`} key={task.id}>
              {task.status === "done" ? <CircleCheck size={18} /> : <Circle size={18} />}
              <span>{task.title}<small>{task.category} · {task.priority} priority</small></span>
              <span className={`status-chip ${task.status}`}>{task.status === "todo" ? "To do" : task.status === "progress" ? "In progress" : "Done"}</span>
            </Link>
          )) : <p className="empty-state">No tasks due on this date.</p>}
        </section>
      </div>
    </Page>
  );
}
