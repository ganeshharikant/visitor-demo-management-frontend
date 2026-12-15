import { API_BASE_URL } from '../constants/vdms';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_DATA_KEY = 'userData';

function storedSession() {
  if (typeof window === 'undefined') return null;
  try {
    const user = JSON.parse(window.localStorage.getItem(USER_DATA_KEY) || 'null');
    return {
      accessToken: window.localStorage.getItem(ACCESS_TOKEN_KEY),
      refreshToken: window.localStorage.getItem(REFRESH_TOKEN_KEY),
      user,
    };
  } catch { return null; }
}

function storeSession(session) {
  if (typeof window === 'undefined') return;
  if (session) {
    window.localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
    window.localStorage.setItem(USER_DATA_KEY, JSON.stringify({ ...session.user, token: session.accessToken }));
  } else {
    window.localStorage.removeItem(ACCESS_TOKEN_KEY);
    window.localStorage.removeItem(REFRESH_TOKEN_KEY);
    window.localStorage.removeItem(USER_DATA_KEY);
  }
}

async function rawRequest(path, options = {}, token = '') {
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  return { res, data };
}

async function request(path, options = {}, retry = true) {
  const session = storedSession();
  const isAuthEndpoint = path.startsWith('/auth/');
  const { res, data } = await rawRequest(path, options, isAuthEndpoint ? '' : (session?.accessToken || ''));
  if (res.status === 401 && retry && session?.refreshToken && !path.startsWith('/auth/')) {
    try {
      const accessToken = await refreshToken(session.refreshToken);
      storeSession({ ...session, accessToken });
      return request(path, options, false);
    } catch {
      storeSession(null);
      window.dispatchEvent(new Event('vdms:auth-expired'));
    }
  }
  if (!res.ok) {
    throw new Error(data.error || data.msg || 'Request failed');
  }
  return data;
}

async function refreshToken(refresh) {
  const { res, data } = await rawRequest('/auth/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: refresh }),
  });
  if (!res.ok) throw new Error(data.error || data.msg || 'Session expired');
  return data.accessToken;
}

export const vdmsApi = {
  login(name, password) {
    return request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_name: name, password }),
    }, false).then((response) => {
      const result = response.result || response;
      return {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
        user: { id: result.id, name: result.name, role: result.role },
      };
    });
  },

  refreshToken,

  listPresenters() {
    return request('/users');
  },

  createPresenter(payload) {
    return request('/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  listIndustries() {
    return request('/visitors/industries');
  },

  listVisitors(query = '', industry = '') {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (industry) params.set('industry', industry);
    return request(`/visitors?${params.toString()}`);
  },

  createVisitor(formData) {
    return request('/visitors', {
      method: 'POST',
      body: formData,
    });
  },

  updateVisitor(visitorId, formData) {
    return request(`/visitors/${visitorId}`, {
      method: 'PUT',
      body: formData,
    });
  },

  resendVisitorEmail(visitorId) {
    return request(`/visitors/${visitorId}/send-email`, {
      method: 'POST',
    });
  },

  listFeedbackVisitors() {
    return request('/feedback/visitors');
  },

  createFeedback(payload, image) {
    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    formData.append('file', image);
    return request('/feedback', {
      method: 'POST',
      body: formData,
    });
  },

  listFeedback() {
    return request('/feedback');
  },

  getFeedback(feedbackId) {
    return request(`/feedback/${feedbackId}`);
  },
};
