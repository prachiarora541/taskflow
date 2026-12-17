import { useMemo, useState } from "react";
import { GripVertical } from "lucide-react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Page } from "../components/Page";
import { priorities } from "../data/task";
import { taskUpdated } from "../features/tasks/tasksSlice";
import { getTaskPriorityRecommendation } from "../utils/taskPriority";

const quadrants = [
  {
    id: "do-first",
    title: "Do First",
    description: "Urgent and important",
    importance: "High",
    urgency: "High",
  },
  {
    id: "schedule",
    title: "Schedule",
    description: "Important but not urgent",
    importance: "High",
    urgency: "Low",
  },
  {
    id: "delegate",
    title: "Delegate",
    description: "Urgent but not important",
    importance: "Low",
    urgency: "High",
  },
  {
    id: "eliminate",
    title: "Eliminate",
    description: "Neither urgent nor important",
    importance: "Low",
    urgency: "Low",
  },
];

function getQuadrantId(task) {
  const isImportant = task.importance === "High";
  const isUrgent = task.urgency === "High";

  if (isImportant && isUrgent) return "do-first";
  if (isImportant) return "schedule";
  if (isUrgent) return "delegate";
  return "eliminate";
}

export function EisenhowerMatrix() {
  const dispatch = useDispatch();
  const tasks = useSelector((state) => state.tasks);
  const [activeQuadrant, setActiveQuadrant] = useState("");

  const tasksByQuadrant = useMemo(
    () =>
      Object.fromEntries(
        quadrants.map((quadrant) => [
          quadrant.id,
          tasks.filter((task) => getQuadrantId(task) === quadrant.id),
        ]),
      ),
    [tasks],
  );

  const updateTask = (id, changes) => {
    dispatch(taskUpdated({ id, changes }));
  };

  const moveTask = (taskId, quadrant) => {
    updateTask(taskId, {
      importance: quadrant.importance,
      urgency: quadrant.urgency,
    });
  };

  const handleDrop = (event, quadrant) => {
    event.preventDefault();
    const taskId =
      event.dataTransfer.getData("text/plain") ||
      event.dataTransfer.getData("taskId");
    if (taskId) moveTask(taskId, quadrant);
    setActiveQuadrant("");
  };

  return (
    <Page kicker="Priority planning" title="Eisenhower Matrix">
      <div className="matrix-intro">
        <p>
          Sort tasks by importance and urgency. Drag a task to another quadrant
          or update either value on its card.
        </p>
        <span>{tasks.length} tasks</span>
      </div>
      <div className="eisenhower-grid">
        {quadrants.map((quadrant, index) => {
          const quadrantTasks = tasksByQuadrant[quadrant.id];
          return (
            <section
              key={quadrant.id}
              className={`eisenhower-quadrant ${quadrant.id} ${
                activeQuadrant === quadrant.id ? "drop-active" : ""
              }`}
              aria-label={`${quadrant.title}: ${quadrant.description}`}
              onDragOver={(event) => {
                event.preventDefault();
                setActiveQuadrant(quadrant.id);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) {
                  setActiveQuadrant("");
                }
              }}
              onDrop={(event) => handleDrop(event, quadrant)}
            >
              <div className="eisenhower-quadrant-heading">
                <span className="eisenhower-quadrant-number">
                  0{index + 1}
                </span>
                <div>
                  <h2>{quadrant.title}</h2>
                  <p>{quadrant.description}</p>
                </div>
                <span className="eisenhower-count">
                  {quadrantTasks.length}
                </span>
              </div>
              <div className="eisenhower-task-list">
                {quadrantTasks.map((task) => (
                  <MatrixTaskCard
                    key={task.id}
                    task={task}
                    onUpdate={updateTask}
                  />
                ))}
                {!quadrantTasks.length && (
                  <div className="eisenhower-empty">
                    <GripVertical size={17} />
                    <span>Drop a task here or adjust its values.</span>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </Page>
  );
}

function MatrixTaskCard({ task, onUpdate }) {
  const recommendation = getTaskPriorityRecommendation(task);

  return (
    <article
      className={`eisenhower-task-card ${task.status === "done" ? "completed" : ""}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.setData("taskId", task.id);
      }}
    >
      <div className="eisenhower-task-title">
        <GripVertical size={15} aria-hidden="true" />
        <Link to={`/tasks/${task.id}`}>{task.title}</Link>
      </div>
      <div className="eisenhower-task-meta">
        <span className={`status-chip ${task.status}`}>
          {task.status === "todo"
            ? "Pending"
            : task.status === "progress"
              ? "In progress"
              : "Completed"}
        </span>
        <span className={`priority ${recommendation.priority.toLowerCase()}`}>
          {recommendation.priority}
        </span>
      </div>
      <p className="eisenhower-task-reason">{recommendation.reason}</p>
      <div className="eisenhower-task-controls">
        <label>
          Importance
          <select
            aria-label={`Importance for ${task.title}`}
            value={task.importance || "Medium"}
            onChange={(event) =>
              onUpdate(task.id, { importance: event.target.value })
            }
          >
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
        <label>
          Urgency
          <select
            aria-label={`Urgency for ${task.title}`}
            value={task.urgency || "Medium"}
            onChange={(event) =>
              onUpdate(task.id, { urgency: event.target.value })
            }
          >
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </select>
        </label>
      </div>
    </article>
  );
}
