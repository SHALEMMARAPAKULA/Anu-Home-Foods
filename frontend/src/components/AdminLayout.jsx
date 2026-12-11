import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Package,
  ShoppingBag,
  Users,
  CreditCard,
  Truck,
  Star,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Store
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/admin/products', label: 'Products & Variants', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/delivery', label: 'Delivery Zones', icon: Truck },
  { to: '/admin/reviews', label: 'Reviews', icon: Star }
];

const AdminLayout = ({ title, subtitle, actions, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-brand-header">
          <ShieldCheck size={24} color="var(--mustard-gold)" />
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem', letterSpacing: '0.02em' }}>ANU ADMIN</div>
            <div style={{ fontSize: '0.72rem', color: '#cbb9a4' }}>Operations Console</div>
          </div>
        </div>

        <nav className="admin-nav-list">
          {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `admin-nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div style={{ fontSize: '0.78rem', color: '#cbb9a4', padding: '0 6px' }}>
            <div>Signed in as</div>
            <div style={{ fontWeight: 700, color: '#fff', wordBreak: 'break-all' }}>{user?.email}</div>
          </div>
          <Link to="/" className="admin-nav-link" style={{ fontSize: '0.86rem' }}>
            <Store size={16} /> View Storefront
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="admin-nav-link"
            style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', color: '#fca5a5', fontSize: '0.86rem' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <h1 className="admin-page-title">{title}</h1>
            {subtitle && <p style={{ margin: '4px 0 0 0', color: '#665a4e', fontSize: '0.92rem' }}>{subtitle}</p>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {actions}
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setSidebarOpen(v => !v)}
            >
              {sidebarOpen ? <X size={17} /> : <Menu size={17} />} Admin Menu
            </button>
          </div>
        </div>

        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
