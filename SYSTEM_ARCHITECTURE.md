# TaskFlow System Architecture

## Architecture Overview

TaskFlow is a browser-only single-page application using React and Redux. The browser is both presentation and state host. Vite serves development and production assets.

## Component Layers

1. Routing and shell: `App.jsx`, `Sidebar`, `Navbar`, protected route.
2. Page components: dashboard, planner, calendar, focus, analytics, settings, and profile.
3. Feature components: task modal, cards, columns, matrix cards, and shared widgets.
4. State layer: Redux Toolkit task/profile slices.
5. Utility layer: persistence, session, priority, productivity, and validation.
6. Data layer: browser LocalStorage.

## Request and Action Flow

User action -> React event handler -> Redux action -> slice reducer -> store subscription -> LocalStorage -> selectors -> rerender.

## Storage Keys

- `tasks`: task array.
- `profile`: profile object.
- `currentUser`: demo logged-in profile.
- `taskflowSession`: session timing.
- `taskflowProductivity`: XP, completions, streak inputs, focus history.
- `taskflowActivity`: recent activity entries.
- `taskflowPreferences`: goals, available hours, timer durations, notifications.
- `taskflowTheme`: selected theme.

## Security Boundary

The current authentication boundary is a demo UX boundary only. It is not suitable for secrets or sensitive data. Browser LocalStorage must not be considered secure storage.
