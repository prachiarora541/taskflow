# TaskFlow Local Data Schema

TaskFlow currently uses browser LocalStorage, not a relational or cloud database.

## Task

| Field | Type | Description |
|---|---|---|
| id | string | Unique task identifier |
| title | string | Task name |
| description | string | Details |
| status | enum | `todo`, `progress`, or `done` |
| priority | enum | `Urgent`, `High`, `Medium`, or `Low` |
| importance | enum | Eisenhower importance value |
| urgency | enum | Eisenhower urgency value |
| category | string | Work area |
| tags | string[] | Searchable labels |
| startDate | string | ISO date |
| dueDate | string | ISO date |
| estimatedMinutes | number | Planned duration |
| actualMinutes | number | Recorded duration |
| recurrence | enum | None, Daily, Weekly, or Monthly |
| subtasks | object[] | ID, title, and completed state |
| comments | object[] | ID, text, and timestamp |
| attachments | object[] | Metadata for file references |
| createdAt | ISO string | Creation timestamp |
| updatedAt | ISO string | Last modification timestamp |

## Profile

Contains name, username, normalized email, phone, password for demo login, and profile fields.

## Productivity

Contains XP points, completed task IDs, daily completion counts, focus session count, and focus history.

## Preferences

Contains daily goal, available hours, Pomodoro durations, reminder settings, notification preference, and theme preference.

## Future Database Mapping

A later Firestore implementation could store users at `users/{uid}`, tasks at `users/{uid}/tasks/{taskId}`, and productivity under `users/{uid}/productivity/current`.
