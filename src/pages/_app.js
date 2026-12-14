import { Shell } from '../components/common/Layout';
import { NotificationProvider } from '../context/NotificationContext';
import '../styles/globals.css';

export default function App({ Component, pageProps }) {
  return (
    <NotificationProvider>
      <Shell>
        <Component {...pageProps} />
      </Shell>
    </NotificationProvider>
  );
}
