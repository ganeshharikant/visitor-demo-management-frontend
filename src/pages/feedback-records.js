import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Glyph, PageTitle, StatCard } from '../components/common/Layout';
import FeedbackDetailModal from '../components/feedback/FeedbackDetailModal';
import FeedbackTable from '../components/feedback/FeedbackTable';
import { DEFAULT_PRESENTERS } from '../constants/vdms';
import { useNotice } from '../context/NotificationContext';
import { vdmsApi } from '../services/api';

export default function FeedbackRecordsPage() {
  const { setNotice } = useNotice();
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('');
  const [query, setQuery] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    vdmsApi
      .listFeedback()
      .then(setRows)
      .catch((err) =>
        setNotice({
          type: 'error',
          title: 'Could not load feedback',
          message: err.message,
        })
      );
  }, [setNotice]);

  const presenters = useMemo(() => {
    const all = new Set([...DEFAULT_PRESENTERS, ...rows.map((r) => r.presenter).filter(Boolean)]);
    return Array.from(all).sort();
  }, [rows]);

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
      <PageTitle
        title="Feedback Records"
        subheading="Print & Pack Tech Expo 2026 | December 19–21"
        action={
          <Link className="button primary" href="/feedback">
            <Glyph name="plus" /> Record Feedback
          </Link>
        }
      />

      <div className="stats-row">
        <StatCard
          label="Total Responses"
          value={rows.length}
          icon="clipboard"
          color="blue"
        />
      </div>

      <FeedbackTable
        rows={filtered}
        presenters={presenters}
        query={query}
        setQuery={setQuery}
        filter={filter}
        setFilter={setFilter}
        onSelectFeedback={openDetail}
      />

      <FeedbackDetailModal detail={detail} onClose={() => setDetail(null)} />
    </div>
  );
}
