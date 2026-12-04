import { NavLink } from "react-router-dom";
import { getUser, isAdmin, logout } from "../../utils/auth";

function Sidebar() {
  const user = getUser();
  const initial = user?.email?.charAt(0).toUpperCase() || "U";

  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <nav className="sidebar" aria-label="Main">
      <div className="sidebar-brand">
        <div className="brand-logo">JT</div>
        <div>
          <div className="brand-name">Job Tracker</div>
          <div className="brand-sub">Career pipeline</div>
        </div>
      </div>

      <NavLink to="/dashboard" className={linkClass}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="9" rx="1" /><rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" /><rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
        Dashboard
      </NavLink>

            <NavLink to="/applications" className={linkClass}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="5" height="11" rx="1" />
          <rect x="17" y="4" width="4" height="7" rx="1" />
        </svg>
        Applications
      </NavLink>

            <div className="nav-section">AI tools</div>
      <NavLink to="/ai/jd-analyzer" className={linkClass}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
        </svg>
        JD Analyzer
      </NavLink>

      {isAdmin() && (
        <>
          <div className="nav-section">Admin</div>
          <NavLink to="/admin/users" className={linkClass}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
            </svg>
            Users
          </NavLink>
        </>
      )}

      <div className="sidebar-user">
        <div className="user-avatar">{initial}</div>
        <div className="user-info">
          <div className="user-email">{user?.email}</div>
          <div className="user-role">{user?.role}</div>
        </div>
        <button className="logout-btn" onClick={logout} aria-label="Log out">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10" />
          </svg>
        </button>
      </div>
    </nav>
  );
}

export default Sidebar;