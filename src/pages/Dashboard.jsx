import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleHelp,
  Flame,
  Medal,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { categories, columns, legacyTaskIds, priorities } from "../data/task";
import {
  legacyTasksCleared,
  taskAdded,
  taskDeleted,
  taskUpdated,
  tasksBulkDeleted,
  tasksBulkStatusUpdated,
  tasksDuplicated,
} from "../features/tasks/tasksSlice";
import { defaultUser } from "../utils/user";
import { FilterSelect, Stat } from "../components/DashboardWidgets";
import { TaskColumn } from "../components/TaskColumn";
import { TaskModal } from "../components/TaskModal";
import {
  getCurrentStreak,
  getLocalDateKey,
  getProductivity,
  getPreferences,
  getRecentActivity,
  buildNextRecurringTask,
  recordActivity,
  recordTaskCompletion,
} from "../utils/productivity";
import { Link } from "react-router-dom";

export function Dashboard() {
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks);
  const profile = useSelector((state) => state.profile);
  const userName = (profile || defaultUser).name;
  const firstName = userName.trim().split(/\s+/)[0] || "there";
  const now = new Date();
  const greeting =
    now.getHours() < 12
      ? "Good morning"
      : now.getHours() < 18
        ? "Good afternoon"
        : "Good evening";
  const formattedDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(now);
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    status: "All",
    priority: "All",
    category: "All",
    sort: "Newest first",
  });
  const [modal, setModal] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [toast, setToast] = useState("");
  const [undoTask, setUndoTask] = useState(null);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activities, setActivities] = useState(getRecentActivity);
  const [productivity, setProductivity] = useState(getProductivity);
  const allTasks = tasks;
  const requestedTask = tasks.find((task) => task.id === searchParams.get("edit"));
  const modalToRender =
    modal ||
    (requestedTask
      ? { task: requestedTask }
      : searchParams.has("new")
        ? { task: null }
        : null);
  const todayKey = getLocalDateKey(now);
  const dailyGoal = getPreferences().dailyGoal || 5;
  const completedToday = productivity.dailyCompletions[todayKey] || 0;

  useEffect(() => {
    dispatch(legacyTasksCleared([...legacyTaskIds]));
  }, [dispatch]);

  const stats = {
    total: allTasks.length,
    todo: allTasks.filter((t) => t.status === "todo").length,
    progress: allTasks.filter((t) => t.status === "progress").length,
    done: allTasks.filter((t) => t.status === "done").length,
    overdue: allTasks.filter((task) => task.status !== "done" && task.dueDate && task.dueDate < todayKey).length,
  };

  const percent = stats.total
    ? Math.round((stats.done / stats.total) * 100)
    : 0;
  const hasActiveFilters = Boolean(
    search.trim() ||
      filters.status !== "All" ||
      filters.priority !== "All" ||
      filters.category !== "All",
  );
  const visibleTasks = useMemo(
    () =>
      allTasks
        .filter((task) => {
          const searchableText = [
            task.title,
            task.description,
            task.category,
            (task.tags || []).join(" "),
          ]
            .join(" ")
            .toLowerCase();

          return searchableText.includes(search.toLowerCase());
        })
        .filter(
          (task) => filters.status === "All" || task.status === filters.status,
        )
        .filter(
          (task) =>
            filters.priority === "All" || task.priority === filters.priority,
        )
        .filter(
          (task) =>
            filters.category === "All" || task.category === filters.category,
        )
        .toSorted((a, b) => {
          if (filters.sort === "Oldest first") {
            return new Date(a.createdAt) - new Date(b.createdAt);
          }
          if (filters.sort === "Due date") {
            return (a.dueDate || "9999").localeCompare(b.dueDate || "9999");
          }
          if (filters.sort === "High priority") {
            return (
              priorities.indexOf(a.priority) - priorities.indexOf(b.priority)
            );
          }
          if (filters.sort === "Low priority") {
            return (
              priorities.indexOf(b.priority) - priorities.indexOf(a.priority)
            );
          }
          if (filters.sort === "Alphabetical") {
            return a.title.localeCompare(b.title);
          }

          return new Date(b.createdAt) - new Date(a.createdAt);
        }),
    [allTasks, search, filters],
  );

  const updateTask = useCallback(
    (id, changes) => dispatch(taskUpdated({ id, changes })),
    [dispatch],
  );

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2200);
  };
  const trackActivity = useCallback((action, title) => {
    setActivities(recordActivity(action, title));
  }, []);
  const moveTask = useCallback(
    (id, status) => {
      const task = allTasks.find((item) => item.id === id);
      if (!task || task.status === status) return;
      updateTask(id, { status });
      if (status === "done" && task.status !== "done") {
        setProductivity(recordTaskCompletion(task));
        trackActivity("Completed", task.title);
        const nextTask = buildNextRecurringTask(task);
        if (nextTask) {
          dispatch(taskAdded(nextTask));
          trackActivity("Scheduled next", task.title);
        }
      } else {
        trackActivity("Moved", task.title);
      }
      notify(
        status === "done"
          ? "Task completed. Nice work."
          : "Task moved successfully.",
      );
    },
    [allTasks, dispatch, trackActivity, updateTask],
  );
  const deleteTask = useCallback(
    (id) => {
      const task = allTasks.find((item) => item.id === id);
      if (!task || !window.confirm(`Delete "${task.title}"?`)) return;
      if (task) setUndoTask(task);
      dispatch(taskDeleted(id));
      if (task) trackActivity("Deleted", task.title);
      notify("Task deleted.");
    },
    [allTasks, dispatch, trackActivity],
  );
  const duplicateTask = (id) => {
    const task = allTasks.find((item) => item.id === id);
    dispatch(tasksDuplicated(id));
    if (task) trackActivity("Duplicated", task.title);
    notify("Task duplicated.");
  };
  const toggleSelected = (id) => {
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    );
  };
  const bulkStatus = (status) => {
    if (!selectedIds.length) return;
    dispatch(tasksBulkStatusUpdated({ ids: selectedIds, status }));
    trackActivity("Bulk updated", `${selectedIds.length} tasks`);
    setSelectedIds([]);
    notify("Selected tasks updated.");
  };
  const bulkDelete = () => {
    if (
      !selectedIds.length ||
      !window.confirm(`Delete ${selectedIds.length} selected task(s)?`)
    ) return;
    dispatch(tasksBulkDeleted(selectedIds));
    trackActivity("Bulk deleted", `${selectedIds.length} tasks`);
    setSelectedIds([]);
    notify("Selected tasks deleted.");
  };

  const clearEditParameter = () => {
    if (!searchParams.has("edit") && !searchParams.has("new")) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("edit");
    nextParams.delete("new");
    nextParams.delete("dueDate");
    setSearchParams(nextParams, { replace: true });
  };
  const closeTaskModal = () => {
    setModal(null);
    clearEditParameter();
  };
  const saveTask = (data) => {
    const now = new Date().toISOString();
    const taskBeingEdited = modal?.task || requestedTask;
    const normalized = {
      ...data,
      tags:
        typeof data.tags === "string"
          ? data.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          : data.tags,
    };

    if (taskBeingEdited) {
      updateTask(taskBeingEdited.id, normalized);
      trackActivity("Updated", normalized.title);
    } else {
      dispatch(
        taskAdded({
          ...normalized,
          id: `task-${Date.now()}`,
          status: "todo",
          createdAt: now,
          updatedAt: now,
        }),
      );
      trackActivity("Created", normalized.title);
    }

    setModal(null);
    clearEditParameter();
    notify(taskBeingEdited ? "Changes saved." : "Task created.");
  };
  const undoDelete = () => {
    if (!undoTask) return;
    dispatch(taskAdded(undoTask));
    trackActivity("Restored", undoTask.title);
    setUndoTask(null);
    setToast("");
  };
  const todayTasks = allTasks.filter((task) => task.dueDate === todayKey && task.status !== "done");
  const week = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index);
    const key = getLocalDateKey(date);
    return {
      key,
      label: date.toLocaleDateString("en-US", { weekday: "short" }),
      count: allTasks.filter((task) => task.status === "done" && getLocalDateKey(new Date(task.updatedAt || task.createdAt)) === key).length,
    };
  });
  const weeklyMax = Math.max(...week.map((day) => day.count), 1);
  const streak = getCurrentStreak(productivity.dailyCompletions);
  const completedCount = productivity.completedTaskIds.length;
  const earnedBadges = [
    completedCount >= 1 && "First win",
    completedCount >= 5 && "Momentum",
    completedCount >= 10 && "Task master",
  ].filter(Boolean);
  const level = Math.floor(productivity.points / 100) + 1;
  const levelProgress = productivity.points % 100;
  const weekStartCompletions = week.reduce((total, day) => total + day.count, 0);
  return (
    <>
      <div className="topbar">
        <div>
          <p className="dashboard-date">
            <CalendarDays size={14} />
            {formattedDate}
          </p>
          <h1>
            {greeting}, <em>{firstName}</em>{" "}
            <Sparkles className="welcome-sparkle" size={23} aria-hidden="true" />
          </h1>
          <p className="subtitle">
            {stats.total === 0
              ? "A clear space is a great place to start. Add your first task."
              : stats.done === stats.total
                ? "You did it! Every task is complete. Enjoy the momentum."
                : `${stats.total - stats.done} ${stats.total - stats.done === 1 ? "task" : "tasks"} to go. Small steps make meaningful progress.`}
          </p>
        </div>
        <div className="welcome-progress" aria-label={`${percent}% complete`}>
          <span className="welcome-progress-value">{percent}%</span>
          <span>completed</span>
        </div>
      </div>
      <section className="progress-panel">
        <div className="section-heading">
          <div>
            <p className="overline">Your progress</p>
            <h2>Keep the momentum going</h2>
          </div>
          <strong className="percent">
            {percent}
            <small>%</small>
          </strong>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Task completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <div className="stat-row">
          <Stat label="Total tasks" value={stats.total} />
          <Stat label="Pending" value={stats.todo} color="red" />
          <Stat label="In progress" value={stats.progress} color="yellow" />
          <Stat label="Completed" value={stats.done} color="green" />
          <Stat label="Overdue" value={stats.overdue} color="red" />
        </div>
      </section>
      <section className="productivity-strip">
        <div className="productivity-highlight">
          <span className="productivity-icon"><Flame size={18} /></span>
          <span><strong>{streak} day{streak === 1 ? "" : "s"}</strong><small>current streak</small></span>
        </div>
        <div className="productivity-highlight">
          <span className="productivity-icon points"><Medal size={18} /></span>
          <span><strong>Level {level} · {productivity.points} XP</strong><small>{levelProgress}/100 XP to next level · {earnedBadges.join(" · ") || "Earn badges by completing tasks"}</small></span>
        </div>
        <div className="productivity-highlight">
          <span className="productivity-icon"><Check size={18} /></span>
          <span><strong>{completedToday} / {dailyGoal} today</strong><small>daily task goal</small></span>
        </div>
        <div className="productivity-highlight">
          <span className="productivity-icon points"><Medal size={18} /></span>
          <span><strong>{weekStartCompletions} / 20 this week</strong><small>weekly challenge: complete 20 tasks</small></span>
        </div>
        <p>{stats.overdue ? "A quick review of overdue tasks can help you reset your priorities." : stats.done ? "Great progress. Keep your momentum with one focused next step." : "Every small step counts. Pick one task and get started."}</p>
      </section>
      <section className="dashboard-insights">
        <div className="insight-panel weekly-panel">
          <div className="panel-title"><div><p className="overline">Last 7 days</p><h2>Weekly productivity</h2></div><Link to="/analytics">Details <ArrowRight size={14} /></Link></div>
          <div className="weekly-chart">
            {week.map((day) => <div className="weekly-day" key={day.key}><span>{day.count}</span><div className="weekly-bar-track"><i style={{ height: `${Math.max((day.count / weeklyMax) * 100, day.count ? 8 : 3)}%` }} /></div><small>{day.label}</small></div>)}
          </div>
        </div>
        <div className="insight-panel today-panel">
          <div className="panel-title"><div><p className="overline">Due today</p><h2>Today's focus</h2></div><Link to="/calendar">Calendar <ArrowRight size={14} /></Link></div>
          {todayTasks.length ? todayTasks.slice(0, 4).map((task) => <Link className="today-task" to={`/tasks/${task.id}`} key={task.id}><span className={`today-task-dot ${task.priority.toLowerCase()}`} /><span>{task.title}<small>{task.category} · {task.status === "progress" ? "In progress" : "Pending"}</small></span></Link>) : <p className="empty-state">Nothing due today. Enjoy the breathing room.</p>}
        </div>
        <div className="insight-panel activity-panel">
          <div className="panel-title"><div><p className="overline">Your workspace</p><h2>Recent activity</h2></div></div>
          {activities.length ? activities.slice(0, 4).map((activity) => <div className="activity-item" key={activity.id}><span className="activity-dot" /><span><b>{activity.action}</b> {activity.taskTitle}<small>{new Date(activity.at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</small></span></div>) : <p className="empty-state">Your task updates will appear here.</p>}
        </div>
      </section>
      <section className="toolbar" aria-label="Task controls">
        <div className="search-wrap">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your tasks..."
            aria-label="Search tasks"
          />
          {search && (
            <button onClick={() => setSearch("")} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>
        <button
          className="primary-button"
          onClick={() => setModal({ task: null })}
        >
          <Plus size={17} /> New task
        </button>
      </section>
      <section className="filters">
        <FilterSelect
          value={filters.status}
          onChange={(value) => setFilters({ ...filters, status: value })}
          options={["All", "todo", "progress", "done"]}
          labels={{
            todo: "To do",
            progress: "In progress",
            done: "Completed",
          }}
        />
        <FilterSelect
          value={filters.priority}
          onChange={(value) => setFilters({ ...filters, priority: value })}
          options={["All", ...priorities]}
        />
        <FilterSelect
          value={filters.category}
          onChange={(value) => setFilters({ ...filters, category: value })}
          options={["All", ...categories]}
        />
        <FilterSelect
          value={filters.sort}
          onChange={(value) => setFilters({ ...filters, sort: value })}
          options={[
            "Newest first",
            "Oldest first",
            "Due date",
            "High priority",
            "Low priority",
            "Alphabetical",
          ]}
        />
      </section>
      {selectedIds.length > 0 && (
        <div className="bulk-toolbar" aria-label="Bulk task actions">
          <strong>{selectedIds.length} selected</strong>
          <button className="secondary-button" onClick={() => bulkStatus("todo")}>Move to pending</button>
          <button className="secondary-button" onClick={() => bulkStatus("progress")}>Move to progress</button>
          <button className="secondary-button" onClick={() => bulkStatus("done")}>Mark completed</button>
          <button className="danger-button" onClick={bulkDelete}><Trash2 size={15} /> Delete</button>
          <button className="icon-button" onClick={() => setSelectedIds([])} aria-label="Clear selection">×</button>
        </div>
      )}
      {hasActiveFilters && !visibleTasks.length ? (
        <div className="no-results">
          <CircleHelp size={24} />
          <strong>No such task found</strong>
          <span>Try another search or create a new task.</span>
          <button
            className="primary-button"
            onClick={() => setModal({ task: null })}
          >
            <Plus size={16} /> Add task
          </button>
        </div>
      ) : (
        <div className="board">
          {columns.map((column) => (
            <TaskColumn
              key={column.id}
              column={column}
              tasks={visibleTasks.filter((task) => task.status === column.id)}
              onMove={moveTask}
              onEdit={(task) => setModal({ task })}
              onDelete={deleteTask}
              onDuplicate={duplicateTask}
              selectedIds={selectedIds}
              onToggleSelected={toggleSelected}
              onAdd={() => setModal({ task: null })}
              dragOver={dragOver}
              setDragOver={setDragOver}
            />
          ))}
        </div>
      )}
      {modalToRender && (
        <TaskModal
          task={modalToRender.task}
          initialDueDate={searchParams.get("dueDate")}
          onClose={closeTaskModal}
          onSave={saveTask}
        />
      )}
      {toast && (
        <div className="toast">
          <Check size={16} /> {toast}
          {undoTask && toast === "Task deleted." && <button className="toast-undo" onClick={undoDelete}>Undo</button>}
        </div>
      )}
    </>
  );
}
