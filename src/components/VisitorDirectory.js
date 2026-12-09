import { useEffect, useRef, useState } from 'react';
import { BACKEND_ORIGIN, INDUSTRIES } from '../constants/vdms';
import { vdmsApi } from '../services/api';
import { Dialog, Glyph, PageTitle, StatCard } from './Layout';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function VisitorDirectory({ setNotice, refresh }) {
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [preview, setPreview] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setLoading(true);
    vdmsApi
      .listVisitors(query, industry)
      .then(setItems)
      .catch((err) =>
        setNotice({
          type: 'error',
          title: 'Could not load visitors',
          message: err.message,
        })
      )
      .finally(() => setLoading(false));
  }, [query, industry, refresh, setNotice]);

  const demoRequestedCount = items.filter((v) => v.demo_requested).length;
  const emailFollowUpCount = items.filter((v) => v.email_status === 'failed').length;

  async function handleRetryEmail(visitorId) {
    try {
      const res = await vdmsApi.resendVisitorEmail(visitorId);
      setNotice({
        type: res.status === 'sent' ? 'success' : 'warning',
        title: res.status === 'sent' ? 'Email sent' : 'Email not sent',
        message: res.error || 'Follow-up brochure email sent.',
      });
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Email retry failed',
        message: err.message,
      });
    }
  }

  return (
    <div className="page-wrap list-page">
      <div className="breadcrumbs">
        Workspace <span>/</span> <strong>Visitor Directory</strong>
      </div>

      <PageTitle
        eyebrow="Customer Directory"
        title="Visitor Directory"
        description="Search registered visitors, filter by industry, and review demo & email status."
        action={
          <a className="button primary" href="/?page=register">
            <Glyph name="plus" /> Register Visitor
          </a>
        }
      />

      <div className="stats-row">
        <StatCard
          label="Total Visitors"
          value={items.length}
          detail="Registered in database"
          icon="users"
          color="blue"
        />
        <StatCard
          label="Demo Interest"
          value={demoRequestedCount}
          detail="Requested a demonstration"
          icon="spark"
          color="violet"
        />
        <StatCard
          label="Email Follow-up"
          value={emailFollowUpCount}
          detail="Needs SMTP config or retry"
          icon="mail"
          color="amber"
        />
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h2>All Visitors</h2>
            <p>Your registered contacts and their demonstration preferences.</p>
          </div>
          <div className="filters">
            <label className="search-box">
              <Glyph name="search" size={15} />
              <input
                ref={searchInputRef}
                placeholder="Search visitors…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </label>
            <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
              <option value="">All industries</option>
              {INDUSTRIES.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Contact</th>
                <th>Industry</th>
                <th>Demo Requested</th>
                <th>Visiting Card</th>
                <th>Email Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((v) => (
                <tr key={v.id}>
                  <td>
                    <button type="button" className="customer-cell" onClick={() => setDetail(v)}>
                      <span className="person-avatar">{getInitials(v.customer_name)}</span>
                      <span>
                        <strong>{v.customer_name}</strong>
                        <small>{v.company_name}</small>
                      </span>
                    </button>
                  </td>
                  <td>
                    <strong>{v.email}</strong>
                    <small>{v.phone}</small>
                  </td>
                  <td>
                    <strong>{v.industry_type}</strong>
                    <small>
                      {v.industry_city}, {v.industry_state}
                    </small>
                  </td>
                  <td>
                    <span className={`status-pill ${v.demo_requested ? 'interested' : 'quiet'}`}>
                      <i />
                      {v.demo_requested ? 'Interested' : 'No request'}
                    </span>
                  </td>
                  <td>
                    {v.visiting_card ? (
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => setPreview(`${BACKEND_ORIGIN}${v.visiting_card}`)}
                      >
                        <Glyph name="image" size={14} /> Preview
                      </button>
                    ) : (
                      <span className="muted-text">Not provided</span>
                    )}
                  </td>
                  <td>
                    <span className={`status-pill ${v.email_status === 'sent' ? 'sent' : 'attention'}`}>
                      <i />
                      {v.email_status === 'sent'
                        ? 'Sent'
                        : v.email_status === 'failed'
                        ? 'Follow-up'
                        : 'Pending'}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="row-action" onClick={() => setDetail(v)}>
                      View <span>→</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {!loading && items.length === 0 && (
            <div className="empty-state">
              <span>
                <Glyph name="users" />
              </span>
              <h3>No visitors found</h3>
              <p>Try adjusting your search or register a new visitor.</p>
              <a href="/?page=register" className="button primary">
                Register your first visitor <Glyph name="arrow" />
              </a>
            </div>
          )}

          {loading && <div className="loading-row">Loading visitors…</div>}
        </div>

        <div className="table-footer">
          Showing <strong>{items.length}</strong> {items.length === 1 ? 'visitor' : 'visitors'}
          <span>Stored in local MySQL</span>
        </div>
      </div>

      {detail && (
        <Dialog title={detail.customer_name} onClose={() => setDetail(null)}>
          <div className="detail-grid">
            {[
              ['Company', detail.company_name],
              ['Email', detail.email],
              ['Phone', detail.phone],
              ['Industry', detail.industry_type],
              ['Location', `${detail.industry_city}, ${detail.industry_state}`],
              ['Demo Requested', detail.demo_requested ? 'Yes' : 'No'],
              ['Demo Status', detail.demo_status],
              ['Email Status', detail.email_status || 'pending'],
            ].map(([label, value]) => (
              <div key={label}>
                <small>{label}</small>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          {detail.visiting_card && (
            <img
              className="detail-image"
              src={`${BACKEND_ORIGIN}${detail.visiting_card}`}
              alt="Visiting card"
            />
          )}
          <button
            type="button"
            className="button secondary"
            onClick={() => handleRetryEmail(detail.id)}
          >
            <Glyph name="mail" /> Retry Brochure Email
          </button>
        </Dialog>
      )}

      {preview && (
        <Dialog title="Visiting Card Preview" onClose={() => setPreview('')}>
          <img className="detail-image" src={preview} alt="Uploaded visiting card" />
        </Dialog>
      )}
    </div>
  );
}
