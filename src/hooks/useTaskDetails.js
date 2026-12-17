import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  taskAdded,
  taskDeleted,
  taskUpdated,
} from "../features/tasks/tasksSlice";
import {
  buildNextRecurringTask,
  recordActivity,
  recordTaskCompletion,
} from "../utils/productivity";

export function useTaskDetails() {
  const { id } = useParams();
  const tasks = useSelector((state) => state.tasks);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const task = tasks.find((item) => item.id === id);

  const updateStatus = (status) => {
    if (status === "done" && task?.status !== "done") {
      recordTaskCompletion(task);
      recordActivity("Completed", task.title);
      const nextTask = buildNextRecurringTask(task);
      if (nextTask) {
        dispatch(taskAdded(nextTask));
        recordActivity("Scheduled next", task.title);
      }
    } else if (task) {
      recordActivity("Moved", task.title);
    }
    dispatch(taskUpdated({ id, changes: { status } }));
  };

  const toggleSubtask = (subtaskId) => {
    dispatch(taskUpdated({
      id,
      changes: {
        subtasks: (task?.subtasks || []).map((subtask) =>
          subtask.id === subtaskId
            ? { ...subtask, completed: !subtask.completed }
            : subtask,
        ),
      },
    }));
  };

  const deleteTask = () => {
    if (!window.confirm("Delete this task?")) {
      return;
    }

    dispatch(taskDeleted(id));
    navigate("/dashboard");
  };

  return { task, updateStatus, toggleSubtask, deleteTask, navigate };
}
