import { API_BASE_URL } from '../constants/vdms';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.msg || 'Request failed');
  }
  return data;
}

export const vdmsApi = {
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
