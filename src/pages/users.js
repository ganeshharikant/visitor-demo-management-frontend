import { useCallback, useEffect, useState } from 'react';
import { PageTitle } from '../components/common/Layout';
import { useAuth } from '../context/AuthContext';
import { useNotice } from '../context/NotificationContext';
import { vdmsApi } from '../services/api';

export default function PresentersPage() {
  const { user } = useAuth();
  const { setNotice } = useNotice();
  const [presenters, setPresenters] = useState([]);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => vdmsApi.listPresenters().then(setPresenters).catch((error) => {
    setNotice({ type: 'error', title: 'Could not load presenters', message: error.message });
  }), [setNotice]);

  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user, load]);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const created = await vdmsApi.createPresenter({ name: name.trim(), password });
      setPresenters((current) => [...current, created].sort((a, b) => a.name.localeCompare(b.name)));
      setName('');
      setPassword('');
      setNotice({ type: 'success', title: 'Presenter account created', message: `${created.name} can now sign in.` });
    } catch (error) {
      setNotice({ type: 'error', title: 'Could not create presenter', message: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-wrap presenter-page">
      <PageTitle title="Presenter Accounts" />
      <div className="presenter-layout">
        <form className="form-card presenter-form" onSubmit={submit}>
          <h2>Register Presenter</h2>
          <label className="field">
            <span>Name</span>
            <div className="input-wrap"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={160} autoComplete="off" required /></div>
          </label>
          <label className="field">
            <span>Password</span>
            <div className="input-wrap"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={5} maxLength={72} autoComplete="new-password" required /></div>
            <small>Use at least 5 characters.</small>
          </label>
          <button className="button primary" type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create Presenter'}</button>
        </form>

        <section className="form-card presenter-list">
          <h2>Presenters</h2>
          {presenters.length ? presenters.map((presenter) => (
            <div className="presenter-row" key={presenter.id}>
              <strong>{presenter.name}</strong>
              <span className={`presenter-state ${presenter.active ? 'active' : ''}`}>{presenter.active ? 'Active' : 'Disabled'}</span>
            </div>
          )) : <p>No presenter accounts yet.</p>}
        </section>
      </div>
    </div>
  );
}
