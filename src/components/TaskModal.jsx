import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { ArrowLeft, Plus, Trash2, X } from "lucide-react";
import {
  blankTask,
  categories,
  priorities,
} from "../data/task";
import { getTaskPriorityRecommendation } from "../utils/taskPriority";

export function TaskModal({ task, onClose, onSave, initialDueDate }) {
  const [subtasks, setSubtasks] = useState(task?.subtasks || []);
  const [newSubtask, setNewSubtask] = useState("");
  const [comments, setComments] = useState(task?.comments || []);
  const [newComment, setNewComment] = useState("");
  const [attachments, setAttachments] = useState(task?.attachments || []);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    defaultValues: task
      ? { ...blankTask, ...task, tags: (task.tags || []).join(", ") }
      : { ...blankTask, dueDate: initialDueDate || "" },
  });
  const importance = useWatch({ control, name: "importance" });
  const urgency = useWatch({ control, name: "urgency" });
  const dueDate = useWatch({ control, name: "dueDate" });
  const recommendation = getTaskPriorityRecommendation({
    importance,
    urgency,
    dueDate,
  });

  const save = (form) => {
    onSave({ ...form, subtasks, comments, attachments });
  };

  const addSubtask = () => {
    const title = newSubtask.trim();
    if (!title) return;
    setSubtasks((items) => [...items, { id: `subtask-${Date.now()}`, title, completed: false }]);
    setNewSubtask("");
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <p className="overline">{task ? "Update task" : "New focus"}</p>
            <h2>{task ? "Edit task" : "Create a task"}</h2>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>
        <form onSubmit={handleSubmit(save)}>
          <label>
            <span className="field-label">
              Task title <b className="required-mark">*</b>
            </span>
            <input
              placeholder="e.g. Complete React assignment"
              {...register("title", {
                required: "Task title is required.",
                validate: (value) =>
                  Boolean(value.trim()) || "Task title is required.",
              })}
            />
            {errors.title && (
              <span className="form-error">{errors.title.message}</span>
            )}
          </label>
          <label>
            Description
            <textarea
              placeholder="What does done look like?"
              rows="3"
              {...register("description")}
            />
          </label>
          <div className="form-grid">
            <label>
              <span className="field-label">
                Category <b className="required-mark">*</b>
              </span>
              <select {...register("category")}>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="field-label">
                Priority (manual) <b className="required-mark">*</b>
              </span>
              <select {...register("priority")}>
                {priorities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-grid">
            <label>
              Start date
              <input type="date" {...register("startDate")} />
            </label>
            <label>
              Due date
              <input
                type="date"
                {...register("dueDate")}
              />
            </label>
          </div>
          <div className="form-grid">
            <label>
              Tags
              <input placeholder="React, college" {...register("tags")} />
            </label>
            <label>
              Actual time spent (minutes)
              <input
                type="number"
                min="0"
                max="10080"
                {...register("actualMinutes", { valueAsNumber: true })}
              />
            </label>
          </div>
          <label className="task-duration-field">
            Estimated effort (minutes)
            <input
              type="number"
              min="15"
              max="480"
              step="15"
              {...register("estimatedMinutes", {
                valueAsNumber: true,
                required: "Enter an estimate between 15 and 480 minutes.",
                min: {
                  value: 15,
                  message: "The estimate must be at least 15 minutes.",
                },
                max: {
                  value: 480,
                  message: "The estimate cannot exceed 480 minutes.",
                },
                validate: (value) =>
                  (Number.isInteger(value) && value % 15 === 0) ||
                  "Use 15-minute increments.",
              })}
            />
            {errors.estimatedMinutes && (
              <span className="form-error">
                {errors.estimatedMinutes.message}
              </span>
            )}
          </label>
          <div className="form-grid">
            <label>
              <span className="field-label">Importance</span>
              <select {...register("importance")}>
                {priorities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="field-label">Urgency</span>
              <select {...register("urgency")}>
                {priorities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <div
            className={`smart-priority ${recommendation.priority.toLowerCase()}`}
            aria-live="polite"
          >
            <strong>Suggested priority: {recommendation.priority}</strong>
            <span>
              {recommendation.reason}
              {recommendation.isOverdue
                ? " — this task is overdue."
                : recommendation.isDueSoon
                  ? " — this task is due soon."
                  : ""}
            </span>
          </div>
          <label>
            Recurrence
            <select {...register("recurrence")}>
              {["None", "Daily", "Weekly", "Monthly"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <div className="subtask-editor">
            <span className="field-label">Subtasks</span>
            {subtasks.map((subtask) => (
              <div className="subtask-edit-row" key={subtask.id}>
                <span>{subtask.title}</span>
                <button type="button" className="icon-button" aria-label={`Remove ${subtask.title}`} onClick={() => setSubtasks((items) => items.filter((item) => item.id !== subtask.id))}><Trash2 size={14} /></button>
              </div>
            ))}
            <div className="subtask-add-row">
              <input value={newSubtask} onChange={(event) => setNewSubtask(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addSubtask(); } }} placeholder="Add a smaller step" aria-label="New subtask" />
              <button type="button" className="secondary-button" onClick={addSubtask}><Plus size={15} /> Add</button>
            </div>
          </div>
          <div className="subtask-editor">
            <span className="field-label">Comments</span>
            {comments.map((comment) => (
              <div className="subtask-edit-row" key={comment.id}>
                <span>{comment.text}</span>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Remove comment"
                  onClick={() => setComments((items) => items.filter((item) => item.id !== comment.id))}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="subtask-add-row">
              <input
                value={newComment}
                onChange={(event) => setNewComment(event.target.value)}
                placeholder="Add a note or comment"
                aria-label="New comment"
              />
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  const text = newComment.trim();
                  if (!text) return;
                  setComments((items) => [
                    ...items,
                    { id: `comment-${Date.now()}`, text, at: new Date().toISOString() },
                  ]);
                  setNewComment("");
                }}
              >
                <Plus size={15} /> Add
              </button>
            </div>
          </div>
          <label>
            Attachments
            <input
              type="file"
              multiple
              onChange={(event) => {
                setAttachments(
                  Array.from(event.target.files || []).map((file) => ({
                    id: `attachment-${Date.now()}-${file.name}`,
                    name: file.name,
                    size: file.size,
                    type: file.type,
                  })),
                );
              }}
            />
            {attachments.length > 0 && (
              <span className="field-hint">{attachments.length} attachment reference(s) saved</span>
            )}
          </label>
          <div className="modal-actions">
            <button
              type="button"
              className="secondary-button"
              onClick={onClose}
            >
              Cancel
            </button>
            <button className="primary-button" type="submit">
              {task ? "Save changes" : "Create task"}{" "}
              <ArrowLeft size={16} className="flip" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
