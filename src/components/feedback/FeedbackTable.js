import { Glyph } from '../common/Layout';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function FeedbackTable({
  rows,
  presenters,
  query,
  setQuery,
  filter,
  setFilter,
  onSelectFeedback,
}) {
  return (
    <div className="table-card feedback-table-card">
      <div className="table-toolbar">
        <div>
          <h2>All Feedback</h2>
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
            {presenters.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-scroll feedback-table-scroll">
        <table>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Company Name</th>
              <th>Contact</th>
              <th>Demo Outcome</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id}>
                <td>
                  <button
                    type="button"
                    className="customer-cell"
                    onClick={() => onSelectFeedback(f.id)}
                  >
                    <span className="person-avatar violet-avatar">
                      {getInitials(f.customer_name)}
                    </span>
                    <strong>{f.customer_name}</strong>
                  </button>
                </td>
                <td><strong>{f.company_name}</strong></td>
                <td>
                  <strong>{f.email}</strong>
                  <small>{f.phone}</small>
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
                    className="row-action feedback-view-action"
                    onClick={() => onSelectFeedback(f.id)}
                    aria-label={`View feedback for ${f.customer_name}`}
                    title="View feedback"
                  >
                    <Glyph name="eye" size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {rows.length === 0 && (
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
        Showing <strong>{rows.length}</strong> responses
      </div>
    </div>
  );
}
