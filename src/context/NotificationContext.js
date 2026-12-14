import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const NotificationContext = createContext({
  notice: null,
  setNotice: () => {},
  clearNotice: () => {},
});

export function NotificationProvider({ children }) {
  const [notice, setNotice] = useState(null);

  const clearNotice = useCallback(() => setNotice(null), []);

  useEffect(() => {
    if (!notice || notice.type === 'error') return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <NotificationContext.Provider value={{ notice, setNotice, clearNotice }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotice() {
  return useContext(NotificationContext);
}
