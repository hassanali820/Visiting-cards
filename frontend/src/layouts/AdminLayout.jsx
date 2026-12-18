import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  function itemClass(active) {
    return active ? 'side-link active' : 'side-link';
  }

  useEffect(() => {
    document.title = 'Averox Digital Cards';
  }, []);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="admin-shell">
      {open && <button className="backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <div className="brand-plate">
          <Logo className="sidebar-logo" tone="light" />
        </div>
        <p className="side-kicker">Digital cards</p>
        <nav className="side-nav" onClick={() => setOpen(false)}>
          <NavLink to="/dashboard" className={() => itemClass(pathname === '/dashboard')}>Dashboard</NavLink>
          <NavLink
            to="/employees"
            className={() => itemClass(pathname.startsWith('/employees') && pathname !== '/employees/new')}
          >
            Employees
          </NavLink>
          <NavLink to="/employees/new" className={() => itemClass(pathname === '/employees/new')}>
            Add Employee
          </NavLink>
        </nav>
        <div className="sidebar-foot">
          <p className="admin-name">{admin?.name}</p>
          <p className="admin-email">{admin?.email}</p>
          <button type="button" className="btn btn-secondary btn-block" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>
      <div className="admin-content">
        <header className="mobile-bar">
          <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>
            Menu
          </button>
          <Logo className="mobile-logo" />
        </header>
        <main className="admin-main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
