import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { NAV_ITEMS } from '../../constants/vdms';
import { useNotice } from '../../context/NotificationContext';
import { useAuth } from '../../context/AuthContext';

const ICON_PATHS = {
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  grid: ['M4 4h6v6H4z', 'M14 4h6v6h-6z', 'M4 14h6v6H4z', 'M14 14h6v6h-6z'],
  users: [
    'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2',
    'M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
    'M20 21v-2a4 4 0 0 0-3-3.87',
    'M16 3.13a4 4 0 0 1 0 7.75',
  ],
  plus: ['M12 5v14', 'M5 12h14'],
  arrow: ['M5 12h14', 'M12 5l7 7-7 7'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16', 'M21 21l-4.35-4.35'],
  eye: ['M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'],
  edit: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z'],
  image: [
    'M4 4h16v16H4z',
    'M8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
    'M20 15l-5-5L5 20',
  ],
  check: ['m5 12 4 4L19 6'],
  mail: ['M4 5h16v14H4z', 'M4 7l8 6 8-6'],
  clipboard: ['M9 4h6l1 2h4v15H4V6h4z', 'M9 12h6', 'M9 16h6'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  spark: [
    'm12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    'M19 14l1.1 2.9L23 18l-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1z',
  ],
  profile: [
    'M20 21a8 8 0 0 0-16 0',
    'M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10',
  ],
  logout: ['M10 17l5-5-5-5', 'M15 12H3', 'M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6'],
  lock: ['M5 11h14v10H5z', 'M8 11V7a4 4 0 1 1 8 0v4'],
};

export function Glyph({ name, size = 18 }) {
  const segments = ICON_PATHS[name] || ICON_PATHS.grid;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {segments.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}

export function Field({ label, required, children }) {
  return (
    <div className="field">
      <label>
        {label}
        {required && <em>*</em>}
      </label>
      <div className="input-wrap">{children}</div>
    </div>
  );
}

export function PageTitle({ eyebrow, title, subheading, description, action }) {
  return (
    <div className="page-title">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {subheading && <div className="page-title-subheading">{subheading}</div>}
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, detail, icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-copy">
        <span>{label}</span>
        <strong>{value}</strong>
        {detail && <small>{detail}</small>}
      </div>
      <div className={`stat-icon ${color}`}>
        <Glyph name={icon} />
      </div>
    </div>
  );
}

export function Notice() {
  const { notice, clearNotice } = useNotice();
  if (!notice) return null;

  return (
    <div className={`notice ${notice.type}`} role="status">
      <span className="notice-badge">{notice.type === 'error' ? '!' : '✓'}</span>
      <div className="notice-body">
        <strong>{notice.title}</strong>
        <p>{notice.message}</p>
      </div>
      <button
        type="button"
        className="notice-close"
        onClick={clearNotice}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}

export function Dialog({ title, onClose, wide = false, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`modal ${wide ? 'modal-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <div>
            <span className="eyebrow">Record Details</span>
            <h2>{title}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close modal">
            <Glyph name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Shell({ children }) {
  const router = useRouter();
  const { user, ready, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!user && router.pathname !== '/login') {
      router.replace(`/login?next=${encodeURIComponent(router.asPath)}`);
    } else if (user && router.pathname === '/login') {
      router.replace('/');
    } else if (user?.role !== 'admin' && router.pathname === '/users') {
      router.replace('/visitors');
    }
  }, [ready, user, router]);

  useEffect(() => {
    setDrawerOpen(false);
    setProfileOpen(false);
  }, [router.pathname]);

  if (router.pathname === '/login') {
    return <><Head><title>Sign in · Pthree</title><meta name="viewport" content="width=device-width, initial-scale=1" /></Head>{children}</>;
  }

  if (!ready || !user || (router.pathname === '/users' && user.role !== 'admin')) {
    return <div className="auth-loading" role="status">Checking your session…</div>;
  }

  const navigation = user.role === 'admin'
    ? [...NAV_ITEMS, { href: '/users', label: 'Presenters', icon: 'users' }]
    : NAV_ITEMS;

  return (
    <>
      <Head>
        <title>Pthree · Visitor &amp; Demo Management</title>
        <link rel="icon" href="/logo.jpeg" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#0f172a" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta
          name="description"
          content="Visitor registration, directory, and product demonstration feedback management."
        />
      </Head>

      <div className="app-shell">
        {drawerOpen && (
          <div
            className="sidebar-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
        )}

        <aside className={`sidebar ${drawerOpen ? 'open' : ''}`}>
          <div className="sidebar-head-row">
            <div className="brand">
              <div className="brand-mark">
                <img src="/logo.jpeg" alt="Pthree Logo" />
              </div>
              <div>
                <strong>Pthree</strong>
              </div>
            </div>
            <button
              type="button"
              className="icon-button mobile-close-btn"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation menu"
            >
              <Glyph name="close" size={16} />
            </button>
          </div>

          <div className="nav-label">Navigation</div>
          <nav>
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                title={item.label}
                className={router.pathname === item.href ? 'active' : ''}
              >
                <Glyph name={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          <div className="sidebar-profile">
            {profileOpen && (
              <div className="sidebar-profile-menu" id="sidebar-profile-menu">
                <button
                  type="button"
                  className="profile-logout-button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                >
                  <Glyph name="logout" size={16} />
                  <span>Log out</span>
                </button>
              </div>
            )}
            <button
              type="button"
              className={`sidebar-profile-trigger ${profileOpen ? 'open' : ''}`}
              aria-expanded={profileOpen}
              aria-controls="sidebar-profile-menu"
              aria-label="Open profile menu"
              onClick={() => setProfileOpen((open) => !open)}
            >
              <span className="profile-avatar"><Glyph name="profile" size={19} /></span>
            </button>
          </div>
        </aside>

        <main className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="icon-button mobile-menu-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open navigation menu"
              >
                <Glyph name="menu" size={18} />
              </button>
            </div>
          </header>
          <Notice />
          {children}
        </main>
      </div>
    </>
  );
}

