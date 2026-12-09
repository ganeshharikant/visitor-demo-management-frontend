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

  resendVisitorEmail(visitorId) {
    return request(`/visitors/${visitorId}/send-email`, {
      method: 'POST',
    });
  },

  listCustomers() {
    return request('/feedback/customers');
  },

  listPresenters() {
    return request('/feedback/presenters');
  },

  addPresenter(name) {
    return request('/feedback/presenters', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
  },

  listQuestions() {
    return request('/feedback/questions');
  },

  saveQuestions(questions) {
    return request('/feedback/questions', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(questions),
    });
  },

  createFeedback(payload) {
    return request('/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  },

  async uploadFeedbackImage(feedbackId, file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE_URL}/feedback/${feedbackId}/images`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      throw new Error('Feedback saved, but image upload failed.');
    }
    return res.json();
  },

  listFeedback() {
    return request('/feedback');
  },

  getFeedback(feedbackId) {
    return request(`/feedback/${feedbackId}`);
  },
};
