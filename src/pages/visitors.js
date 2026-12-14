import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Glyph, PageTitle, StatCard } from '../components/common/Layout';
import VisitorDetailModal from '../components/visitors/VisitorDetailModal';
import VisitorEditModal from '../components/visitors/VisitorEditModal';
import VisitorTable from '../components/visitors/VisitorTable';
import { DEFAULT_INDUSTRIES } from '../constants/vdms';
import { useNotice } from '../context/NotificationContext';
import { vdmsApi } from '../services/api';
import { exportVisitorPdf, exportVisitorsPdf } from '../utils/exportVisitorsPdf';

export default function VisitorsPage() {
  const { setNotice } = useNotice();
  const [items, setItems] = useState([]);
  const [industries, setIndustries] = useState(DEFAULT_INDUSTRIES);
  const [query, setQuery] = useState('');
  const [industry, setIndustry] = useState('');
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [detail, setDetail] = useState(null);
  const [editing, setEditing] = useState(null);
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
    vdmsApi
      .listIndustries()
      .then((list) => {
        if (Array.isArray(list) && list.length > 0) setIndustries(list);
      })
      .catch(() => {});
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
  }, [query, industry, setNotice]);

  async function handleRetryEmail(visitorId) {
    try {
      const res = await vdmsApi.resendVisitorEmail(visitorId);
      setNotice({
        type: res.status === 'sent' ? 'success' : 'warning',
        title: res.status === 'sent' ? 'Email sent' : 'Email not sent',
        message: res.error || 'Follow-up brochure email sent.',
      });
      setItems((prev) =>
        prev.map((item) =>
          item.id === visitorId ? { ...item, email_status: res.status } : item
        )
      );
      setDetail((prev) =>
        prev && prev.id === visitorId ? { ...prev, email_status: res.status } : prev
      );
    } catch (err) {
      setNotice({
        type: 'error',
        title: 'Email retry failed',
        message: err.message,
      });
    }
  }

  async function handleDownloadPdf() {
    if (items.length === 0) {
      setNotice({
        type: 'warning',
        title: 'No visitors to export',
        message: 'Register a visitor or clear your filters before exporting.',
      });
      return;
    }
    setExporting(true);
    try {
      await exportVisitorsPdf(items, { query, industry });
      setNotice({
        type: 'success',
        title: 'PDF downloaded',
        message: `Exported ${items.length} visitor ${items.length === 1 ? 'record' : 'records'} with visiting card images.`,
      });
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

  async function handleDownloadVisitor(visitor) {
    try {
      await exportVisitorPdf(visitor);
      setNotice({
        type: 'success',
        title: 'Visitor record downloaded',
        message: `Downloaded the visitor record for ${visitor.customer_name}.`,
      });
    } catch (err) {
      setNotice({ type: 'error', title: 'Download failed', message: err.message || 'Could not create the visitor PDF.' });
    }
  }

  async function handleSaveVisitor(visitorId, formData) {
    try {
      const updated = await vdmsApi.updateVisitor(visitorId, formData);
      setItems((current) => current.map((visitor) => visitor.id === visitorId ? updated : visitor));
      setDetail((current) => current?.id === visitorId ? updated : current);
      setEditing(null);
      setNotice({ type: 'success', title: 'Visitor updated', message: 'Visitor details have been saved.' });
    } catch (err) {
      setNotice({ type: 'error', title: 'Could not update visitor', message: err.message });
    }
  }

  const demoRequestedCount = items.filter((v) => v.demo_requested).length;

  return (
    <div className="page-wrap list-page visitor-directory-page">
      <PageTitle
        title="Visitor List"
        subheading="Print & Pack Tech Expo 2026 | December 19–21"
        action={
          <div className="page-title-actions">
            <button
              type="button"
              className="button secondary"
              onClick={handleDownloadPdf}
              disabled={loading || exporting}
            >
              <Glyph name="download" /> {exporting ? 'Exporting PDF…' : 'Download PDF'}
            </button>
            <Link className="button primary" href="/">
              <Glyph name="plus" /> Register Visitor
            </Link>
          </div>
        }
      />

      <div className="stats-row">
        <StatCard
          label="Total Visitors"
          value={items.length}
          icon="users"
          color="blue"
        />
        <StatCard
          label="Demo Interest"
          value={demoRequestedCount}
          icon="spark"
          color="violet"
        />
      </div>

      <VisitorTable
        items={items}
        industries={industries}
        loading={loading}
        query={query}
        setQuery={setQuery}
        industry={industry}
        setIndustry={setIndustry}
        searchInputRef={searchInputRef}
        onSelectVisitor={setDetail}
        onEditVisitor={setEditing}
        onDownloadVisitor={handleDownloadVisitor}
      />

      <VisitorDetailModal
        visitor={detail}
        onClose={() => setDetail(null)}
        onRetryEmail={handleRetryEmail}
      />

      <VisitorEditModal
        key={editing?.id || 'visitor-edit'}
        visitor={editing}
        industries={industries}
        onClose={() => setEditing(null)}
        onSave={handleSaveVisitor}
      />

    </div>
  );
}
