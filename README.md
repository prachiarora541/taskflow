# TaskFlow

TaskFlow is a professional React + Vite productivity dashboard for organizing tasks and understanding personal progress. It includes a Kanban board, dashboard, calendar, smart planner, Eisenhower matrix, Pomodoro focus timer, analytics, gamification, profile, settings, and CSV export.

## Features

- Task CRUD, search, filters, sorting, duplication, subtasks, comments, and attachment metadata
- Kanban drag-and-drop with bulk status updates and bulk delete
- Dynamic dashboard metrics, deadlines, activity, streak, XP, levels, badges, and weekly challenge
- Rule-based daily planner and Eisenhower matrix
- Monthly calendar with task indicators and task creation links
- Configurable Pomodoro focus, short-break, and long-break sessions
- Browser notification permission handling
- Real analytics for categories, priorities, completion, elapsed completion time, and focus time
- LocalStorage persistence and protected frontend demo authentication
- Responsive light/dark interface

## Technology

React, Vite, JavaScript, Redux Toolkit, React Redux, React Router, React Hook Form, Lucide React, CSS Grid, Flexbox, and browser LocalStorage.

## Installation

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173/`.

Create an account through `/signup`, then log in through `/login`. The authentication is a browser demo and is not server authentication.

## Production

```bash
npm run build
npm run preview
```

For static hosting, route unknown URLs to `index.html` when direct navigation to nested React routes is required.

## Project Documentation

- [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md)
- [SYSTEM_ARCHITECTURE.md](./SYSTEM_ARCHITECTURE.md)
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)

## Persistence and Security

Tasks and profile data persist in browser LocalStorage. No backend or cloud database is required. Firebase credentials are not included. Demo authentication and locally stored passwords must not be presented as production security.
