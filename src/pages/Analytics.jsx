import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock3,
  TrendingUp,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useMemo, useState } from "react";
import { categories, priorities } from "../data/task";
import { Page } from "../components/Page";
import {
  exportTasksCsv,
  getLocalDateKey,
  getProductivity,
} from "../utils/productivity";

export function Analytics() {
  const tasks = useSelector((state) => state.tasks);
  const [range, setRange] = useState("30");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const filteredTasks = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - Number(range));
    return tasks.filter((task) => {
      const sourceDate = new Date(task.createdAt || task.updatedAt || 0);
      return (
        sourceDate >= cutoff &&
        (categoryFilter === "All" || task.category === categoryFilter)
      );
    });
  }, [tasks, range, categoryFilter]);
  const todayKey = getLocalDateKey();
  const overdue = filteredTasks.filter((task) => task.status !== "done" && task.dueDate && task.dueDate < todayKey).length;
  const stats = {
    total: filteredTasks.length,
    completed: filteredTasks.filter((t) => t.status === "done").length,
    progress: filteredTasks.filter((t) => t.status === "progress").length,
    pending: filteredTasks.filter((t) => t.status === "todo").length,
  };
  const completedWithTime = filteredTasks.filter(
    (task) => task.status === "done" && task.createdAt && task.updatedAt,
  );
  const averageCompletionHours = completedWithTime.length
    ? completedWithTime.reduce((total, task) => {
        const elapsed = new Date(task.updatedAt) - new Date(task.createdAt);
        return total + Math.max(elapsed, 0) / 36e5;
      }, 0) / completedWithTime.length
    : 0;
  const productivity = getProductivity();
  const focusHistory = productivity.focusHistory || [];
  const focusMinutes = focusHistory.reduce(
    (total, session) => total + (session.durationMinutes || 0),
    0,
  );
  return (
    <Page title="Analytics" kicker="Your rhythm">
      <p className="subtitle">A clear look at where your energy is going.</p>
      <div className="analytics-controls">
        <label>
          Date range
          <select value={range} onChange={(event) => setRange(event.target.value)}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </label>
        <label>
          Category
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option>All</option>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <button className="secondary-button" onClick={() => exportTasksCsv(filteredTasks)}>
          Export CSV
        </button>
      </div>
      <div className="analytics-grid">
        <div className="metric-card accent">
          <TrendingUp size={20} />
          <strong>
            {stats.total
              ? Math.round((stats.completed / stats.total) * 100)
              : 0}
            %
          </strong>
          <span>completion rate</span>
        </div>
        <div className="metric-card total-metric">
          <ClipboardList size={20} />
          <strong>{stats.total}</strong>
          <span>total tasks</span>
        </div>
        <div className="metric-card pending-metric">
          <ClipboardList size={20} />
          <strong>{stats.pending}</strong>
          <span>pending tasks</span>
        </div>
        <div className="metric-card completed-metric">
          <CheckCircle2 size={20} />
          <strong>{stats.completed}</strong>
          <span>completed tasks</span>
        </div>
        <div className="metric-card progress-metric">
          <Clock3 size={20} />
          <strong>{stats.progress}</strong>
          <span>in progress</span>
        </div>
        <div className="metric-card overdue-metric">
          <Clock3 size={20} />
          <strong>{overdue}</strong>
          <span>overdue tasks</span>
        </div>
        <div className="metric-card">
          <Clock3 size={20} />
          <strong>{averageCompletionHours.toFixed(1)} hr</strong>
          <span>average completion time</span>
        </div>
        <div className="metric-card">
          <Clock3 size={20} />
          <strong>{Math.round(focusMinutes / 60 * 10) / 10} hr</strong>
          <span>focus hours</span>
        </div>
      </div>
      <div className="chart-grid">
        <Chart
          title="Tasks by category"
          values={categories
            .map((category) => [
              category,
              filteredTasks.filter((t) => t.category === category).length,
            ])
            .filter((item) => item[1])}
        />
        <Chart
          title="Tasks by priority"
          values={priorities.map((priority) => [
            priority,
            filteredTasks.filter((t) => t.priority === priority).length,
          ])}
        />
        <Chart
          title="Completed vs pending"
          values={[
            ["Completed", stats.completed],
            ["In progress", stats.progress],
            ["Pending", stats.pending],
          ]}
        />
        <WeeklyChart tasks={filteredTasks} />
      </div>
    </Page>
  );
}

function WeeklyChart({ tasks }) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = getLocalDateKey(date);
    return {
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      count: tasks.filter((task) => task.status === "done" && task.updatedAt && getLocalDateKey(new Date(task.updatedAt)) === key).length,
    };
  });
  const max = Math.max(...days.map((day) => day.count), 1);
  return (
    <section className="chart-panel">
      <div className="panel-title"><h2>Weekly productivity</h2><BarChart3 size={18} /></div>
      <div className="analytics-week">
        {days.map((day) => <div key={day.label}><span>{day.count}</span><i><b style={{ height: `${Math.max((day.count / max) * 100, day.count ? 8 : 3)}%` }} /></i><small>{day.label}</small></div>)}
      </div>
    </section>
  );
}

export function Chart({ title, values }) {
  const max = Math.max(...values.map((item) => item[1]), 1);
  return (
    <section className="chart-panel">
      <div className="panel-title">
        <h2>{title}</h2>
        <BarChart3 size={18} />
      </div>
      {values.map(([label, value]) => (
        <div className="bar-row" key={label}>
          <span>{label}</span>
          <div>
            <i style={{ width: `${(value / max) * 100}%` }} />
          </div>
          <b>{value}</b>
        </div>
      ))}
      {!values.some(([, value]) => value) && <p className="empty-state">Complete or create tasks to see your distribution.</p>}
    </section>
  );
}
