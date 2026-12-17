# TaskFlow Project Documentation

## 1. Project Introduction

TaskFlow is a browser-based productivity and task workflow system built for the B.Tech CSE end-semester project. It helps users create, prioritize, schedule, track, analyze, and complete tasks through a responsive React dashboard.

## 2. Problem Statement

Students and professionals often manage work in disconnected notes or checklists that do not show deadline risk, workload, status, or progress. TaskFlow centralizes task data and provides Kanban, calendar, planner, focus, analytics, and productivity views.

## 3. Objectives

- Create and maintain task workflows.
- Make status, priority, deadlines, and progress visible.
- Support recurring work, subtasks, comments, and attachment references.
- Provide real rule-based scheduling recommendations.
- Persist local user and productivity data.
- Generate analytics from application data.
- Provide a responsive light/dark interface.

## 4. Features and Modules

Dashboard, Kanban board, task CRUD and bulk actions, task detail pages, smart planner, Eisenhower matrix, calendar, Pomodoro focus timer, analytics, profile, settings, gamification, browser notifications, CSV export, recurring tasks, search, filters, sorting, and frontend demo authentication.

## 5. Technology Stack

- React 19: reusable component-based user interface.
- Vite: fast development server and production bundling.
- JavaScript ES modules: no TypeScript conversion was needed.
- Redux Toolkit: shared task and profile state.
- React Redux: React bindings for Redux.
- React Router: protected and public route management.
- React Hook Form: validated task and profile forms.
- Lucide React: consistent interface icons.
- CSS Grid and Flexbox: responsive layouts.
- LocalStorage: browser persistence.

## 6. System Architecture

The application uses a component-based client architecture. Routes are lazy loaded by `App.jsx`. Protected routes check the demo session utility. Redux stores tasks and profile state. Utility modules calculate planning, priority, productivity, activity, and persistence values. Components render derived state and dispatch Redux actions.

## 7. Folder Structure

- `src/App.jsx`: routes and application layout.
- `src/pages/`: route-level views.
- `src/components/`: reusable navigation, forms, task cards, columns, and panels.
- `src/features/`: Redux Toolkit task and profile slices.
- `src/app/`: store and LocalStorage persistence.
- `src/data/`: task defaults and selectable values.
- `src/hooks/`: task details and theme hooks.
- `src/utils/`: session, validation, productivity, CSV, and priority logic.
- `src/styles/`: modular CSS for each visual area.

## 8. Data Flow

1. A page dispatches a Redux action.
2. The appropriate slice creates a new immutable task/profile state.
3. `store.subscribe` saves `tasks` and `profile` to LocalStorage.
4. Components select updated state and rerender.
5. Derived values such as overdue counts and completion rates are calculated from current tasks.

## 9. Redux State

The store contains `tasks` and `profile`. Task actions support create, update, delete, duplicate, bulk status update, bulk delete, and recurring operations. Profile actions support registration and profile updates.

## 10. CRUD Operations

- Create: task form dispatches `taskAdded`.
- Read: dashboard and task detail pages select Redux tasks.
- Update: task form and status controls dispatch `taskUpdated`.
- Delete: delete actions dispatch `taskDeleted` after confirmation.
- Duplicate: `tasksDuplicated` creates a copied pending task with fresh subtasks.
- Bulk: `tasksBulkStatusUpdated` and `tasksBulkDeleted` operate on selected IDs.

## 11. Persistence and Authentication

Tasks, profile, preferences, productivity, activity, focus history, and the session are stored in browser LocalStorage. Authentication is explicitly a frontend demo: it checks local credentials and uses an inactivity-based session. It is not secure server authentication and does not use encrypted passwords or Firebase.

## 12. Smart Task Planner Algorithm

The planner filters incomplete tasks and sorts them using a calculated priority score, due date, and creation date. It treats overdue tasks and tasks due within one day as stronger deadline candidates. Each task estimate is converted to minutes and scheduled after 9:00 AM until configured available hours are consumed. Tasks outside capacity remain in the unscheduled list. The displayed priority includes a formula and deadline label as the explanation.

## 13. Gamification Algorithm

XP is earned once per task ID for completing a task. Urgent work earns 25 XP, high 20, medium 12, and low 8. Level is `floor(total XP / 100) + 1`. Streak values use consecutive dates with at least one completion. Badges are calculated from completed task count; achievements include First Win, Momentum, and Task Master.

## 14. Limitations

- Browser storage is device-specific and can be cleared.
- Demo authentication is not suitable for production security.
- Attachment metadata is stored locally; file contents are not uploaded.
- Notifications require browser support and explicit permission.
- No backend or cross-device synchronization is implemented.

## 15. Future Scope

Possible future work includes Firebase or another backend, server-side authentication, cloud Firestore synchronization, file storage, push reminders, team collaboration, shared calendars, audit history, calendar APIs, AI-assisted natural-language scheduling, and automated testing.

## Viva Questions and Detailed Answers

1. **What is TaskFlow?** It is a React-based productivity dashboard for organizing and analyzing tasks.
2. **Why React?** It provides reusable components and efficient UI updates.
3. **Why Vite?** It provides fast development builds and optimized production bundles.
4. **Why Redux?** Shared tasks and profile need consistent updates across pages.
5. **What is a reducer?** A pure state transformation function in Redux Toolkit.
6. **What is createSlice?** It combines initial state, reducers, and generated action creators.
7. **How is the store configured?** `configureStore` registers task and profile reducers.
8. **How are tasks persisted?** Redux subscription serializes state into LocalStorage.
9. **What happens on refresh?** `loadPersistedState` reads and parses saved JSON.
10. **What is the task status model?** `todo`, `progress`, and `done`.
11. **What is the Kanban board?** It is a three-column workflow with HTML drag and drop.
12. **How does drag and drop move tasks?** A card stores its ID in `dataTransfer`; the destination dispatches `taskUpdated`.
13. **How are overdue tasks found?** Due date strings are compared with the local today's date.
14. **How is completion percentage calculated?** Completed tasks divided by total tasks, multiplied by 100.
15. **How does task search work?** It combines searchable fields and applies case-insensitive filtering.
16. **How do filters combine?** Filters are chained with AND semantics.
17. **How does sorting work?** `toSorted` returns a new array ordered by the selected rule.
18. **What priority values exist?** Urgent, High, Medium, and Low.
19. **How is smart priority calculated?** Importance and urgency scores are combined with a deadline bonus.
20. **What is the Eisenhower Matrix?** A four-quadrant importance/urgency prioritization model.
21. **How does the matrix update?** Dragging or changing importance/urgency dispatches task updates.
22. **How does recurrence work?** Completing a recurring task creates a pending next copy on the next daily, weekly, or monthly date.
23. **How are subtasks tracked?** Each subtask has an ID and completed boolean.
24. **How are comments stored?** Comments are objects containing ID, text, and timestamp.
25. **How are attachments handled?** The app stores attachment metadata, not uploaded file contents.
26. **How does bulk delete work?** Confirmed selected IDs are passed to `tasksBulkDeleted`.
27. **How does duplicate work?** A copied task receives a new ID and reset subtask completion.
28. **How is daily XP calculated?** XP is earned once by priority when a task is completed.
29. **How are levels calculated?** Every 100 XP increases the level.
30. **How is a streak calculated?** The code counts backward through consecutive completion-date keys.
31. **How does the Pomodoro timer work?** A one-second interval decrements a mode-specific duration.
32. **What modes are available?** Focus, short break, and long break.
33. **How are focus durations configured?** Preferences are read from LocalStorage and applied to timer durations.
34. **How are focus sessions stored?** A focus history entry contains completion time and duration.
35. **When are notifications sent?** Only after browser permission is granted and the session mode completes.
36. **How does the calendar work?** Tasks are grouped by `dueDate` and displayed in month cells.
37. **How can calendar tasks be created?** The calendar opens the dashboard with a due-date query that prefills the task form.
38. **What analytics are real?** Task status counts, category and priority distributions, weekly completions, completion rate, average elapsed time, and focus totals.
39. **How is CSV exported?** Task fields are escaped and downloaded with a browser Blob URL.
40. **What is the protected route?** It renders only if `hasActiveSession()` finds a valid session.
41. **How long does a demo session last?** 30 minutes of inactivity.
42. **How is activity tracked?** The protected layout refreshes the session on user interaction events.
43. **How is theme persisted?** ThemeContext and LocalStorage preferences retain the selected theme.
44. **What does reset workspace do?** It dispatches `tasksCleared` after confirmation.
45. **What is the difference between demo auth and real auth?** Demo auth stores credentials locally; real auth requires server or Firebase security.
46. **Why is a data-service architecture useful?** It allows LocalStorage implementation to later be replaced with a cloud provider.
47. **How does the profile page work?** It reads Redux profile state and dispatches updates after validation.
48. **How are forms validated?** React Hook Form validates required fields, patterns, ranges, and cross-field password confirmation.
49. **How is the UI responsive?** CSS breakpoints switch sidebar, board, grids, and controls for smaller screens.
50. **What are the main project limitations?** No backend, local-only demo auth, metadata-only attachments, and no cross-device sync.
