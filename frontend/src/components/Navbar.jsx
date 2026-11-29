import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar__brand">
        Kno U Kno
      </Link>
      <ul className="navbar__links">
        <li>
          <NavLink to="/">Home</NavLink>
        </li>
        {!user && (
          <li>
            <NavLink to="/register">Register</NavLink>
          </li>
        )}
        {!user && (
          <li>
            <NavLink to="/login">Login</NavLink>
          </li>
        )}
        <li>
          <NavLink to="/price">Price</NavLink>
        </li>
        {user && (
          <li>
            <NavLink to="/questions/1">Questions</NavLink>
          </li>
        )}
        {user && (
          <li>
            <NavLink to="/grade">Grade</NavLink>
          </li>
        )}
        {user && (
          <li>
            <NavLink to="/rated">Rated</NavLink>
          </li>
        )}
        {user && (
          <li>
            <NavLink to="/average">Average</NavLink>
          </li>
        )}
        {user?.role === 'admin' && (
          <li>
            <NavLink to="/admin">Admin</NavLink>
          </li>
        )}
        {user && (
          <li>
            <button type="button" className="navbar__logout" onClick={handleLogout}>
              Logout
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}
