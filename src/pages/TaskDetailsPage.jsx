import { Trash2 } from "lucide-react";
import { Fact, Page } from "../components/Page";
import { useTaskDetails } from "../hooks/useTaskDetails";
import { NotFound } from "./NotFound";

export function TaskDetailsPage() {
  const { task, updateStatus, toggleSubtask, deleteTask, navigate } = useTaskDetails();

  if (!task) return <NotFound />;

  return (
    <Page kicker="Task details" title={task.title}>
      <div className="detail-panel">
        <div className="detail-copy">
          <span className={`priority ${task.priority.toLowerCase()}`}>
            <span />
            {task.priority} priority
          </span>
          <p>{task.description || "No description added."}</p>
          <div className="detail-tags">
            {(task.tags || []).map((tag) => (
              <span key={tag}>#{tag}</span>
            ))}
          </div>
          {task.subtasks?.length > 0 && (
            <section className="detail-subtasks">
              <div className="panel-title">
                <h2>Subtasks</h2>
                <span>{task.subtasks.filter((item) => item.completed).length}/{task.subtasks.length} complete</span>
              </div>
              {task.subtasks.map((subtask) => (
                <label className={`detail-subtask ${subtask.completed ? "complete" : ""}`} key={subtask.id}>
                  <input type="checkbox" checked={subtask.completed} onChange={() => toggleSubtask(subtask.id)} />
                  <span>{subtask.title}</span>
                </label>
              ))}
            </section>
          )}
          {task.comments?.length > 0 && (
            <section className="detail-subtasks">
              <div className="panel-title"><h2>Comments</h2><span>{task.comments.length}</span></div>
              {task.comments.map((comment) => (
                <div className="detail-comment" key={comment.id}>
                  <p>{comment.text}</p>
                  {comment.at && <small>{new Date(comment.at).toLocaleString()}</small>}
                </div>
              ))}
            </section>
          )}
          {task.attachments?.length > 0 && (
            <section className="detail-subtasks">
              <div className="panel-title"><h2>Attachments</h2><span>{task.attachments.length}</span></div>
              {task.attachments.map((attachment) => (
                <div className="detail-comment" key={attachment.id}>
                  <p>{attachment.name}</p>
                  <small>{Math.max(1, Math.round((attachment.size || 0) / 1024))} KB</small>
                </div>
              ))}
            </section>
          )}
        </div>
        <div className="detail-facts">
          <Fact
            label="Status"
            value={
              task.status === "progress"
                ? "In progress"
                : task.status === "done"
                  ? "Completed"
                  : "To do"
            }
            tone={`${task.status}-fact`}
          />
          <Fact label="Category" value={task.category} />
          <Fact label="Due date" value={task.dueDate || "Not set"} />
          <Fact label="Start date" value={task.startDate || "Not set"} />
          <Fact label="Estimate" value={`${task.estimatedMinutes || 0} minutes`} />
          <Fact label="Actual time" value={`${task.actualMinutes || 0} minutes`} />
          <Fact label="Repeat" value={task.recurrence && task.recurrence !== "None" ? task.recurrence : "No"} />
          <Fact label="Created" value={task.createdAt ? new Date(task.createdAt).toLocaleDateString() : "Unknown"} />
          <Fact
            label="Updated"
            value={new Date(task.updatedAt).toLocaleDateString()}
          />
        </div>
        <div className="detail-actions">
          <button className="secondary-button" onClick={deleteTask}>
            <Trash2 size={16} /> Delete task
          </button>
          {task.status !== "done" && (
            <button
              className="primary-button"
              onClick={() => navigate(`/dashboard?edit=${encodeURIComponent(task.id)}`)}
            >
              Edit task
            </button>
          )}
          {task.status === "todo" && (
            <button
              className="secondary-button"
              onClick={() => updateStatus("progress")}
            >
              Move to in progress
            </button>
          )}
          {task.status === "progress" && (
            <button
              className="secondary-button"
              onClick={() => updateStatus("done")}
            >
              Mark completed
            </button>
          )}
          {task.status === "done" && (
            <button
              className="secondary-button"
              onClick={() => updateStatus("progress")}
            >
              Move to in progress
            </button>
          )}
        </div>
      </div>
    </Page>
  );
}
