import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { clearSession } from "../utils/session";
import { defaultUser } from "../utils/user";
import { MobileNavigation } from "./MobileNavigation";
import { ProfileMenu } from "./ProfileMenu";
import { TaskSearch } from "./TaskSearch";

export function Navbar({ theme, setTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const profile = useSelector((state) => state.profile);
  const user = profile || defaultUser;

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/dashboard?search=${encodeURIComponent(query)}`);
    setMenuOpen(false);
  };

  const logout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <>
      <header className="navbar">
        <button
          className="mobile-menu-button icon-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Open navigation"
        >
          <Menu size={20} />
        </button>
        <TaskSearch
          query={query}
          setQuery={setQuery}
          onSubmit={submitSearch}
          label="Search tasks globally"
        />
        <ProfileMenu
          user={user}
          theme={theme}
          setTheme={setTheme}
          onLogout={logout}
        />
      </header>
      {menuOpen && (
        <MobileNavigation
          query={query}
          setQuery={setQuery}
          onSearch={submitSearch}
          onClose={() => setMenuOpen(false)}
          onLogout={logout}
        />
      )}
    </>
  );
}
