export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/+$/, '');

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/v1\/?$/, '');

export const DEFAULT_INDUSTRIES = [
  'Commercial and Offset',
  'Web Offset Printing',
  'Carton Manufacturing',
  'Flexographic Printing',
  'Rotogravure Printing',
  'Flexible Packaging',
  'Flex Banner and Signage',
  'Label and Digital Printing',
  'Paper and Board Converting',
  'Packaging and Finishing Units',
  'Specialty / High Security Printing',
];

export const DEFAULT_PRESENTERS = [
  'Pradyumna',
  'Prajwal',
  'Sharath',
  'Varshini',
  'Sairenu',
];

export const DEFAULT_QUESTIONS = [
  {
    id: 1,
    prompt: 'Which printing or packaging segment does the company operate in? (For example: offset, flexo, digital, corrugation, labels, or flexible packaging.)',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 2,
    prompt: 'What products or services does the company provide?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 3,
    prompt: 'What are their main production processes and machines?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 4,
    prompt: 'How do they currently manage jobs, production, inventory, and accounts? Which software or manual records do they use?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 5,
    prompt: 'What operational challenges did they describe?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 6,
    prompt: 'Which PTHREE modules or features were most relevant to them?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 7,
    prompt: 'Did they ask for any specific feature, integration, report, or workflow change? Record their request in their own words where possible.',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 8,
    prompt: 'Who attended the demo, and who will make the purchase decision?',
    input_type: 'textarea',
    options: '',
    required: true,
  },
  {
    id: 9,
    prompt: 'How interested did they appear after the demo?',
    input_type: 'choice_with_followup',
    options: 'High, Medium, Low',
    follow_up_prompt: 'What did they say that supports this assessment?',
    follow_up_required: true,
    required: true,
  },
  {
    id: 10,
    prompt: 'What is the agreed next step, who owns it, and by when? (For example: detailed demo, requirement discussion, proposal, or follow-up call.)',
    input_type: 'textarea',
    options: '',
    required: true,
  },
];

export const STORAGE_KEYS = {
  presenters: 'vdms_presenters',
  questions: 'vdms_questions_v3',
};

export const NAV_ITEMS = [
  { href: '/', label: 'Visitor Registration', icon: 'plus' },
  { href: '/visitors', label: 'Visitor List', icon: 'users' },
  { href: '/feedback', label: 'Demo Feedback', icon: 'clipboard' },
  { href: '/feedback-records', label: 'Feedback Records', icon: 'grid' },
];
