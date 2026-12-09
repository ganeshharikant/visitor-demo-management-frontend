import Head from 'next/head';
import { NAV_ITEMS } from '../constants/vdms';

const ICON_PATHS = {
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

export function PageTitle({ eyebrow, title, description, action }) {
  return (
    <div className="page-title">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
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
        <small>{detail}</small>
      </div>
      <div className={`stat-icon ${color}`}>
        <Glyph name={icon} />
      </div>
    </div>
  );
}

export function Notice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`notice ${notice.type}`} role="status">
      <span className="notice-badge">{notice.type === 'error' ? '!' : '✓'}</span>
      <div className="notice-body">
        <strong>{notice.title}</strong>
        <p>{notice.message}</p>
      </div>
      <button type="button" className="notice-close" onClick={onClose} aria-label="Dismiss notification">
        ×
      </button>
    </div>
  );
}

export function Dialog({ title, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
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

export function Shell({ page, children }) {
  const activeNav = NAV_ITEMS.find((item) => item.key === page);

  return (
    <>
      <Head>
        <title>P3 · Visitor &amp; Demo Management</title>
        <meta
          name="description"
          content="Visitor registration, directory, and product demonstration feedback management."
        />
      </Head>

      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">
              V<span>D</span>
            </div>
            <div>
              <strong>P3</strong>
              <small>VISITOR &amp; DEMO PORTAL</small>
            </div>
          </div>

          <div className="workspace-switch">
            <div className="workspace-icon">P3</div>
            <div>
              <strong>Pthree Workspace</strong>
              <small>MySQL Local</small>
            </div>
          </div>

          <div className="nav-label">Navigation</div>
          <nav>
            {NAV_ITEMS.map((item) => (
              <a
                key={item.key}
                href={`/?page=${item.key}`}
                className={page === item.key ? 'active' : ''}
              >
                <Glyph name={item.icon} />
                <span>{item.label}</span>
              </a>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <div className="setup-note">
              <div className="setup-top">
                <span className="setup-icon">
                  <Glyph name="spark" size={14} />
                </span>
                <span>Demo Readiness</span>
              </div>
              <strong>Manage presenters &amp; questions</strong>
              <p>Keep your presenter list and 10 feedback prompts updated before demos.</p>
              <a href="/?page=feedback">
                Open Demo Feedback <span>→</span>
              </a>
            </div>
          </div>
        </aside>

        <main className="main-area">
          <header className="topbar">
            <div className="crumb">
              <span>Workspace</span>
              <b>/</b>
              <strong>{activeNav?.label || 'Visitor Registration'}</strong>
            </div>
            <div className="top-actions">
              <span className="local-chip">
                <i /> Local MySQL Connected
              </span>
            </div>
          </header>
          {children}
        </main>
      </div>
    </>
  );
}

