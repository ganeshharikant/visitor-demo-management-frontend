import { Shell } from '../components/common/Layout';
import { NotificationProvider } from '../context/NotificationContext';
import { AuthProvider } from '../context/AuthContext';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <NotificationProvider>
      <AuthProvider>
        <Shell>
          <Component {...pageProps} />
        </Shell>
      </AuthProvider>
    </NotificationProvider>
  );
}
