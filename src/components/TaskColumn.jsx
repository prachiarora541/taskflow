import { CircleHelp, Plus } from "lucide-react";
import { TaskCard } from "./TaskCard";

export function TaskColumn({
  column,
  tasks,
  onMove,
  onEdit,
  onDelete,
  onAdd,
  dragOver,
  setDragOver,
  onDuplicate,
  selectedIds,
  onToggleSelected,
}) {
  const Icon = column.icon;
  return (
    <section
      className={`column ${dragOver === column.id ? "drag-target" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragOver(column.id);
      }}
      onDragLeave={() => setDragOver(null)}
      onDrop={(event) => {
        const taskId =
          event.dataTransfer.getData("text/plain") ||
          event.dataTransfer.getData("taskId");
        if (taskId) onMove(taskId, column.id);
        setDragOver(null);
      }}
    >
      <div className="column-head">
        <div className={`column-icon ${column.tone}`}>
          <Icon size={16} />
        </div>
        <h2>{column.label}</h2>
        <span>{tasks.length}</span>
      </div>
      <div className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onMove={onMove}
            onEdit={onEdit}
            onDelete={onDelete}
            onDuplicate={onDuplicate}
            selected={selectedIds?.includes(task.id)}
            onToggleSelected={onToggleSelected}
          />
        ))}
        {!tasks.length && (
          <div className="empty-column">
            {dragOver === column.id ? (
              <>
                <CircleHelp size={20} />
                <span>Drop tasks here</span>
              </>
            ) : (
              <>
                <span>No tasks here yet</span>
                <button className="text-link" onClick={onAdd}>
                  <Plus size={15} /> Add task
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
