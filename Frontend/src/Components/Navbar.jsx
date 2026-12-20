import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { clearSession, getSessionUser, roleHomePath } from "../Services/AuthApi.js";

function Navbar() {
  const navigate = useNavigate();
  const user = getSessionUser();

  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "light"
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const handleSignOut = () => {
    clearSession();
    navigate("/");
  };

  return (
    <nav className="navbar navbar-expand-xl navbar-dark bg-dark">
      <div className="container-fluid px-3 px-lg-4">
        <Link className="navbar-brand" to="/">
          University Technology Festival
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto align-items-xl-center gap-xl-1">
            <li className="nav-item">
              <Link className="nav-link" to="/">
                Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/events">
                Events
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/program">
                Program
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/results">
                Results
              </Link>
            </li>
            {user ? (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to={roleHomePath(user.role)}>
                    Dashboard
                  </Link>
                </li>
                {user.role === "participant" && (
                  <>
                    <li className="nav-item">
                      <Link className="nav-link" to="/my-entries">My Entries</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/my-teams">My Teams</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/invitations">Invitations</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/notices">Notices</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/my-payments">My Payments</Link>
                    </li>
                    <li className="nav-item">
                      <Link className="nav-link" to="/my-profile">My Profile</Link>
                    </li>
                  </>
                )}
                {user.role === "judge" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/judge-dashboard">
                      Judging
                    </Link>
                  </li>
                )}
                {user.role === "admin" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/users">
                      Users
                    </Link>
                  </li>
                )}
                {user.role === "admin" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/venues">
                      Venues
                    </Link>
                  </li>
                )}
                {user.role === "admin" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/admin-payments">
                      Payments
                    </Link>
                  </li>
                )}
                {user.role === "admin" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/admin-reports">
                      Reports
                    </Link>
                  </li>
                )}
                {user.role === "organizer" && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/manage-events">
                      Manage Events
                    </Link>
                  </li>
                )}
                <li className="nav-item">
                  <span className="nav-link disabled">{user.name}</span>
                </li>
                <li className="nav-item">
                  <button className="btn btn-light btn-sm text-nowrap fw-bold" onClick={handleSignOut}>
                    Sign Out
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/register">
                    Register
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/sign-in">
                    Sign In
                  </Link>
                </li>
              </>
            )}
            <li className="nav-item ms-xl-2">
              <button
                type="button"
                className="btn btn-outline-light btn-sm theme-toggle"
                aria-label={theme === "dark" ? "Light Mode" : "Dark Mode"}
                title={theme === "dark" ? "Light Mode" : "Dark Mode"}
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                <i className={theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars-fill"}></i>
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
