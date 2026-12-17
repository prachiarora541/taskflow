import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  BarChart3,
  CalendarDays,
  CircleUserRound,
  Clock3,
  Grid2X2,
  Home,
  LayoutDashboard,
  ListTodo,
  Settings,
} from "lucide-react";
import { defaultUser } from "../utils/user";

const links = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/planner", label: "Daily planner", icon: ListTodo },
  { to: "/matrix", label: "Eisenhower matrix", icon: Grid2X2 },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
];

export function Sidebar() {
  const profile = useSelector((state) => state.profile);
  const user = profile || defaultUser;

  return (
    <aside className="sidebar">
      <NavLink className="sidebar-brand" to="/dashboard">
        <span className="sidebar-brand-mark">T</span>
        <span>task<span>flow</span></span>
      </NavLink>
      <div className="sidebar-section-label">Workspace</div>
      <nav className="sidebar-nav" aria-label="Workspace navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={label} to={to} end={end}>
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-section-label tools-label">Focus</div>
      <nav className="sidebar-nav">
        <NavLink to="/focus">
          <Clock3 size={17} />
          <span>Focus timer</span>
        </NavLink>
      </nav>
      <div className="sidebar-spacer" />
      <nav className="sidebar-nav sidebar-bottom">
        <NavLink to="/settings">
          <Settings size={17} />
          <span>Settings</span>
        </NavLink>
        <NavLink to="/profile">
          <CircleUserRound size={17} />
          <span>Profile</span>
        </NavLink>
      </nav>
      <div className="sidebar-user">
        <span className="avatar">{user.name[0] || "S"}</span>
        <span className="sidebar-user-copy">
          <strong>{user.name}</strong>
          <small>Personal workspace</small>
        </span>
      </div>
    </aside>
  );
}
