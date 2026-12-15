import { useState } from 'react';
import { useRouter } from 'next/router';
import { useNotice } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { Notice } from '../components/common/Layout';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { setNotice } = useNotice();
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      await login(name.trim(), password);
      const next = typeof router.query.next === 'string' && router.query.next.startsWith('/') && !router.query.next.startsWith('//')
        ? router.query.next
        : '/';
      await router.replace(next);
    } catch (error) {
      setNotice({ type: 'error', title: 'Sign in failed', message: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <Notice />
      <form className="form-card auth-card" onSubmit={submit}>
        <img src="/logo.jpeg" alt="Pthree" className="auth-logo" />
        <span className="eyebrow">PTHREE · VISITOR &amp; DEMO MANAGEMENT</span>
        <h1>Sign in</h1>
        <p>Use the account created for you by your administrator.</p>
        <label className="field">
          <span>Name</span>
          <div className="input-wrap"><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" required autoFocus /></div>
        </label>
        <label className="field">
          <span>Password</span>
          <div className="input-wrap"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required /></div>
        </label>
        <button className="button primary auth-submit" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
