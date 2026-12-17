const priorityScores = {
  Low: 1,
  Medium: 2,
  High: 3,
  Urgent: 4,
};

function getDaysUntilDue(dueDate, today) {
  if (!dueDate) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate);
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const dueTimestamp = Date.UTC(year, month - 1, day);
  const parsedDate = new Date(dueTimestamp);
  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return null;
  }

  const todayTimestamp = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  return Math.round((dueTimestamp - todayTimestamp) / 86_400_000);
}

function formatDeadline(daysUntilDue) {
  if (daysUntilDue === null) return "No due date";
  if (daysUntilDue < 0) {
    const daysLate = Math.abs(daysUntilDue);
    return `Overdue by ${daysLate} day${daysLate === 1 ? "" : "s"}`;
  }
  if (daysUntilDue === 0) return "Due today";
  if (daysUntilDue === 1) return "Due tomorrow";
  return `Due in ${daysUntilDue} days`;
}

export function getTaskPriorityRecommendation(task, today = new Date()) {
  const importance = task.importance || "Medium";
  const urgency = task.urgency || "Medium";
  const daysUntilDue = getDaysUntilDue(task.dueDate, today);
  const deadlineBonus =
    daysUntilDue !== null && daysUntilDue <= 1
      ? 2
      : daysUntilDue !== null && daysUntilDue <= 3
        ? 1
        : 0;
  const score =
    (priorityScores[importance] || priorityScores.Medium) * 1 +
    (priorityScores[urgency] || priorityScores.Medium) * 1 +
    deadlineBonus;
  const priority = score >= 6 ? "High" : score >= 4 ? "Medium" : "Low";
  const deadlineLabel = formatDeadline(daysUntilDue);
  const isCompleted = task.status === "done";
  const isOverdue = !isCompleted && daysUntilDue !== null && daysUntilDue < 0;
  const isDueSoon =
    !isCompleted &&
    daysUntilDue !== null &&
    daysUntilDue >= 0 &&
    daysUntilDue <= 1;
  const isUrgent =
    !isCompleted &&
    (urgency === "High" || isOverdue || isDueSoon);
  const deadlineReason = deadlineBonus
    ? `${deadlineBonus} deadline point${deadlineBonus === 1 ? "" : "s"} (${deadlineLabel.toLowerCase()})`
    : "no deadline points";

  return {
    priority,
    score,
    deadlineLabel,
    reason: `${importance} importance + ${urgency} urgency + ${deadlineReason} = ${score} points`,
    isUrgent,
    isDueSoon,
    isOverdue,
  };
}
