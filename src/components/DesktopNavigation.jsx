import { NavLink } from "react-router-dom";
import {
  BarChart3,
  Home as HomeIcon,
  LayoutDashboard,
  Settings as SettingsIcon,
  UserCircle,
} from "lucide-react";

export function DesktopNavigation() {
  return (
    <nav className="main-nav">
      <NavLink to="/">
        <HomeIcon size={15} /> Home
      </NavLink>
      <NavLink to="/dashboard">
        <LayoutDashboard size={15} /> Dashboard
      </NavLink>
      <NavLink to="/analytics">
        <BarChart3 size={15} /> Analytics
      </NavLink>
      <NavLink to="/settings">
        <SettingsIcon size={15} /> Settings
      </NavLink>
      <NavLink to="/profile">
        <UserCircle size={15} /> Profile
      </NavLink>
    </nav>
  );
}
