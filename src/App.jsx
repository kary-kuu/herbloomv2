
import Orders from './pages/Orders';
import Customers from './pages/Customers';
import Suppliers from './pages/Suppliers';
import Finance from './pages/Finance';
import Pricing from './pages/Pricing';
import Marketing from './pages/Marketing';
import GrowthInsights from './pages/GrowthInsights';
import Tasks from './pages/Tasks';
import Reports from './pages/Reports';

import {
  BrowserRouter,
  Navigate,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import { AppProvider, useApp } from './context/AppContext';

import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';

const navigation = [
  {
    title: 'OVERVIEW',
    items: [
      { label: 'Dashboard', path: '/', icon: 'bi-grid-1x2' },
    ],
  },
  {
    title: 'BUSINESS MANAGEMENT',
    items: [
      { label: 'Products', path: '/products', icon: 'bi-box-seam' },
      { label: 'Orders', path: '/orders', icon: 'bi-receipt' },
      { label: 'Customers', path: '/customers', icon: 'bi-people' },
      { label: 'Suppliers', path: '/suppliers', icon: 'bi-truck' },
    ],
  },
  {
    title: 'FINANCE & GROWTH',
    items: [
      { label: 'Finance', path: '/finance', icon: 'bi-wallet2' },
      { label: 'Pricing Calculator', path: '/pricing', icon: 'bi-calculator' },
      { label: 'Marketing Studio', path: '/marketing', icon: 'bi-megaphone' },
      { label: 'Growth Insights', path: '/growth', icon: 'bi-graph-up-arrow' },
      { label: 'Tasks & Reminders', path: '/tasks', icon: 'bi-check2-square' },
      { label: 'Reports', path: '/reports', icon: 'bi-file-earmark-bar-graph' },
    ],
  },
];

function AppLayout() {
  const { currentUser: user, logout, data } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const businessName =
    data?.businessProfile?.businessName ??
    data?.businessProfile?.name ??
    'My Business';

  const currentPage = navigation
    .flatMap((group) => group.items)
    .find((item) => item.path === location.pathname);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">

        <div className="sidebar-brand">
          <div className="sidebar-logo">H</div>
          <div className="sidebar-brand-text">
            <strong>HerBloom</strong>
            <span>BUSINESS STUDIO</span>
          </div>
        </div>

        <div className="business-switcher">
          <div className="business-avatar">
            <i className="bi bi-shop" />
          </div>

          <div className="business-info">
            <strong>{businessName}</strong>
            <span>Business Account</span>
          </div>

          <i className="bi bi-chevron-down business-chevron" />
        </div>

        <nav className="sidebar-navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.title}>
              <span className="nav-group-title">
                {group.title}
              </span>

              {group.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `sidebar-link ${isActive ? 'active' : ''}`
                  }
                >
                  <i className={`bi ${item.icon}`} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <i className="bi bi-box-arrow-left" />
            <span>Logout</span>
          </button>
        </div>

      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-breadcrumb">
            <span>HerBloom</span>
            <i className="bi bi-chevron-right" />
            <strong>{currentPage?.label ?? 'Dashboard'}</strong>
          </div>

          <div className="topbar-actions">
            <div className="user-profile">
              <div className="user-avatar">
                {(user?.name ?? 'U').charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{user?.name ?? 'Business Owner'}</strong>
                <span>Business Owner</span>
              </div>
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />

          <Route
            path="/inventory"
            element={<Navigate to="/products" replace />}
          />

          <Route path="/orders" element={<Orders />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/marketing" element={<Marketing />} />
          <Route path="/growth" element={<GrowthInsights />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/reports" element={<Reports />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <footer className="app-footer">
          © 2026 HerBloom · Grow with confidence.
        </footer>
      </main>
    </div>
  );
}

function ProtectedApp() {
  const { currentUser } = useApp();

  return currentUser
    ? <AppLayout />
    : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/*" element={<ProtectedApp />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
