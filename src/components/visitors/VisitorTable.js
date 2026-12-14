import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { resolveImageUrl } from '../../utils/imageUrl';
import { Dialog, Glyph } from '../common/Layout';

export default function VisitorTable({
  items,
  industries,
  loading,
  query,
  setQuery,
  industry,
  setIndustry,
  searchInputRef,
  onSelectVisitor,
  onEditVisitor,
  onDownloadVisitor,
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [cardPreview, setCardPreview] = useState(null);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const visibleItems = useMemo(() => items.slice((page - 1) * pageSize, page * pageSize), [items, page, pageSize]);

  useEffect(() => { setPage(1); }, [query, industry]);
  useEffect(() => { if (page > pageCount) setPage(pageCount); }, [page, pageCount]);
  return (
    <div className="table-card visitor-table-card">
      <div className="table-toolbar">
        <div>
          <h2>All Visitors</h2>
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
            {industries.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="table-scroll visitor-table-scroll">
        <table>
          <thead>
            <tr>
              <th>Customer Name</th>
              <th>Company Name</th>
              <th>Industry</th>
              <th>Demo Status</th>
              <th>Visiting Card</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleItems.map((v) => (
              <tr key={v.id}>
                <td>
                  <button
                    type="button"
                    className="customer-cell"
                    onClick={() => onSelectVisitor(v)}
                  >
                    <strong>{v.customer_name}</strong>
                  </button>
                </td>
                <td><strong>{v.company_name}</strong></td>
                <td>
                  <strong>{v.industry_type}</strong>
                  <small>
                    {v.industry_city}, {v.industry_state}
                  </small>
                </td>
                <td>
                  <div className={`demo-status-line ${v.demo_requested ? 'is-interested' : 'is-not-interested'}`}>
                    <strong>{v.demo_requested ? 'Interested' : 'Not Interested'}</strong>
                    {v.demo_requested && (
                      <span className={`demo-progress ${v.demo_status === 'pending' ? 'pending' : 'completed'}`}>
                        {v.demo_status === 'pending' ? 'Pending' : 'Completed'}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  {v.visiting_card ? (
                    <div className="visitor-card-actions">
                      <button
                        type="button"
                        className="link-button visitor-card-preview"
                        onClick={() => setCardPreview(v)}
                      >
                        <Glyph name="image" size={14} /> Preview
                      </button>
                    </div>
                  ) : (
                    <span className="muted-text">Not provided</span>
                  )}
                </td>
                <td>
                  <div className="visitor-row-actions">
                    <button
                      type="button"
                      className="row-action visitor-download-action"
                      onClick={() => onDownloadVisitor(v)}
                      aria-label={`Download visitor record for ${v.customer_name}`}
                      title="Download visitor record PDF"
                    >
                      <Glyph name="download" size={16} /> <span>Download</span>
                    </button>
                    <button
                      type="button"
                      className="row-action visitor-edit-action"
                      onClick={() => onEditVisitor(v)}
                      aria-label={`Edit ${v.customer_name}`}
                      title="Edit visitor"
                    >
                      <Glyph name="edit" size={16} /> <span>Edit</span>
                    </button>
                  </div>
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
            <Link href="/" className="button primary">
              Register your first visitor <Glyph name="arrow" />
            </Link>
          </div>
        )}

        {loading && <div className="loading-row">Loading visitors…</div>}
      </div>

      <div className="table-footer visitor-pagination">
        <div className="pagination-summary">
          Showing <strong>{items.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, items.length)}</strong> of <strong>{items.length}</strong> visitors
        </div>
        <div className="pagination-controls">
          <label className="page-size-control">
            Rows per page
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}>
              {[10, 25, 50].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
          <span className="page-indicator">Page {page} of {pageCount}</span>
          <button type="button" className="pagination-button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1}>Previous</button>
          <button type="button" className="pagination-button" onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount}>Next</button>
        </div>
      </div>

      {cardPreview && (
        <Dialog title="Visiting Card Preview" onClose={() => setCardPreview(null)}>
          <img
            className="detail-image"
            src={resolveImageUrl(cardPreview.visiting_card_url || cardPreview.visiting_card)}
            alt={`${cardPreview.customer_name}'s visiting card`}
          />
          <div className="modal-actions">
            <button type="button" className="button secondary" onClick={() => setCardPreview(null)}>
              Close
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}


