import { NavLink } from "react-router-dom";
import {
  BarChart3,
  CalendarDays,
  Clock3,
  Grid2X2,
  Home as HomeIcon,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Settings as SettingsIcon,
  UserCircle,
} from "lucide-react";
import { TaskSearch } from "./TaskSearch";

export function MobileNavigation({
  query,
  setQuery,
  onSearch,
  onClose,
  onLogout,
}) {
  return (
    <div className="mobile-menu">
      <TaskSearch
        query={query}
        setQuery={setQuery}
        onSubmit={onSearch}
        label="Search tasks"
      />
      <NavLink to="/" onClick={onClose}>
        <HomeIcon size={17} /> Home
      </NavLink>
      <NavLink to="/dashboard" onClick={onClose}>
        <LayoutDashboard size={17} /> Dashboard
      </NavLink>
      <NavLink to="/planner" onClick={onClose}>
        <ListTodo size={17} /> Daily planner
      </NavLink>
      <NavLink to="/matrix" onClick={onClose}>
        <Grid2X2 size={17} /> Eisenhower matrix
      </NavLink>
      <NavLink to="/analytics" onClick={onClose}>
        <BarChart3 size={17} /> Analytics
      </NavLink>
      <NavLink to="/calendar" onClick={onClose}>
        <CalendarDays size={17} /> Calendar
      </NavLink>
      <NavLink to="/focus" onClick={onClose}>
        <Clock3 size={17} /> Focus timer
      </NavLink>
      <NavLink to="/settings" onClick={onClose}>
        <SettingsIcon size={17} /> Settings
      </NavLink>
      <NavLink to="/profile" onClick={onClose}>
        <UserCircle size={17} /> Profile
      </NavLink>
      <button onClick={onLogout}>
        <LogOut size={17} /> Logout
      </button>
    </div>
  );
}
