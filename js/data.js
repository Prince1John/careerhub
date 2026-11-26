/* ============================================================
   CareerHub — Data Layer
   Centralized mock data + localStorage-backed service.
   Structured so a real backend can replace `Store.*` methods
   without touching page code.
   ============================================================ */

const DB_KEYS = {
  PROFILE: 'ch_profile',
  DOCS: 'ch_documents',
  APPLICATIONS: 'ch_applications',
  INTERVIEWS: 'ch_interviews',
  INTERVIEW_ANSWERS: 'ch_interview_answers',
  AI_CONVERSATIONS: 'ch_ai_conversations',
  AI_SUGGESTIONS: 'ch_ai_suggestions',
  PREFS: 'ch_preferences',
  SEEDED: 'ch_seeded_v1'
};

const DEFAULT_PROFILE = {
  firstName: 'Alex',
  lastName: 'Morgan',
  title: 'Frontend Developer',
  location: 'Nairobi, Kenya',
  email: 'alex.morgan@example.com',
  phone: '+254 712 345 678',
  linkedin: 'linkedin.com/in/alexmorgan-dev',
  website: 'alexmorgan.dev',
  summary: 'Frontend developer with 4 years of experience building responsive web applications. Comfortable working across the stack from component design to API integration.',
  experience: [
    {
      id: 'exp1',
      title: 'Frontend Developer',
      company: 'Nova Retail Systems',
      location: 'Nairobi, Kenya',
      start: '2022-03',
      end: '',
      current: true,
      bullets: [
        'Built and maintained the customer-facing storefront using React and TypeScript.',
        'Worked with the design team to implement a component library used across three products.',
        'Reduced page load time by optimizing image loading and code splitting.'
      ]
    },
    {
      id: 'exp2',
      title: 'Junior Web Developer',
      company: 'Brightpath Digital Agency',
      location: 'Nairobi, Kenya',
      start: '2020-06',
      end: '2022-02',
      current: false,
      bullets: [
        'Developed marketing websites for small business clients using HTML, CSS, and JavaScript.',
        'Fixed cross-browser layout issues reported by clients.',
        'Assisted senior developers with WordPress theme customization.'
      ]
    }
  ],
  education: [
    {
      id: 'edu1',
      school: 'University of Nairobi',
      degree: 'B.Sc. Computer Science',
      start: '2016',
      end: '2020',
      details: ''
    }
  ],
  skills: [
    { name: 'JavaScript', category: 'Technical' },
    { name: 'React', category: 'Technical' },
    { name: 'CSS / Sass', category: 'Technical' },
    { name: 'Git', category: 'Technical' },
    { name: 'REST APIs', category: 'Technical' },
    { name: 'Communication', category: 'Soft skill' },
    { name: 'Team collaboration', category: 'Soft skill' }
  ],
  projects: [
    {
      id: 'proj1',
      name: 'Community Events Board',
      description: 'A small web app for posting and browsing local community events, built with vanilla JS and a Firebase backend.',
      link: ''
    }
  ],
  certifications: [],
  languages: [
    { name: 'English', level: 'Fluent' },
    { name: 'Swahili', level: 'Native' }
  ],
  links: [
    { label: 'LinkedIn', url: 'linkedin.com/in/alexmorgan-dev' },
    { label: 'GitHub', url: 'github.com/alexmorgan' }
  ],
  references: []
};

const DEFAULT_DOCUMENTS = [
  {
    id: 'doc1', type: 'cv', name: 'CV — Software Developer', template: 'Classic',
    lastEdited: daysAgo(1), status: 'In progress', aiReview: 'not-run', targetRole: 'Software Developer'
  },
  {
    id: 'doc2', type: 'resume', name: 'Resume — Frontend Developer', template: 'Modern',
    lastEdited: daysAgo(3), status: 'Draft', aiReview: 'reviewed', targetRole: 'Frontend Developer'
  },
  {
    id: 'doc3', type: 'cover-letter', name: 'Cover Letter — Product Designer', template: 'Standard',
    lastEdited: daysAgo(6), status: 'Complete', aiReview: 'not-run', targetRole: 'Product Designer'
  }
];

const DEFAULT_APPLICATIONS = [
  { id: 'app1', company: 'Quanta Cloud', title: 'Frontend Developer', location: 'Remote', dateApplied: daysAgo(9), status: 'interview', nextStep: 'Technical interview — Sep 5', jobDescription: 'We are looking for a Frontend Developer with strong React and TypeScript skills to join our product team. Experience with design systems, REST APIs, and automated testing is a plus. You will collaborate closely with designers and backend engineers.', notes: '' },
  { id: 'app2', company: 'Harbor & Finch', title: 'UI Engineer', location: 'Nairobi, Kenya', dateApplied: daysAgo(15), status: 'applied', nextStep: 'Awaiting response', jobDescription: 'Seeking a UI Engineer to build accessible, pixel-perfect interfaces. Requires solid CSS fundamentals, JavaScript, and familiarity with component-driven development.', notes: '' },
  { id: 'app3', company: 'Meridian Labs', title: 'Junior Software Engineer', location: 'Nairobi, Kenya', dateApplied: daysAgo(22), status: 'rejected', nextStep: '—', jobDescription: 'Junior Software Engineer role focused on backend services using Node.js and PostgreSQL.', notes: 'Feedback: looking for more backend depth.' },
  { id: 'app4', company: 'Solace Health', title: 'Product Designer', location: 'Remote', dateApplied: daysAgo(30), status: 'offer', nextStep: 'Review offer by Sep 10', jobDescription: 'Product Designer to lead end-to-end design for our patient scheduling tools.', notes: '' },
  { id: 'app5', company: 'Bramble & Co', title: 'Frontend Engineer', location: 'Mombasa, Kenya', dateApplied: daysAgo(2), status: 'saved', nextStep: 'Prepare application', jobDescription: 'Frontend Engineer to help rebuild our customer portal in React.', notes: '' }
];

const DEFAULT_INTERVIEWS = [
  { id: 'iv1', applicationId: 'app1', company: 'Quanta Cloud', role: 'Frontend Developer', date: daysFromNow(4), time: '2:00 PM', type: 'Technical (video call)' }
];

const DEFAULT_PREFS = {
  aiSuggestionsEnabled: true,
  showAiButton: true,
  saveAiConversations: true,
  aiUseProfileContext: true,
  showAiSafetyReminders: true,
  emailNotifications: true,
  productUpdates: false
};

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}
function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString();
}
function formatDate(iso, opts) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', opts || { month: 'short', day: 'numeric', year: 'numeric' });
}
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks === 1) return '1 week ago';
  return `${weeks} weeks ago`;
}

const Store = {
  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      console.error('Store read error', key, e);
      return fallback;
    }
  },
  _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Store write error', key, e);
      return false;
    }
  },

  seedIfNeeded() {
    if (localStorage.getItem(DB_KEYS.SEEDED)) return;
    this._write(DB_KEYS.PROFILE, DEFAULT_PROFILE);
    this._write(DB_KEYS.DOCS, DEFAULT_DOCUMENTS);
    this._write(DB_KEYS.APPLICATIONS, DEFAULT_APPLICATIONS);
    this._write(DB_KEYS.INTERVIEWS, DEFAULT_INTERVIEWS);
    this._write(DB_KEYS.INTERVIEW_ANSWERS, {});
    this._write(DB_KEYS.AI_CONVERSATIONS, []);
    this._write(DB_KEYS.AI_SUGGESTIONS, []);
    this._write(DB_KEYS.PREFS, DEFAULT_PREFS);
    localStorage.setItem(DB_KEYS.SEEDED, '1');
  },

  resetAll() {
    Object.values(DB_KEYS).forEach(k => localStorage.removeItem(k));
    this.seedIfNeeded();
  },

  getProfile() { return this._read(DB_KEYS.PROFILE, DEFAULT_PROFILE); },
  saveProfile(p) { return this._write(DB_KEYS.PROFILE, p); },

  getDocuments() { return this._read(DB_KEYS.DOCS, []); },
  saveDocuments(docs) { return this._write(DB_KEYS.DOCS, docs); },
  getDocument(id) { return this.getDocuments().find(d => d.id === id); },
  upsertDocument(doc) {
    const docs = this.getDocuments();
    const i = docs.findIndex(d => d.id === doc.id);
    if (i >= 0) docs[i] = doc; else docs.unshift(doc);
    this.saveDocuments(docs);
  },
  deleteDocument(id) {
    this.saveDocuments(this.getDocuments().filter(d => d.id !== id));
  },

  getApplications() { return this._read(DB_KEYS.APPLICATIONS, []); },
  saveApplications(apps) { return this._write(DB_KEYS.APPLICATIONS, apps); },
  upsertApplication(app) {
    const apps = this.getApplications();
    const i = apps.findIndex(a => a.id === app.id);
    if (i >= 0) apps[i] = app; else apps.unshift(app);
    this.saveApplications(apps);
  },
  deleteApplication(id) {
    this.saveApplications(this.getApplications().filter(a => a.id !== id));
  },

  getInterviews() { return this._read(DB_KEYS.INTERVIEWS, []); },
  saveInterviews(list) { return this._write(DB_KEYS.INTERVIEWS, list); },

  getInterviewAnswers() { return this._read(DB_KEYS.INTERVIEW_ANSWERS, {}); },
  saveInterviewAnswer(questionId, data) {
    const all = this.getInterviewAnswers();
    all[questionId] = data;
    this._write(DB_KEYS.INTERVIEW_ANSWERS, all);
  },

  getConversations() { return this._read(DB_KEYS.AI_CONVERSATIONS, []); },
  saveConversations(list) {
    const prefs = this.getPrefs();
    if (!prefs.saveAiConversations) return;
    this._write(DB_KEYS.AI_CONVERSATIONS, list);
  },

  getPrefs() { return this._read(DB_KEYS.PREFS, DEFAULT_PREFS); },
  savePrefs(p) { return this._write(DB_KEYS.PREFS, p); },

  profileCompletion() {
    const p = this.getProfile();
    const checks = [
      !!(p.firstName && p.lastName),
      !!(p.summary && p.summary.length > 20),
      p.experience && p.experience.length > 0,
      p.education && p.education.length > 0,
      p.skills && p.skills.length >= 3,
      !!p.linkedin,
      p.projects && p.projects.length > 0
    ];
    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
  }
};
