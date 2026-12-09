import { useCallback, useEffect, useState } from 'react';
import { NAV_ITEMS } from '../constants/vdms';
import FeedbackEntry from './FeedbackEntry';
import FeedbackRecords from './FeedbackRecords';
import { Notice, Shell } from './Layout';
import VisitorDirectory from './VisitorDirectory';
import VisitorRegistration from './VisitorRegistration';

export default function VDMS() {
  const [page, setPage] = useState('register');
  const [notice, setNotice] = useState(null);
  const [refresh, setRefresh] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefresh((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const p = new URLSearchParams(window.location.search).get('page') || 'register';
      if (NAV_ITEMS.some((item) => item.key === p)) {
        setPage(p);
      } else {
        setPage('register');
      }
    };

    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  useEffect(() => {
    const handleNavClick = (e) => {
      const link = e.target.closest('a[href^="/?page="]');
      if (!link) return;
      e.preventDefault();
      const target = new URL(link.href).searchParams.get('page') || 'register';
      window.history.pushState({}, '', `/?page=${target}`);
      setPage(target);
    };

    document.addEventListener('click', handleNavClick);
    return () => document.removeEventListener('click', handleNavClick);
  }, []);

  return (
    <Shell page={page}>
      <Notice notice={notice} onClose={() => setNotice(null)} />
      {page === 'register' && (
        <VisitorRegistration setNotice={setNotice} onCreated={triggerRefresh} />
      )}
      {page === 'visitors' && (
        <VisitorDirectory setNotice={setNotice} refresh={refresh} />
      )}
      {page === 'feedback' && (
        <FeedbackEntry setNotice={setNotice} onCreated={triggerRefresh} />
      )}
      {page === 'feedback-list' && (
        <FeedbackRecords setNotice={setNotice} refresh={refresh} />
      )}
    </Shell>
  );
}
