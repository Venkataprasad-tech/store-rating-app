import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">StoreRater</div>

      <ul className="navbar-links">
        {user?.role === 'admin' && (
          <>
            <li><NavLink to="/admin/dashboard">Dashboard</NavLink></li>
            <li><NavLink to="/admin/users">Users</NavLink></li>
            <li><NavLink to="/admin/stores">Stores</NavLink></li>
            <li><NavLink to="/admin/add-store">Add Store</NavLink></li>
            <li><NavLink to="/admin/add-user">Add User</NavLink></li>
          </>
        )}

        {user?.role === 'user' && (
          <>
            <li><NavLink to="/user/stores">Stores</NavLink></li>
            <li><NavLink to="/user/update-password">Change Password</NavLink></li>
          </>
        )}

        {user?.role === 'owner' && (
          <>
            <li><NavLink to="/owner/dashboard">Dashboard</NavLink></li>
            <li><NavLink to="/owner/update-password">Change Password</NavLink></li>
          </>
        )}
      </ul>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span className="navbar-user">
          Hello, <span>{user?.name?.split(' ')[0]}</span>
        </span>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;