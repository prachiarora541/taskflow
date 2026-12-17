import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronDown,
  LogOut,
  Moon,
  Settings as SettingsIcon,
  Sun,
  UserCircle,
} from "lucide-react";

export function ProfileMenu({ user, theme, setTheme, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);

    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
    setIsOpen(false);
  };

  return (
    <div className="profile-area" ref={profileRef}>
      <button
        className="profile-trigger"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span className="avatar">{user.name[0]}</span>
        <span className="profile-name">{user.name}</span>
        <ChevronDown size={14} />
      </button>
      {isOpen && (
        <div className="profile-dropdown">
          <div className="dropdown-user">
            <span className="avatar">{user.name[0]}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </div>
          </div>
          <Link to="/profile" onClick={() => setIsOpen(false)}>
            <UserCircle size={16} /> My profile
          </Link>
          <Link to="/settings" onClick={() => setIsOpen(false)}>
            <SettingsIcon size={16} /> Settings
          </Link>
          <button onClick={toggleTheme}>
            {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}{" "}
            {theme === "light" ? "Dark mode" : "Light mode"}
          </button>
          <button onClick={onLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      )}
    </div>
  );
}
