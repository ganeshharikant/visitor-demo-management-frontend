import { resolveImageUrl } from '../../utils/imageUrl';
import { Dialog, Glyph } from '../common/Layout';

function formatDemoStatus(status) {
  return {
    pending: 'Pending',
    given: 'Given',
    not_given: 'Not Given',
  }[status] || '';
}

export default function VisitorDetailModal({ visitor, onClose, onRetryEmail }) {
  if (!visitor) return null;

  return (
    <Dialog title={visitor.customer_name} onClose={onClose}>
      <div className="detail-grid">
        {[
          ['Company', visitor.company_name],
          ['Email', visitor.email],
          ['Phone', visitor.phone],
          ['Industry', visitor.industry_type],
          ['Location', `${visitor.industry_city}, ${visitor.industry_state}`],
          ['Priority', visitor.priority || 'Medium'],
          ['Interest', visitor.interest || 'Medium'],
          ['Demo Requested', visitor.demo_requested ? 'Yes' : 'No'],
          ['Demo Status', formatDemoStatus(visitor.demo_status)],
          ['Email Status', visitor.email_status || 'pending'],
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      {visitor.visiting_card && (
        <img
          className="detail-image"
          src={resolveImageUrl(visitor.visiting_card_url || visitor.visiting_card)}
          alt="Visiting card"
        />
      )}

      <button
        type="button"
        className="button secondary"
        onClick={() => onRetryEmail(visitor.id)}
      >
        <Glyph name="mail" /> Retry Brochure Email
      </button>
    </Dialog>
  );
}
