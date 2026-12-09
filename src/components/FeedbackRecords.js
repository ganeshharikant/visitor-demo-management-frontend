import { useEffect, useState } from 'react';
import { BACKEND_ORIGIN } from '../constants/vdms';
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

export default function FeedbackRecords({ setNotice, refresh }) {
  const [rows, setRows] = useState([]);
  const [presenters, setPresenters] = useState([]);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    Promise.all([vdmsApi.listFeedback(), vdmsApi.listPresenters()])
      .then(([r, p]) => {
        setRows(r);
        setPresenters(p);
      })
      .catch((err) =>
        setNotice({
          type: 'error',
          title: 'Could not load feedback',
          message: err.message,
        })
      );
  }, [refresh, setNotice]);

  const filtered = rows.filter(
    (x) =>
      (!filter || x.presenter === filter) &&
      x.customer_name.toLowerCase().includes(query.toLowerCase())
  );

  async function openDetail(feedbackId) {
    try {
      const data = await vdmsApi.getFeedback(feedbackId);
      setDetail(data);
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Could not open feedback',
        message: err.message,
      });
    }
  }

  return (
    <div className="page-wrap list-page">
      <div className="breadcrumbs">
        Workspace <span>/</span> <strong>Feedback Records</strong>
      </div>

      <PageTitle
        eyebrow="Demo Follow-up"
        title="Feedback Records"
        description="Review what customers shared after each product demonstration."
        action={
          <a className="button primary" href="/?page=feedback">
            <Glyph name="plus" /> Record Feedback
          </a>
        }
      />

      <div className="stats-row">
        <StatCard
          label="Total Responses"
          value={rows.length}
          detail="Submitted by your team"
          icon="clipboard"
          color="blue"
        />
        <StatCard
          label="Presenters"
          value={presenters.length}
          detail="Team members on record"
          icon="users"
          color="violet"
        />
        <StatCard
          label="Latest Feedback"
          value={rows[0] ? new Date(rows[0].created_at).toLocaleDateString() : '—'}
          detail="Most recent submission"
          icon="spark"
          color="amber"
        />
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div>
            <h2>All Feedback</h2>
            <p>Customer responses from completed product demos.</p>
          </div>
          <div className="filters">
            <label className="search-box">
              <Glyph name="search" size={15} />
              <input
                placeholder="Search customer…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All presenters</option>
              {presenters.map((p) => (
                <option key={p.id} value={p.name}>
                  {p.name}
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
                <th>Demo Presenter</th>
                <th>Demo Outcome</th>
                <th>Submitted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((f) => (
                <tr key={f.id}>
                  <td>
                    <button
                      type="button"
                      className="customer-cell"
                      onClick={() => openDetail(f.id)}
                    >
                      <span className="person-avatar violet-avatar">
                        {getInitials(f.customer_name)}
                      </span>
                      <span>
                        <strong>{f.customer_name}</strong>
                        <small>{f.company_name}</small>
                      </span>
                    </button>
                  </td>
                  <td>
                    <strong>{f.email}</strong>
                    <small>{f.phone}</small>
                  </td>
                  <td>
                    <span className="presenter-chip">{f.presenter}</span>
                  </td>
                  <td>
                    <span
                      className={`status-pill ${
                        f.demo_status === 'given' ? 'interested' : 'quiet'
                      }`}
                    >
                      <i />
                      {f.demo_status === 'given' ? 'Demo given' : 'Not given'}
                    </span>
                  </td>
                  <td>
                    <strong>{new Date(f.created_at).toLocaleDateString()}</strong>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="row-action"
                      onClick={() => openDetail(f.id)}
                    >
                      View <span>→</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="empty-state">
              <span>
                <Glyph name="clipboard" />
              </span>
              <h3>No feedback records yet</h3>
              <p>Submitted demo feedback will appear here.</p>
            </div>
          )}
        </div>

        <div className="table-footer">
          Showing <strong>{filtered.length}</strong> responses
          <span>Ten questions per submission</span>
        </div>
      </div>

      {detail && (
        <Dialog title={detail.customer_name} onClose={() => setDetail(null)}>
          <div className="detail-grid">
            <div>
              <small>Company</small>
              <strong>{detail.company_name}</strong>
            </div>
            <div>
              <small>Demo Presenter</small>
              <strong>{detail.presenter}</strong>
            </div>
            <div>
              <small>Phone</small>
              <strong>{detail.phone}</strong>
            </div>
            <div>
              <small>Email</small>
              <strong>{detail.email}</strong>
            </div>
            <div>
              <small>Demo Outcome</small>
              <strong>{detail.demo_status === 'given' ? 'Demo given' : 'Demo not given'}</strong>
            </div>
            <div>
              <small>Submitted</small>
              <strong>{new Date(detail.created_at).toLocaleString()}</strong>
            </div>
          </div>

          <div className="answer-list">
            {detail.answers?.map((a) => (
              <div key={a.id}>
                <small>Question {String(a.id).padStart(2, '0')}</small>
                <strong>{a.prompt}</strong>
                <p>{a.answer || 'No response provided'}</p>
              </div>
            ))}
          </div>

          {detail.notes && (
            <div className="notes-box">
              <small>Presenter Notes</small>
              <p>{detail.notes}</p>
            </div>
          )}

          {detail.images?.length > 0 && (
            <div className="detail-images">
              {detail.images.map((imgPath) => (
                <img
                  key={imgPath}
                  className="detail-image"
                  src={`${BACKEND_ORIGIN}${imgPath}`}
                  alt="Supporting demo image"
                />
              ))}
            </div>
          )}
        </Dialog>
      )}
    </div>
  );
}
