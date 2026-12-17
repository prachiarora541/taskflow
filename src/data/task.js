import { CheckCircle2, ClipboardList, Clock3 } from "lucide-react";

export const columns = [
  { id: "todo", label: "Pending", icon: ClipboardList, tone: "red" },
  { id: "progress", label: "In progress", icon: Clock3, tone: "yellow" },
  { id: "done", label: "Completed", icon: CheckCircle2, tone: "green" },
];
export const legacyTaskIds = new Set([
  "task-1",
  "task-2",
  "task-3",
  "task-4",
  "task-5",
  "task-6",
]);
export const categories = [
  "Study",
  "Personal",
  "Work",
  "Fitness",
  "Shopping",
  "Other",
];
export const priorities = ["Urgent", "High", "Medium", "Low"];
export const blankTask = {
  title: "",
  description: "",
  category: "Study",
  priority: "Medium",
  importance: "Medium",
  urgency: "Medium",
  startDate: "",
  dueDate: "",
  estimatedMinutes: 60,
  actualMinutes: 0,
  tags: "",
  recurrence: "None",
  subtasks: [],
  comments: [],
  attachments: [],
};
export const getTomorrowDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
};
