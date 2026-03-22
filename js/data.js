/* ═══════════════════════════════════════
   DATA — taskforge/js/data.js
   Seed data: team members & default tasks
═══════════════════════════════════════ */

const MEMBERS = [
  { id: 'm1', name: 'James Wilson', initials: 'JW', color: '#60a5fa' },
  { id: 'm2', name: 'Sophia Chen',  initials: 'SC', color: '#a78bfa' },
  { id: 'm3', name: 'Alex Rivera',  initials: 'AR', color: '#fbbf24' },
  { id: 'm4', name: 'Mia Tanaka',   initials: 'MT', color: '#4ade80' },
  { id: 'm5', name: 'David Smith',  initials: 'DS', color: '#f87171' },
];

const TAGS = ['dev', 'design', 'qa', 'bug', 'feature'];

const PRIORITIES = ['high', 'medium', 'low'];

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const DEFAULT_TASKS = [
  {
    id: 't1',
    title: 'Migrate DB to PostgreSQL',
    desc: 'Plan and execute the migration from SQLite to PostgreSQL for better scalability.',
    assignee: 'm1',
    status: 'inprogress',
    priority: 'high',
    tag: 'dev',
    due: '2026-03-30',
    estimate: 12,
    createdAt: Date.now() - 345600000
  },
  {
    id: 't2',
    title: 'Landing Page v2 Design',
    desc: 'Update the hero section and pricing table with new color palette and glassmorphism cards.',
    assignee: 'm2',
    status: 'inprogress',
    priority: 'medium',
    tag: 'design',
    due: '2026-03-28',
    estimate: 8,
    createdAt: Date.now() - 172800000
  },
  {
    id: 't3',
    title: 'Fix auth session leak',
    desc: 'Users reported being logged out randomly after 5 minutes. Need to check JWT expiry logic.',
    assignee: 'm5',
    status: 'todo',
    priority: 'high',
    tag: 'bug',
    due: '2026-03-24',
    estimate: 4,
    createdAt: Date.now() - 86400000
  },
  {
    id: 't4',
    title: 'Dark mode transition',
    desc: 'Review CSS variables for dark mode and ensure contrast ratios are WCAG compliant.',
    assignee: 'm2',
    status: 'done',
    priority: 'low',
    tag: 'design',
    due: '2026-03-20',
    estimate: 6,
    createdAt: Date.now() - 518400000
  },
  {
    id: 't5',
    title: 'Write API documentation',
    desc: 'Complete the Swagger/OpenAPI docs for the new user profile endpoints.',
    assignee: 'm4',
    status: 'todo',
    priority: 'medium',
    tag: 'dev',
    due: '2026-04-05',
    estimate: 5,
    createdAt: Date.now() - 432000000
  },
  {
    id: 't6',
    title: 'Beta testing sprint',
    desc: 'Organize the external beta testers and collect initial feedback on the Kanban feature.',
    assignee: 'm3',
    status: 'todo',
    priority: 'medium',
    tag: 'qa',
    due: '2026-04-10',
    estimate: 10,
    createdAt: Date.now() - 259200000
  }
];

