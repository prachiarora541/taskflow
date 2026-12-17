import { useMemo } from "react";
import { ArrowRight, Clock3, ListTodo } from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Page } from "../components/Page";
import { getPreferences } from "../utils/productivity";
import { getTaskPriorityRecommendation } from "../utils/taskPriority";

const priorityOrder = { High: 3, Medium: 2, Low: 1 };
const plannerStartMinute = 9 * 60;

function formatClockTime(totalMinutes) {
  const minutesInDay = totalMinutes % (24 * 60);
  const date = new Date(
    2000,
    0,
    1,
    Math.floor(minutesInDay / 60),
    minutesInDay % 60,
  );
  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (!hours) return `${remainingMinutes} min`;
  if (!remainingMinutes) return `${hours} hr`;
  return `${hours} hr ${remainingMinutes} min`;
}

function getTaskEstimate(task) {
  const estimate = Number(task.estimatedMinutes);
  return Number.isFinite(estimate) && estimate >= 15 ? estimate : 60;
}

export function DailyPlanner() {
  const tasks = useSelector((state) => state.tasks);
  const availableHours = getPreferences().dailyAvailableHours || 6;
  const completedTasks = tasks.filter((task) => task.status === "done");
  const activeTasks = useMemo(
    () => tasks.filter((task) => task.status !== "done"),
    [tasks],
  );
  const availableMinutes = availableHours * 60;

  const orderedTasks = useMemo(
    () =>
      activeTasks.toSorted((first, second) => {
        const priorityDifference =
          priorityOrder[getTaskPriorityRecommendation(second).priority] -
          priorityOrder[getTaskPriorityRecommendation(first).priority];
        if (priorityDifference) return priorityDifference;

        const deadlineDifference = (first.dueDate || "9999-12-31").localeCompare(
          second.dueDate || "9999-12-31",
        );
        if (deadlineDifference) return deadlineDifference;
        return (first.createdAt || "").localeCompare(second.createdAt || "");
      }),
    [activeTasks],
  );

  const plan = useMemo(() => {
    const scheduled = [];
    let remainingMinutes = availableMinutes;

    for (let index = 0; index < orderedTasks.length; index += 1) {
      const task = orderedTasks[index];
      const duration = getTaskEstimate(task);

      if (duration > remainingMinutes) {
        return {
          scheduled,
          remaining: orderedTasks.slice(index),
          plannedMinutes: availableMinutes - remainingMinutes,
        };
      }

      const startMinute =
        plannerStartMinute + availableMinutes - remainingMinutes;
      scheduled.push({
        task,
        duration,
        startMinute,
        endMinute: startMinute + duration,
      });
      remainingMinutes -= duration;
    }

    return {
      scheduled,
      remaining: [],
      plannedMinutes: availableMinutes - remainingMinutes,
    };
  }, [availableMinutes, orderedTasks]);

  const capacityPercent = Math.round(
    (plan.plannedMinutes / availableMinutes) * 100,
  );

  return (
    <Page kicker="Plan your day" title="Daily planner">
      <div className="planner-summary">
        <div>
          <p>
            Your plan is generated from active tasks, smart priority, deadlines,
            and time estimates.
          </p>
          <Link to="/settings" className="planner-settings-link">
            Change available hours <ArrowRight size={14} />
          </Link>
        </div>
        <div className="planner-capacity">
          <Clock3 size={17} />
          <strong>{availableHours} hours available</strong>
          <span>Timeline starts at 9:00 AM</span>
        </div>
      </div>

      <section className="planner-stats" aria-label="Daily planner summary">
        <div>
          <span>Planned</span>
          <strong>{plan.scheduled.length}</strong>
          <small>{formatDuration(plan.plannedMinutes)} scheduled</small>
        </div>
        <div>
          <span>Completed tasks</span>
          <strong>{completedTasks.length}</strong>
          <small>in your workspace</small>
        </div>
        <div>
          <span>Remaining</span>
          <strong>{activeTasks.length}</strong>
          <small>unfinished tasks</small>
        </div>
        <div>
          <span>Outside today's plan</span>
          <strong>{plan.remaining.length}</strong>
          <small>don't fit in today's hours</small>
        </div>
      </section>

      <section className="planner-capacity-panel">
        <div>
          <span>Planned time</span>
          <strong>
            {formatDuration(plan.plannedMinutes)} of {availableHours} hours
          </strong>
        </div>
        <div
          className="planner-capacity-track"
          role="progressbar"
          aria-label="Planned time capacity"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={capacityPercent}
        >
          <span style={{ width: `${capacityPercent}%` }} />
        </div>
      </section>

      <div className="planner-columns">
        <section className="planner-timeline-panel">
          <div className="panel-title">
            <div>
              <p className="overline">Auto-generated</p>
              <h2>Today's timeline</h2>
            </div>
            <ListTodo size={18} />
          </div>
          {plan.scheduled.length ? (
            <ol className="planner-timeline">
              {plan.scheduled.map(({ task, duration, startMinute, endMinute }) => {
                const recommendation = getTaskPriorityRecommendation(task);
                return (
                  <li className="planner-timeline-item" key={task.id}>
                    <div className="planner-time">
                      <strong>{formatClockTime(startMinute)}</strong>
                      <span>{formatClockTime(endMinute)}</span>
                    </div>
                    <div className="planner-timeline-content">
                      <div>
                        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                        <span className={`priority ${recommendation.priority.toLowerCase()}`}>
                          {recommendation.priority}
                        </span>
                      </div>
                      <p>
                        {formatDuration(duration)}
                        {task.dueDate ? ` · Due ${task.dueDate}` : " · No deadline"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="planner-empty">
              <ListTodo size={21} />
              <strong>
                {activeTasks.length
                  ? "No tasks fit into today's plan yet"
                  : "No active tasks to plan"}
              </strong>
              <span>
                {activeTasks.length
                  ? "Adjust a task estimate or your available hours."
                  : "Create a task to build a new daily plan."}
              </span>
              <Link to="/dashboard">Go to tasks</Link>
            </div>
          )}
        </section>

        <section className="planner-remaining-panel">
          <div className="panel-title">
            <div>
              <p className="overline">After today's capacity</p>
              <h2>Remaining to plan</h2>
            </div>
            <span>{plan.remaining.length}</span>
          </div>
          {plan.remaining.length ? (
            <ul className="planner-remaining-list">
              {plan.remaining.map((task) => (
                <li key={task.id}>
                  <Link to={`/tasks/${task.id}`}>{task.title}</Link>
                  <span>{formatDuration(getTaskEstimate(task))}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">
              All active tasks fit within the available time.
            </p>
          )}
        </section>
      </div>
    </Page>
  );
}
