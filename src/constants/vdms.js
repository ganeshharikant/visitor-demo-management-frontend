export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const INDUSTRIES = [
  'Manufacturing',
  'Packaging',
  'Printing',
  'FMCG',
  'Pharmaceuticals',
  'Automotive',
  'Other',
];

export const NAV_ITEMS = [
  { key: 'register', label: 'Visitor Registration', icon: 'plus' },
  { key: 'visitors', label: 'Visitor Directory', icon: 'users' },
  { key: 'feedback', label: 'Demo Feedback', icon: 'clipboard' },
  { key: 'feedback-list', label: 'Feedback Records', icon: 'grid' },
];
