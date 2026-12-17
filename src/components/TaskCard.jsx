import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Copy, GripVertical } from "lucide-react";
import { getTaskPriorityRecommendation } from "../utils/taskPriority";

export function TaskCard({
  task,
  onMove,
  onEdit,
  onDelete,
  onDuplicate,
  selected,
  onToggleSelected,
}) {
  const [menu, setMenu] = useState(false);
  const tags = task.tags || [];
  const recommendation = getTaskPriorityRecommendation(task);
  return (
    <article
      className={`task-card ${task.status === "done" ? "completed" : ""}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.setData("taskId", task.id);
      }}
    >
      <div className="card-top">
        <label className="task-select" aria-label={`Select ${task.title}`}>
          <input
            type="checkbox"
            checked={Boolean(selected)}
            onChange={() => onToggleSelected?.(task.id)}
          />
        </label>
        <span className={`status-chip ${task.status}`}>
          {task.status === "todo"
            ? "Pending"
            : task.status === "progress"
              ? "In progress"
              : "Completed"}
        </span>
        <span className={`priority ${task.priority.toLowerCase()}`}>
          <span />
          {task.priority}
        </span>
        <button
          className="more-button"
          onClick={() => setMenu(!menu)}
          aria-label="Task actions"
        >
          •••
        </button>
        {menu && (
          <div className="task-menu">
            {task.status !== "done" && (
              <button
                onClick={() => {
                  setMenu(false);
                  onEdit(task);
                }}
              >
                Edit
              </button>
            )}
            {task.status === "todo" && (
              <button
                onClick={() => {
                  setMenu(false);
                  onMove(task.id, "progress");
                }}
              >
                Move to in progress
              </button>
            )}
            {task.status === "progress" && (
              <>
                <button
                  onClick={() => {
                    setMenu(false);
                    onMove(task.id, "done");
                  }}
                >
                  Mark completed
                </button>
                <button
                  onClick={() => {
                    setMenu(false);
                    onMove(task.id, "todo");
                  }}
                >
                  Move to pending
                </button>
              </>
            )}
            {task.status === "done" && (
              <>
                <button
                  onClick={() => {
                    setMenu(false);
                    onMove(task.id, "progress");
                  }}
                >
                  Move to in progress
                </button>
                <button
                  onClick={() => {
                    setMenu(false);
                    onMove(task.id, "todo");
                  }}
                >
                  Move to pending
                </button>
              </>
            )}
            {onDuplicate && (
              <button
                onClick={() => {
                  setMenu(false);
                  onDuplicate(task.id);
                }}
              >
                <Copy size={13} /> Duplicate
              </button>
            )}
            <button onClick={() => onDelete(task.id)}>Delete</button>
          </div>
        )}
      </div>
      <Link to={`/tasks/${task.id}`} className="task-title">
        {task.title}
      </Link>
      <p>{task.description}</p>
      <div
        className={`smart-priority ${recommendation.priority.toLowerCase()}`}
        aria-label={`Suggested ${recommendation.priority} priority: ${recommendation.reason}`}
      >
        <strong>Suggested {recommendation.priority}</strong>
        <span>{recommendation.reason}</span>
        {recommendation.isUrgent && (
          <span className="task-priority-flag">Urgent</span>
        )}
        {recommendation.isOverdue && (
          <span className="task-deadline-flag overdue">Overdue</span>
        )}
        {recommendation.isDueSoon && (
          <span className="task-deadline-flag">Due soon</span>
        )}
      </div>
      {task.subtasks?.length > 0 && (
        <div className="task-subtask-progress">
          <span>{task.subtasks.filter((subtask) => subtask.completed).length}/{task.subtasks.length} steps</span>
          <div><i style={{ width: `${(task.subtasks.filter((subtask) => subtask.completed).length / task.subtasks.length) * 100}%` }} /></div>
        </div>
      )}
      <div className="card-meta">
        <span>
          <CalendarDays size={14} />
          {task.dueDate
            ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : "No date"}
        </span>
        <span className="category">{task.category}</span>
      </div>
      <div className="card-bottom">
        <div className="tags">
          {tags.slice(0, 2).map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
        </div>
        <div className="card-actions">
          {task.status !== "done" && (
            <button onClick={() => onEdit(task)}>Edit</button>
          )}
          <Link to={`/tasks/${task.id}`}>View</Link>
        </div>
      </div>
      <div className="drag-handle">
        <GripVertical size={15} />
      </div>
    </article>
  );
}
