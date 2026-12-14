import { useState } from 'react';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useNotice } from '../../context/NotificationContext';
import { exportFeedbackDetailPdf } from '../../utils/exportFeedbackPdf';
import { Dialog, Glyph } from '../common/Layout';

export default function FeedbackDetailModal({ detail, onClose }) {
  const { setNotice } = useNotice();
  const [exporting, setExporting] = useState(false);

  if (!detail) return null;

  async function handleDownload() {
    setExporting(true);
    try {
      await exportFeedbackDetailPdf(detail);
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'PDF export failed',
        message: err.message || 'Could not generate PDF.',
      });
    } finally {
      setExporting(false);
    }
  }

  return (
    <Dialog title={detail.customer_name} onClose={onClose}>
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
              src={resolveImageUrl(imgPath)}
              alt="Supporting demo image"
            />
          ))}
        </div>
      )}

      <div className="modal-actions">
        <button
          type="button"
          className="button primary"
          onClick={handleDownload}
          disabled={exporting}
        >
          <Glyph name="download" /> {exporting ? 'Exporting PDF…' : 'Download PDF'}
        </button>
      </div>
    </Dialog>
  );
}
