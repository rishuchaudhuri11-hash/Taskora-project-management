import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';

// ============================================================================
// CUSTOM SPRING PHYSICS & THEME TOKENS (Option 1: Editorial Paper & Crisp Ink)
// ============================================================================
const SPRING_SNAPPY = { type: 'spring', stiffness: 420, damping: 32 };
const SPRING_TACTILE = { type: 'spring', stiffness: 480, damping: 28 };
const SPRING_GENTLE = { type: 'spring', stiffness: 280, damping: 28 };

const ACCENT_PRESETS = [
  { name: 'Electric Blue', hex: '#3B82F6', soft: 'rgba(59, 130, 246, 0.11)', ring: 'rgba(59, 130, 246, 0.28)' },
  { name: 'Emerald Signal', hex: '#10B981', soft: 'rgba(16, 185, 129, 0.11)', ring: 'rgba(16, 185, 129, 0.28)' },
  { name: 'Royal Violet', hex: '#8B5CF6', soft: 'rgba(139, 92, 246, 0.11)', ring: 'rgba(139, 92, 246, 0.28)' },
  { name: 'Amber Forge', hex: '#D97706', soft: 'rgba(217, 119, 6, 0.11)', ring: 'rgba(217, 119, 6, 0.28)' },
  { name: 'Crimson Pulse', hex: '#E11D48', soft: 'rgba(225, 29, 72, 0.11)', ring: 'rgba(225, 29, 72, 0.28)' },
  { name: 'Teal Studio', hex: '#0D9488', soft: 'rgba(13, 148, 136, 0.11)', ring: 'rgba(13, 148, 136, 0.28)' },
];

const COLUMNS = ['Backlog', 'In Progress', 'Review', 'Done'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const MODULES = [
  { id: 'dashboard', label: 'Dashboard', short: 'Home', shortcut: 'G D' },
  { id: 'projects', label: 'Projects', short: 'Projects', shortcut: 'G P' },
  { id: 'tasks', label: 'Tasks List', short: 'Tasks', shortcut: 'G T' },
  { id: 'kanban', label: 'Kanban Board', short: 'Kanban', shortcut: 'G K' },
  { id: 'calendar', label: 'Calendar', short: 'Cal', shortcut: 'G C' },
  { id: 'goals', label: 'Goals & OKRs', short: 'Goals', shortcut: 'G O' },
  { id: 'docs', label: 'Notes & Docs', short: 'Docs', shortcut: 'G N' },
  { id: 'team', label: 'Team & Roles', short: 'Team', shortcut: 'G M' },
  { id: 'analytics', label: 'Analytics', short: 'Stats', shortcut: 'G A' },
  { id: 'ai', label: 'AI Assistant', short: 'AI', shortcut: 'G I' },
  { id: 'notifications', label: 'Inbox', short: 'Alerts', shortcut: 'G B' },
  { id: 'settings', label: 'Settings', short: 'Config', shortcut: 'G S' },
];

const INITIAL_USER = {
  name: 'Ankit Kanojia',
  handle: '@ankit.taskora',
  role: 'Workspace Owner',
  location: 'Nandganj, Ghazipur, UP',
  workspaceName: 'Taskora Studio & Sprint Hub',
  email: 'ankit@taskora.app',
  authenticated: true,
};

const INITIAL_PROJECTS = [
  {
    id: 'prj-1',
    name: 'JEE & Class 12 PCM Sprint',
    client: 'Self Study & Mock Lab',
    category: 'Student',
    status: 'Active',
    progress: 74,
    budgetINR: 18500,
    spentINR: 11200,
    dueDate: '2027-01-22',
    lead: 'Ankit Kanojia',
    summary: 'Daily problem sets, organic chemistry reaction sheets, and full-length CBT test analysis.',
  },
  {
    id: 'prj-2',
    name: 'Client Brand & Web Launch',
    client: 'Varanasi & Lucknow SMBs',
    category: 'Freelance',
    status: 'Active',
    progress: 82,
    budgetINR: 65000,
    spentINR: 44800,
    dueDate: '2026-12-20',
    lead: 'Riya Sharma',
    summary: 'Editorial web builds, motion showreels, and conversion landing pages for local businesses.',
  },
  {
    id: 'prj-3',
    name: 'Taskora v1.4 Core Engine',
    client: 'Taskora Product Team',
    category: 'Startup / SaaS',
    status: 'Active',
    progress: 63,
    budgetINR: 120000,
    spentINR: 76400,
    dueDate: '2027-01-10',
    lead: 'Kabir Verma',
    summary: 'Command palette fuzzy indexing, FLIP Kanban physics, and instant JSON/CSV portability.',
  },
  {
    id: 'prj-4',
    name: 'Weekly Creator & Growth OPS',
    client: 'Content & Community',
    category: 'Small Business',
    status: 'On Hold',
    progress: 45,
    budgetINR: 32000,
    spentINR: 14500,
    dueDate: '2027-02-05',
    lead: 'Meera Nair',
    summary: 'Short-form edit pipeline, thumbnail A/B notes, and weekly newsletter digests.',
  },
];

const INITIAL_TASKS = [
  {
    id: 'tsk-101',
    title: 'Solve 45 definite integration & differential equation PYQs',
    projectId: 'prj-1',
    status: 'In Progress',
    priority: 'Urgent',
    dueDate: '2026-12-05',
    assignee: 'Ankit Kanojia',
    tags: ['Maths', 'CBT'],
    subtasks: [
      { id: 's1', title: 'Complete 20 integration problems', done: true },
      { id: 's2', title: 'Review error log & formula sheet', done: false },
    ],
  },
  {
    id: 'tsk-102',
    title: 'Deliver responsive restaurant landing page & motion reel',
    projectId: 'prj-2',
    status: 'Review',
    priority: 'High',
    dueDate: '2026-12-06',
    assignee: 'Riya Sharma',
    tags: ['Web', 'Motion'],
    subtasks: [
      { id: 's3', title: 'Check mobile & tablet breakpoints', done: true },
      { id: 's4', title: 'Export 60fps MP4 preview', done: true },
    ],
  },
  {
    id: 'tsk-103',
    title: 'Benchmark FLIP Kanban layout shifts on 60+ cards',
    projectId: 'prj-3',
    status: 'In Progress',
    priority: 'High',
    dueDate: '2026-12-08',
    assignee: 'Kabir Verma',
    tags: ['Framer Motion', 'Perf'],
    subtasks: [
      { id: 's5', title: 'Measure frame times during column drag', done: true },
      { id: 's6', title: 'Add keyboard arrow column move', done: false },
    ],
  },
  {
    id: 'tsk-104',
    title: 'Draft electrostatics & Gauss law summary note',
    projectId: 'prj-1',
    status: 'Backlog',
    priority: 'Medium',
    dueDate: '2026-12-09',
    assignee: 'Ankit Kanojia',
    tags: ['Physics', 'Notes'],
    subtasks: [],
  },
  {
    id: 'tsk-105',
    title: 'Set up UPI & GST-ready invoice checklist for retainers',
    projectId: 'prj-2',
    status: 'Done',
    priority: 'Medium',
    dueDate: '2026-12-02',
    assignee: 'Meera Nair',
    tags: ['Finance', 'Ops'],
    subtasks: [{ id: 's7', title: 'Verify billing template fields', done: true }],
  },
  {
    id: 'tsk-106',
    title: 'Refine command palette instant search & shortcut hints',
    projectId: 'prj-3',
    status: 'Done',
    priority: 'Low',
    dueDate: '2026-12-01',
    assignee: 'Kabir Verma',
    tags: ['UX', 'Keyboard'],
    subtasks: [],
  },
];

const INITIAL_GOALS = [
  {
    id: 'gol-1',
    objective: 'Achieve 99+ percentile readiness in PCM mock tests',
    owner: 'Ankit Kanojia',
    quarter: 'Q4 2026 - Q1 2027',
    keyResults: [
      { id: 'kr-1', title: 'Complete 24 full-length timed mock exams', current: 18, target: 24, unit: 'tests' },
      { id: 'kr-2', title: 'Maintain accuracy above 82% in mixed sets', current: 78, target: 100, unit: '%' },
    ],
  },
  {
    id: 'gol-2',
    objective: 'Scale freelance & studio retainer revenue reliably',
    owner: 'Riya Sharma',
    quarter: 'Q4 2026',
    keyResults: [
      { id: 'kr-3', title: 'Close active client project milestones', current: 65000, target: 85000, unit: 'INR' },
      { id: 'kr-4', title: 'Ship on-time delivery rate across sprints', current: 94, target: 100, unit: '%' },
    ],
  },
];

const INITIAL_DOCS = [
  {
    id: 'doc-1',
    title: 'Daily Deep Work & Focus Protocol',
    tag: 'Playbook',
    updatedAt: 'Today, 09:40 AM',
    content: `# Deep Work Block Structure

1. **Morning Block (90m):** Zero notifications. Tackle highest-friction problem set or core engineering task first.
2. **Midday Review (15m):** Update Taskora Kanban statuses, log blockers, and prune low-value items.
3. **Evening Wrap (20m):** Prepare tomorrow's top 3 tasks and verify due dates before closing the laptop.`,
  },
  {
    id: 'doc-2',
    title: 'Client Discovery & Scope Brief',
    tag: 'Freelance',
    updatedAt: 'Yesterday',
    content: `# Project Scope Checklist

- **Goal:** Clarify primary user action, launch timeline, and measurable success metric.
- **Design System:** Warm light editorial palette, crisp typography, mobile-first spacing.
- **Deliverables:** Responsive UI, motion polish, and clean handoff documentation.`,
  },
];

const INITIAL_TEAM = [
  { id: 'usr-1', name: 'Ankit Kanojia', role: 'Owner · Product & Study Lead', load: 82, status: 'Deep Focus', tasksCount: 4 },
  { id: 'usr-2', name: 'Riya Sharma', role: 'Admin · Design & Client Delivery', load: 68, status: 'In Review', tasksCount: 3 },
  { id: 'usr-3', name: 'Kabir Verma', role: 'Member · Frontend & Motion Eng', load: 75, status: 'Building', tasksCount: 3 },
  { id: 'usr-4', name: 'Meera Nair', role: 'Member · Operations & Finance', load: 52, status: 'Available', tasksCount: 2 },
];

const INITIAL_NOTIFICATIONS = [
  { id: 'ntf-1', title: 'Kanban milestone reached', detail: 'Client Brand & Web Launch moved to 82% completion.', time: '12m ago', unread: true, module: 'kanban' },
  { id: 'ntf-2', title: 'High-priority task due tomorrow', detail: 'Solve 45 definite integration & differential equation PYQs.', time: '1h ago', unread: true, module: 'tasks' },
  { id: 'ntf-3', title: 'OKR progress updated', detail: 'Mock exam sprint is at 18 / 24 tests.', time: '3h ago', unread: false, module: 'goals' },
];

const STORAGE_KEY = 'taskora_editorial_v1_state';

function formatINR(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

// ============================================================================
// INLINE SVG ICON SET (Zero external icon dependency failures)
// ============================================================================
function Icon({ name, className = 'w-4 h-4' }) {
  const props = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round' };
  switch (name) {
    case 'dashboard':
      return <svg {...props}><rect x="3" y="3" width="7" height="8" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="15" width="7" height="6" rx="1.5" /></svg>;
    case 'projects':
      return <svg {...props}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" /></svg>;
    case 'tasks':
      return <svg {...props}><path d="M9 6h11" /><path d="M9 12h11" /><path d="M9 18h11" /><circle cx="5" cy="6" r="1.2" fill="currentColor" /><circle cx="5" cy="12" r="1.2" fill="currentColor" /><circle cx="5" cy="18" r="1.2" fill="currentColor" /></svg>;
    case 'kanban':
      return <svg {...props}><rect x="3" y="4" width="5" height="16" rx="1" /><rect x="10" y="4" width="4" height="11" rx="1" /><rect x="16" y="4" width="5" height="14" rx="1" /></svg>;
    case 'calendar':
      return <svg {...props}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>;
    case 'goals':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg>;
    case 'docs':
      return <svg {...props}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M8 13h8M8 17h5" /></svg>;
    case 'team':
      return <svg {...props}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
    case 'analytics':
      return <svg {...props}><path d="M3 20h18" /><path d="M7 20v-7M12 20V8M17 20v-11" /></svg>;
    case 'ai':
      return <svg {...props}><path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" /><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" /></svg>;
    case 'notifications':
      return <svg {...props}><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>;
    case 'settings':
      return <svg {...props}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>;
    case 'search':
      return <svg {...props}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.35-4.35" /></svg>;
    case 'plus':
      return <svg {...props}><path d="M12 5v14M5 12h14" /></svg>;
    case 'check':
      return <svg {...props}><path d="M20 6L9 17l-5-5" /></svg>;
    case 'trash':
      return <svg {...props}><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>;
    case 'edit':
      return <svg {...props}><path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>;
    case 'chevronLeft':
      return <svg {...props}><path d="M15 18l-6-6 6-6" /></svg>;
    case 'chevronRight':
      return <svg {...props}><path d="M9 18l6-6-6-6" /></svg>;
    case 'menu':
      return <svg {...props}><path d="M4 6h16M4 12h16M4 18h16" /></svg>;
    case 'close':
      return <svg {...props}><path d="M18 6L6 18M6 6l12 12" /></svg>;
    case 'send':
      return <svg {...props}><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" /></svg>;
    case 'lock':
      return <svg {...props}><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>;
    case 'download':
      return <svg {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>;
    case 'upload':
      return <svg {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" /></svg>;
    default:
      return <svg {...props}><circle cx="12" cy="12" r="4" /></svg>;
  }
}

// ============================================================================
// INTERACTION 2: MAGNETIC MORPHING CTA
// ============================================================================
function MagneticCTA({ onClick, accentHex, children }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING_TACTILE);
  const springY = useSpring(y, SPRING_TACTILE);

  const handleMouseMove = (e) => {
    if (!ref.current || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.28;
    x.set(Math.max(-9, Math.min(9, dx)));
    y.set(Math.max(-7, Math.min(7, dy)));
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY, backgroundColor: accentHex }}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      transition={SPRING_TACTILE}
      className="inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-white shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 shrink-0"
    >
      {children}
    </motion.button>
  );
}

// ============================================================================
// INTERACTION 5: SPRING SWITCH & SPRING SLIDER
// ============================================================================
function SpringSwitch({ checked, onChange, accentHex, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      style={{ backgroundColor: checked ? accentHex : '#D6D3D1' }}
      className="relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40"
    >
      <motion.span
        layout
        transition={SPRING_TACTILE}
        className="h-5 w-5 rounded-full bg-white shadow-sm"
        style={{ x: checked ? 20 : 0 }}
      />
    </button>
  );
}

function SpringSlider({ value, min = 0, max = 100, onChange, accentHex }) {
  const safeVal = Math.max(min, Math.min(max, Number(value) || 0));
  const pct = max === min ? 0 : ((safeVal - min) / (max - min)) * 100;
  return (
    <div className="relative flex items-center w-full select-none py-1">
      <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden">
        <motion.div
          animate={{ width: `${pct}%` }}
          transition={SPRING_SNAPPY}
          style={{ backgroundColor: accentHex }}
          className="h-full rounded-full"
        />
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={safeVal}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Adjust key result progress"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
    </div>
  );
}

// ============================================================================
// INTERACTION 6: ANIMATED DATA CARD
// ============================================================================
function AnimatedDataCard({ label, value, sub, index = 0, accentHex }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING_SNAPPY, delay: index * 0.04 }}
      whileHover={{ y: -2 }}
      className="rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5 shadow-[0_2px_8px_rgba(28,25,23,0.04)]"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium uppercase tracking-wider text-stone-500">{label}</span>
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentHex }} />
      </div>
      <motion.div
        key={String(value)}
        initial={{ opacity: 0.5, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING_SNAPPY}
        className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1C1917] tabular-nums"
      >
        {value}
      </motion.div>
      {sub && <p className="mt-1 text-xs text-stone-500 truncate">{sub}</p>}
    </motion.div>
  );
}

// ============================================================================
// INTERACTION 7: STACKED TOASTS
// ============================================================================
function StackedToasts({ toasts, onDismiss, accentHex }) {
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 right-3 sm:right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-1.5rem)] sm:w-96 pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast, idx) => {
          const stackOffset = Math.max(0, (toasts.length - 1 - idx) * -4);
          const stackScale = Math.max(0.94, 1 - (toasts.length - 1 - idx) * 0.025);
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.95 }}
              animate={{ opacity: 1, y: stackOffset, scale: stackScale }}
              exit={{ opacity: 0, x: 40, scale: 0.94 }}
              transition={SPRING_SNAPPY}
              className="pointer-events-auto flex items-center justify-between gap-3 rounded-xl bg-[#1C1917] text-stone-50 px-3.5 py-2.5 shadow-lg border border-stone-800"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: toast.type === 'error' ? '#F87171' : accentHex }} />
                <span className="text-xs sm:text-sm font-medium truncate">{toast.message}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {toast.onUndo && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.onUndo();
                      onDismiss(toast.id);
                    }}
                    className="text-xs font-semibold underline underline-offset-2 text-blue-300 hover:text-blue-200"
                  >
                    Undo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="text-stone-400 hover:text-white p-0.5"
                >
                  <Icon name="close" className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// AUTHENTICATION GATE (Instant Demo Sign-In + Session Security)
// ============================================================================
function AuthScreen({ user, onSignIn, accentHex }) {
  const [email, setEmail] = useState(user?.email || 'ankit@taskora.app');
  const [passcode, setPasscode] = useState('taskora-2026');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (passcode.trim().length < 4) {
      setError('Passcode must be at least 4 characters.');
      return;
    }
    setError('');
    onSignIn(email.trim());
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_SNAPPY}
        className="w-full max-w-md rounded-2xl bg-white border border-[#E7E5E4] p-6 sm:p-8 shadow-[0_4px_20px_rgba(28,25,23,0.05)]"
      >
        <div className="flex items-center gap-2.5">
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center text-white font-display font-bold text-base"
            style={{ backgroundColor: accentHex }}
          >
            T
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight">Taskora</h1>
            <p className="text-xs text-stone-500">Editorial Workspace & Execution OS</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Workspace Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2"
              style={{ '--tw-ring-color': accentHex }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700 mb-1">Session Passcode</label>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2"
            />
          </div>
          {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}
          <button
            type="submit"
            style={{ backgroundColor: accentHex }}
            className="w-full rounded-xl py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            Unlock Workspace
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
          <span className="inline-flex items-center gap-1.5">
            <Icon name="lock" className="w-3.5 h-3.5" /> Local session active
          </span>
          <button
            type="button"
            onClick={() => onSignIn('ankit@taskora.app')}
            className="font-semibold hover:underline"
            style={{ color: accentHex }}
          >
            Quick Demo as Ankit Kanojia
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ============================================================================
// TASK MODAL WITH INTERACTION 4 (LIVE VALIDATION) & SUBTASKS
// ============================================================================
function TaskModal({ open, initialTask, projects, defaultStatus = 'Backlog', accentHex, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id || 'prj-1');
  const [status, setStatus] = useState(defaultStatus);
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('2026-12-10');
  const [assignee, setAssignee] = useState('Ankit Kanojia');
  const [tagsInput, setTagsInput] = useState('Sprint, Core');
  const [subtasks, setSubtasks] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [touched, setTouched] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  useEffect(() => {
    if (!open) return;
    if (initialTask) {
      setTitle(initialTask.title || '');
      setProjectId(initialTask.projectId || projects[0]?.id || 'prj-1');
      setStatus(initialTask.status || 'Backlog');
      setPriority(initialTask.priority || 'Medium');
      setDueDate(initialTask.dueDate || '2026-12-10');
      setAssignee(initialTask.assignee || 'Ankit Kanojia');
      setTagsInput((initialTask.tags || []).join(', '));
      setSubtasks(Array.isArray(initialTask.subtasks) ? initialTask.subtasks : []);
    } else {
      setTitle('');
      setProjectId(projects[0]?.id || 'prj-1');
      setStatus(defaultStatus);
      setPriority('Medium');
      setDueDate('2026-12-10');
      setAssignee('Ankit Kanojia');
      setTagsInput('Sprint');
      setSubtasks([]);
    }
    setNewSubtask('');
    setTouched(false);
  }, [open, initialTask, defaultStatus, projects]);

  const trimmedTitle = title.trim();
  const titleValid = trimmedTitle.length >= 4;

  const addSubtask = () => {
    const clean = newSubtask.trim();
    if (!clean) return;
    setSubtasks((prev) => [...prev, { id: `sub-${Date.now()}`, title: clean, done: false }]);
    setNewSubtask('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!titleValid) {
      setShakeKey((k) => k + 1);
      return;
    }
    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4);

    onSave({
      id: initialTask?.id || `tsk-${Date.now()}`,
      title: trimmedTitle,
      projectId,
      status,
      priority,
      dueDate: dueDate || '2026-12-12',
      assignee: assignee.trim() || 'Ankit Kanojia',
      tags,
      subtasks,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/35 backdrop-blur-[2px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={SPRING_SNAPPY}
            className="w-full max-w-lg rounded-2xl bg-white border border-[#E7E5E4] p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <h2 className="font-display text-base sm:text-lg font-bold">
                {initialTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <Icon name="close" className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div key={shakeKey} className={!titleValid && touched ? 'animate-shake' : ''}>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-stone-700">Task Title *</label>
                  <span className={`text-[11px] font-mono ${titleValid ? 'text-emerald-600' : 'text-stone-400'}`}>
                    {trimmedTitle.length}/120 {titleValid ? '· Valid' : '· Min 4 chars'}
                  </span>
                </div>
                <input
                  type="text"
                  autoFocus
                  maxLength={120}
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (!touched) setTouched(true);
                  }}
                  placeholder="e.g., Finish calculus problem set or ship landing page"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-[#FAF9F6] focus:bg-white focus:outline-none focus:ring-2 ${
                    touched && !titleValid
                      ? 'border-rose-400 focus:ring-rose-200'
                      : 'border-[#E7E5E4] focus:ring-blue-200'
                  }`}
                />
                {touched && !titleValid && (
                  <p className="mt-1 text-xs text-rose-600">Please enter at least 4 characters for a clear task title.</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Project</label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    {COLUMNS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                  >
                    {PRIORITIES.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Assignee</label>
                  <input
                    type="text"
                    value={assignee}
                    onChange={(e) => setAssignee(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {/* Subtasks Checklist */}
              <div className="rounded-xl border border-stone-200/80 bg-[#FAF9F6] p-3">
                <div className="text-xs font-semibold text-stone-700 mb-2">Subtasks ({subtasks.length})</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSubtask();
                      }
                    }}
                    placeholder="Add step..."
                    className="flex-1 rounded-lg border border-[#E7E5E4] bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={addSubtask}
                    className="rounded-lg border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-50"
                  >
                    Add
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {subtasks.map((st) => (
                      <li key={st.id} className="flex items-center justify-between text-xs bg-white rounded-lg px-2.5 py-1.5 border border-stone-100">
                        <label className="flex items-center gap-2 cursor-pointer min-w-0">
                          <input
                            type="checkbox"
                            checked={!!st.done}
                            onChange={() =>
                              setSubtasks((prev) =>
                                prev.map((item) => (item.id === st.id ? { ...item, done: !item.done } : item))
                              )
                            }
                            className="rounded border-stone-300"
                          />
                          <span className={`truncate ${st.done ? 'line-through text-stone-400' : 'text-stone-700'}`}>
                            {st.title}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setSubtasks((prev) => prev.filter((item) => item.id !== st.id))}
                          className="text-stone-400 hover:text-rose-600 ml-2"
                        >
                          <Icon name="close" className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[#E7E5E4] px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: accentHex }}
                  className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                >
                  {initialTask ? 'Save Changes' : 'Create Task'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// INTERACTION 1: COMMAND PALETTE (⌘K / Ctrl+K + Keyboard Navigation)
// ============================================================================
function CommandPalette({ open, onClose, modules, tasks, projects, onSelectModule, onOpenNewTask, onMoveTask, accentHex }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [open]);

  const commands = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [
      {
        id: 'act-new-task',
        group: 'Quick Actions',
        title: 'Create New Task',
        meta: 'Press N',
        run: () => onOpenNewTask('Backlog'),
      },
      ...modules.map((m) => ({
        id: `mod-${m.id}`,
        group: 'Modules',
        title: `Go to ${m.label}`,
        meta: m.shortcut,
        run: () => onSelectModule(m.id),
      })),
      ...projects.map((p) => ({
        id: `prj-${p.id}`,
        group: 'Projects',
        title: p.name,
        meta: `${p.progress}% · ${p.category}`,
        run: () => onSelectModule('projects'),
      })),
      ...tasks.map((t) => ({
        id: `tsk-${t.id}`,
        group: 'Tasks',
        title: t.title,
        meta: `${t.status} · ${t.priority}`,
        run: () => {
          onSelectModule('kanban');
          if (t.status !== 'Done') {
            const nextCol = COLUMNS[Math.min(COLUMNS.length - 1, COLUMNS.indexOf(t.status) + 1)];
            onMoveTask(t.id, nextCol);
          }
        },
      })),
    ];

    if (!q) return list.slice(0, 10);
    return list
      .filter((item) => item.title.toLowerCase().includes(q) || item.group.toLowerCase().includes(q) || item.meta.toLowerCase().includes(q))
      .slice(0, 10);
  }, [query, modules, tasks, projects, onSelectModule, onOpenNewTask, onMoveTask]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (commands.length ? (prev + 1) % commands.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (commands.length ? (prev - 1 + commands.length) % commands.length : 0));
      } else if (e.key === 'Enter' && commands[selectedIndex]) {
        e.preventDefault();
        commands[selectedIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, commands, selectedIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-3 sm:px-4 bg-stone-950/35 backdrop-blur-[2px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={SPRING_SNAPPY}
            className="w-full max-w-xl rounded-2xl bg-white border border-[#E7E5E4] shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100">
              <Icon name="search" className="w-4 h-4 text-stone-400 shrink-0" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search modules, projects, tasks, or actions..."
                className="w-full bg-transparent text-sm text-[#1C1917] placeholder:text-stone-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-stone-100 text-stone-500"
              >
                ESC
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {commands.length === 0 ? (
                <div className="py-8 text-center text-sm text-stone-400">No matching commands found.</div>
              ) : (
                commands.map((cmd, idx) => {
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        cmd.run();
                        onClose();
                      }}
                      style={{ backgroundColor: active ? `${accentHex}14` : 'transparent' }}
                      className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] uppercase tracking-wider text-stone-400">{cmd.group}</div>
                        <div className="text-sm font-medium text-[#1C1917] truncate">{cmd.title}</div>
                      </div>
                      <span className="text-xs font-mono text-stone-500 shrink-0">{cmd.meta}</span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// MAIN WORKSPACE APPLICATION
// ============================================================================
function TaskoraWorkspace() {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            user: { ...INITIAL_USER, ...(parsed.user || {}) },
            accentHex: parsed.accentHex || '#3B82F6',
            activeModule: parsed.activeModule || 'dashboard',
            projects: Array.isArray(parsed.projects) && parsed.projects.length ? parsed.projects : INITIAL_PROJECTS,
            tasks: Array.isArray(parsed.tasks) && parsed.tasks.length ? parsed.tasks : INITIAL_TASKS,
            goals: Array.isArray(parsed.goals) && parsed.goals.length ? parsed.goals : INITIAL_GOALS,
            docs: Array.isArray(parsed.docs) && parsed.docs.length ? parsed.docs : INITIAL_DOCS,
            team: Array.isArray(parsed.team) && parsed.team.length ? parsed.team : INITIAL_TEAM,
            notifications: Array.isArray(parsed.notifications) ? parsed.notifications : INITIAL_NOTIFICATIONS,
            settings: {
              compactMode: false,
              keyboardHints: true,
              autoSave: true,
              ...(parsed.settings || {}),
            },
          };
        }
      }
    } catch {
      // Fallback safely to initial state
    }
    return {
      user: INITIAL_USER,
      accentHex: '#3B82F6',
      activeModule: 'dashboard',
      projects: INITIAL_PROJECTS,
      tasks: INITIAL_TASKS,
      goals: INITIAL_GOALS,
      docs: INITIAL_DOCS,
      team: INITIAL_TEAM,
      notifications: INITIAL_NOTIFICATIONS,
      settings: { compactMode: false, keyboardHints: true, autoSave: true },
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [taskModal, setTaskModal] = useState({ open: false, task: null, defaultStatus: 'Backlog' });
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Filters & module-local UI state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [activeDocId, setActiveDocId] = useState(INITIAL_DOCS[0].id);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMessages, setAiMessages] = useState([
    {
      id: 'ai-1',
      role: 'assistant',
      text: 'Namaste Ankit! Ask me to summarize your open tasks, check project budgets, or create a task directly in your board.',
    },
  ]);

  // Focus Pomodoro Timer (25m = 1500s)
  const [focusSeconds, setFocusSeconds] = useState(1500);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSessionsDone, setFocusSessionsDone] = useState(2);

  // New project form
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectCategory, setNewProjectCategory] = useState('Freelance');
  const [newProjectBudget, setNewProjectBudget] = useState('45000');

  const accentHex = state.accentHex || '#3B82F6';
  const activeModule = state.activeModule || 'dashboard';

  const pushToast = useCallback((message, onUndo = null, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, onUndo, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const setActiveModule = useCallback((modId) => {
    setState((prev) => ({ ...prev, activeModule: modId }));
    setMobileDrawerOpen(false);
  }, []);

  // Focus Timer interval
  useEffect(() => {
    if (!focusRunning) return;
    const timer = setInterval(() => {
      setFocusSeconds((prev) => {
        if (prev <= 1) {
          setFocusRunning(false);
          setFocusSessionsDone((s) => s + 1);
          pushToast('Focus sprint completed! Take a short break.');
          return 1500;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [focusRunning, pushToast]);

  // Global keyboard shortcuts (⌘K / Ctrl+K, N, ?)
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }
      if (!isInput && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setTaskModal({ open: true, task: null, defaultStatus: 'Backlog' });
      } else if (!isInput && e.key === '?') {
        e.preventDefault();
        setCmdOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // CRUD handlers for Tasks (FLIP-ready)
  const handleSaveTask = useCallback(
    (taskData) => {
      setState((prev) => {
        const exists = prev.tasks.some((t) => t.id === taskData.id);
        const nextTasks = exists
          ? prev.tasks.map((t) => (t.id === taskData.id ? taskData : t))
          : [taskData, ...prev.tasks];
        return { ...prev, tasks: nextTasks };
      });
      pushToast(
        state.tasks.some((t) => t.id === taskData.id) ? `Updated "${taskData.title}"` : `Created "${taskData.title}"`
      );
    },
    [pushToast, state.tasks]
  );

  const handleDeleteTask = useCallback(
    (taskId) => {
      const target = state.tasks.find((t) => t.id === taskId);
      if (!target) return;
      setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) }));
      pushToast(`Deleted "${target.title}"`, () => {
        setState((prev) => ({ ...prev, tasks: [target, ...prev.tasks] }));
      });
    },
    [pushToast, state.tasks]
  );

  // INTERACTION 3: FLIP DRAG-AND-DROP COLUMN MOVE
  const handleMoveTask = useCallback(
    (taskId, newStatus) => {
      const currentTask = state.tasks.find((t) => t.id === taskId);
      if (!currentTask || currentTask.status === newStatus) return;
      const oldStatus = currentTask.status;

      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
      }));

      pushToast(`Moved "${currentTask.title}" → ${newStatus}`, () => {
        setState((prev) => ({
          ...prev,
          tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: oldStatus } : t)),
        }));
      });
    },
    [pushToast, state.tasks]
  );

  const handleToggleSubtask = (taskId, subtaskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: (t.subtasks || []).map((s) => (s.id === subtaskId ? { ...s, done: !s.done } : s)),
        };
      }),
    }));
  };

  // Filtered tasks
  const filteredTasks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return state.tasks.filter((t) => {
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.assignee.toLowerCase().includes(q) ||
        (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
      return matchesStatus && matchesPriority && matchesQuery;
    });
  }, [state.tasks, searchTerm, statusFilter, priorityFilter]);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => n.unread).length,
    [state.notifications]
  );

  const completedTasksCount = useMemo(
    () => state.tasks.filter((t) => t.status === 'Done').length,
    [state.tasks]
  );

  const totalBudgetINR = useMemo(
    () => state.projects.reduce((acc, p) => acc + (Number(p.budgetINR) || 0), 0),
    [state.projects]
  );

  if (!state.user?.authenticated) {
    return (
      <AuthScreen
        user={state.user}
        accentHex={accentHex}
        onSignIn={(email) => {
          setState((prev) => ({
            ...prev,
            user: { ...prev.user, email, authenticated: true },
          }));
          pushToast('Signed in to Taskora workspace.');
        }}
      />
    );
  }

  const mm = String(Math.floor(focusSeconds / 60)).padStart(2, '0');
  const ss = String(focusSeconds % 60).padStart(2, '0');

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex flex-col overflow-x-hidden">
      {/* ====================================================================
          TOP BAR (Responsive for Mobile, Tablet & Laptop/PC)
      ==================================================================== */}
      <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white/90 backdrop-blur-md border-b border-[#E7E5E4] px-3 sm:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden rounded-xl p-2 text-stone-600 hover:bg-stone-100 shrink-0"
          >
            <Icon name="menu" className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('dashboard')}
            className="flex items-center gap-2 shrink-0 text-left"
          >
            <span
              className="h-8 w-8 rounded-xl flex items-center justify-center text-white font-display font-bold text-sm shadow-xs"
              style={{ backgroundColor: accentHex }}
            >
              T
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight">Taskora</span>
          </button>

          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="ml-1 sm:ml-3 flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] hover:bg-stone-100/70 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm text-stone-500 transition-colors max-w-[165px] sm:max-w-xs truncate"
          >
            <Icon name="search" className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-stone-400 shrink-0" />
            <span className="truncate">Search or jump...</span>
            <kbd className="hidden md:inline-block ml-2 rounded bg-white border border-stone-200 px-1.5 py-0.5 text-[10px] font-mono text-stone-400">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Compact Pomodoro Focus Pill on Tablet & Desktop */}
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-2.5 py-1.5 text-xs">
            <span className="font-mono font-semibold tabular-nums" style={{ color: accentHex }}>
              {mm}:{ss}
            </span>
            <button
              type="button"
              onClick={() => setFocusRunning((r) => !r)}
              className="rounded-md px-1.5 py-0.5 font-medium bg-white border border-stone-200 hover:bg-stone-50"
            >
              {focusRunning ? 'Pause' : 'Focus'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFocusRunning(false);
                setFocusSeconds(1500);
              }}
              className="text-stone-400 hover:text-stone-700 px-1"
              title="Reset timer"
            >
              ↺
            </button>
          </div>

          <button
            type="button"
            onClick={() => setActiveModule('notifications')}
            aria-label="Notifications"
            className="relative rounded-xl border border-[#E7E5E4] bg-white p-2 text-stone-600 hover:bg-stone-50"
          >
            <Icon name="notifications" className="w-4 h-4" />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 h-4 min-w-4 px-1 rounded-full text-[10px] font-mono font-bold text-white flex items-center justify-center"
                style={{ backgroundColor: accentHex }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          {/* INTERACTION 2: MAGNETIC MORPHING CTA */}
          <MagneticCTA
            accentHex={accentHex}
            onClick={() => setTaskModal({ open: true, task: null, defaultStatus: 'Backlog' })}
          >
            <Icon name="plus" className="w-4 h-4" />
            <span className="hidden xs:inline sm:inline">New Task</span>
          </MagneticCTA>
        </div>
      </header>

      {/* ====================================================================
          BODY SHELL: DESKTOP SIDEBAR + MOBILE DRAWER + MAIN CANVAS
      ==================================================================== */}
      <div className="flex-1 flex min-w-0">
        {/* Desktop Sidebar (Laptop & PC >= 1024px) */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-r border-[#E7E5E4] bg-white p-3.5 justify-between">
          <nav className="space-y-1">
            {MODULES.map((m) => {
              const isActive = activeModule === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveModule(m.id)}
                  style={{
                    backgroundColor: isActive ? `${accentHex}14` : 'transparent',
                    color: isActive ? accentHex : '#44403C',
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition-colors hover:bg-stone-100/70"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon name={m.id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{m.label}</span>
                  </span>
                  {m.id === 'notifications' && unreadCount > 0 && (
                    <span className="text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-stone-100 text-stone-700">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-4 rounded-2xl border border-[#E7E5E4] bg-[#FAF9F6] p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-stone-800 truncate">{state.user.name}</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-stone-200 text-stone-500">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-stone-500 truncate mt-0.5">{state.user.location}</p>
            <button
              type="button"
              onClick={() => setState((prev) => ({ ...prev, user: { ...prev.user, authenticated: false } }))}
              className="mt-2.5 w-full rounded-lg border border-[#E7E5E4] bg-white py-1.5 text-xs font-medium text-stone-600 hover:text-stone-900"
            >
              Lock Session
            </button>
          </div>
        </aside>

        {/* Mobile / Tablet Slide-over Drawer */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 bg-stone-950/35"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={SPRING_SNAPPY}
                className="relative z-10 w-72 max-w-[82vw] bg-white h-full p-4 flex flex-col justify-between border-r border-[#E7E5E4]"
              >
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <span className="font-display font-bold text-base">Workspace Modules</span>
                    <button
                      type="button"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                    >
                      <Icon name="close" className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="mt-3 space-y-1 overflow-y-auto max-h-[72vh]">
                    {MODULES.map((m) => {
                      const active = activeModule === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setActiveModule(m.id)}
                          style={{
                            backgroundColor: active ? `${accentHex}14` : 'transparent',
                            color: active ? accentHex : '#44403C',
                          }}
                          className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium"
                        >
                          <Icon name={m.id} className="w-4 h-4 shrink-0" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="pt-3 border-t border-stone-100 text-xs text-stone-500">
                  Signed in as <strong className="text-stone-800">{state.user.name}</strong>
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* Main Workspace Canvas */}
        <main className="flex-1 min-w-0 px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10 max-w-[1440px] mx-auto w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
            >
              {/* --------------------------------------------------------------
                  1. DASHBOARD
              -------------------------------------------------------------- */}
              {activeModule === 'dashboard' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
                        Welcome back, {state.user.name.split(' ')[0]}
                      </h1>
                      <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                        {state.user.workspaceName} · {focusSessionsDone} focus blocks completed today
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModule('kanban')}
                        className="rounded-xl border border-[#E7E5E4] bg-white px-3 py-2 text-xs sm:text-sm font-medium hover:bg-stone-50"
                      >
                        Open Kanban
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveModule('ai')}
                        style={{ backgroundColor: `${accentHex}15`, color: accentHex }}
                        className="rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold"
                      >
                        Ask AI Copilot
                      </button>
                    </div>
                  </div>

                  {/* INTERACTION 6: ANIMATED KPI DATA CARDS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
                    <AnimatedDataCard
                      index={0}
                      accentHex={accentHex}
                      label="Active Tasks"
                      value={state.tasks.length}
                      sub={`${completedTasksCount} completed this cycle`}
                    />
                    <AnimatedDataCard
                      index={1}
                      accentHex={accentHex}
                      label="Active Projects"
                      value={state.projects.filter((p) => p.status === 'Active').length}
                      sub={`Across ${state.projects.length} total workspaces`}
                    />
                    <AnimatedDataCard
                      index={2}
                      accentHex={accentHex}
                      label="Allocated Budget"
                      value={formatINR(totalBudgetINR)}
                      sub="Live INR project allocation"
                    />
                    <AnimatedDataCard
                      index={3}
                      accentHex={accentHex}
                      label="Focus Sessions"
                      value={focusSessionsDone}
                      sub={`Timer at ${mm}:${ss}`}
                    />
                  </div>

                  {/* Quick Task Preview & Active Projects */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="font-display text-base font-bold">Priority Queue</h2>
                        <button
                          type="button"
                          onClick={() => setActiveModule('tasks')}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: accentHex }}
                        >
                          View all tasks
                        </button>
                      </div>
                      <div className="divide-y divide-stone-100">
                        {state.tasks.slice(0, 5).map((task) => (
                          <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#1C1917] truncate">{task.title}</div>
                              <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
                                <span>{task.assignee}</span>
                                <span>·</span>
                                <span className="font-mono">{task.dueDate}</span>
                              </div>
                            </div>
                            <span
                              className="shrink-0 rounded-lg px-2.5 py-1 text-xs font-medium border border-stone-200 bg-[#FAF9F6]"
                            >
                              {task.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5">
                      <div className="flex items-center justify-between mb-3">
                        <h2 className="font-display text-base font-bold">Project Pulse</h2>
                        <button
                          type="button"
                          onClick={() => setActiveModule('projects')}
                          className="text-xs font-semibold hover:underline"
                          style={{ color: accentHex }}
                        >
                          Manage projects
                        </button>
                      </div>
                      <div className="space-y-3.5">
                        {state.projects.map((prj) => (
                          <div key={prj.id} className="rounded-xl border border-stone-100 bg-[#FAF9F6] p-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold truncate">{prj.name}</span>
                              <span className="text-xs font-mono font-semibold">{prj.progress}%</span>
                            </div>
                            <div className="mt-2 h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all"
                                style={{ width: `${prj.progress}%`, backgroundColor: accentHex }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  2. PROJECTS (Full CRUD + INR Budget)
              -------------------------------------------------------------- */}
              {activeModule === 'projects' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold">Projects</h1>
                      <p className="text-xs sm:text-sm text-stone-500">
                        Track student sprints, freelance client builds, and small business operations.
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (newProjectName.trim().length < 3) {
                        pushToast('Project name must be at least 3 characters.', null, 'error');
                        return;
                      }
                      const created = {
                        id: `prj-${Date.now()}`,
                        name: newProjectName.trim(),
                        client: 'Workspace Initiative',
                        category: newProjectCategory,
                        status: 'Active',
                        progress: 15,
                        budgetINR: Number(newProjectBudget) || 25000,
                        spentINR: 0,
                        dueDate: '2027-01-30',
                        lead: state.user.name,
                        summary: 'Newly created workspace project.',
                      };
                      setState((prev) => ({ ...prev, projects: [created, ...prev.projects] }));
                      setNewProjectName('');
                      pushToast(`Created project "${created.name}"`);
                    }}
                    className="rounded-2xl bg-white border border-[#E7E5E4] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                  >
                    <input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="New project title..."
                      className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                    />
                    <select
                      value={newProjectCategory}
                      onChange={(e) => setNewProjectCategory(e.target.value)}
                      className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                    >
                      <option value="Student">Student</option>
                      <option value="Freelance">Freelance</option>
                      <option value="Startup / SaaS">Startup / SaaS</option>
                      <option value="Small Business">Small Business</option>
                    </select>
                    <input
                      type="number"
                      value={newProjectBudget}
                      onChange={(e) => setNewProjectBudget(e.target.value)}
                      placeholder="Budget (INR)"
                      className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm font-mono"
                    />
                    <button
                      type="submit"
                      style={{ backgroundColor: accentHex }}
                      className="rounded-xl px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
                    >
                      + Add Project
                    </button>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.projects.map((prj) => (
                      <div
                        key={prj.id}
                        className="rounded-2xl bg-white border border-[#E7E5E4] p-5 flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[11px] font-mono uppercase tracking-wider text-stone-400">
                                {prj.category} · Due {prj.dueDate}
                              </span>
                              <h3 className="font-display text-base sm:text-lg font-bold mt-0.5">{prj.name}</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setState((prev) => ({
                                  ...prev,
                                  projects: prev.projects.filter((p) => p.id !== prj.id),
                                }));
                                pushToast(`Removed project "${prj.name}"`);
                              }}
                              aria-label="Delete project"
                              className="rounded-lg p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Icon name="trash" className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs sm:text-sm text-stone-600 mt-2">{prj.summary}</p>
                        </div>

                        <div>
                          <div className="flex items-center justify-between text-xs mb-1.5">
                            <span className="font-medium text-stone-600">Progress: {prj.progress}%</span>
                            <span className="font-mono font-semibold text-stone-800">{formatINR(prj.budgetINR)}</span>
                          </div>
                          <SpringSlider
                            value={prj.progress}
                            onChange={(val) =>
                              setState((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) => (p.id === prj.id ? { ...p, progress: val } : p)),
                              }))
                            }
                            accentHex={accentHex}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  3. TASKS LIST (Filterable, Searchable, Subtasks)
              -------------------------------------------------------------- */}
              {activeModule === 'tasks' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold">Tasks List</h1>
                      <p className="text-xs sm:text-sm text-stone-500">
                        Search, filter by status or priority, check subtasks, and edit items.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Filter tasks by title, assignee, or tag..."
                        className="w-full rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-sm"
                      />
                    </div>
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                    >
                      <option value="All">All Statuses</option>
                      {COLUMNS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value)}
                      className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3 py-2 text-sm"
                    >
                      <option value="All">All Priorities</option>
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] divide-y divide-stone-100">
                    {filteredTasks.length === 0 ? (
                      <div className="p-8 text-center text-sm text-stone-400">No tasks match your current filters.</div>
                    ) : (
                      filteredTasks.map((task) => {
                        const subs = task.subtasks || [];
                        const doneSubs = subs.filter((s) => s.done).length;
                        return (
                          <div key={task.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMoveTask(task.id, task.status === 'Done' ? 'In Progress' : 'Done')
                                  }
                                  className="h-5 w-5 rounded-md border flex items-center justify-center shrink-0"
                                  style={{
                                    borderColor: task.status === 'Done' ? accentHex : '#D6D3D1',
                                    backgroundColor: task.status === 'Done' ? accentHex : 'transparent',
                                    color: '#fff',
                                  }}
                                  aria-label="Toggle task completion"
                                >
                                  {task.status === 'Done' && <Icon name="check" className="w-3.5 h-3.5" />}
                                </button>
                                <span
                                  className={`text-sm font-semibold ${
                                    task.status === 'Done' ? 'line-through text-stone-400' : 'text-[#1C1917]'
                                  }`}
                                >
                                  {task.title}
                                </span>
                              </div>
                              <div className="pl-7 flex items-center gap-2 flex-wrap text-xs text-stone-500">
                                <span className="font-mono">{task.dueDate}</span>
                                <span>·</span>
                                <span>{task.assignee}</span>
                                {subs.length > 0 && (
                                  <>
                                    <span>·</span>
                                    <span className="font-mono">
                                      Subtasks {doneSubs}/{subs.length}
                                    </span>
                                  </>
                                )}
                              </div>
                              {subs.length > 0 && (
                                <div className="pl-7 pt-1 flex flex-wrap gap-2">
                                  {subs.map((s) => (
                                    <button
                                      key={s.id}
                                      type="button"
                                      onClick={() => handleToggleSubtask(task.id, s.id)}
                                      className={`text-[11px] rounded-md px-2 py-0.5 border ${
                                        s.done
                                          ? 'bg-stone-100 border-stone-200 text-stone-400 line-through'
                                          : 'bg-[#FAF9F6] border-stone-200 text-stone-700'
                                      }`}
                                    >
                                      {s.title}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="pl-7 sm:pl-0 flex items-center gap-2 shrink-0">
                              <span className="rounded-lg bg-[#FAF9F6] border border-stone-200 px-2.5 py-1 text-xs font-medium">
                                {task.priority}
                              </span>
                              <span className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium">
                                {task.status}
                              </span>
                              <button
                                type="button"
                                onClick={() => setTaskModal({ open: true, task, defaultStatus: task.status })}
                                aria-label="Edit task"
                                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"
                              >
                                <Icon name="edit" className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTask(task.id)}
                                aria-label="Delete task"
                                className="rounded-lg p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                              >
                                <Icon name="trash" className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  4. KANBAN BOARD (INTERACTION 3: FLIP DRAG-AND-DROP)
              -------------------------------------------------------------- */}
              {activeModule === 'kanban' && (
                <div className="space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold">Kanban Board</h1>
                      <p className="text-xs sm:text-sm text-stone-500">
                        Drag cards across stages or use stage buttons for smooth FLIP spring transitions.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
                    {COLUMNS.map((col) => {
                      const colTasks = state.tasks.filter((t) => t.status === col);
                      const isOver = dragOverCol === col;
                      return (
                        <div
                          key={col}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverCol !== col) setDragOverCol(col);
                          }}
                          onDragLeave={() => {
                            if (dragOverCol === col) setDragOverCol(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
                            if (id) handleMoveTask(id, col);
                            setDraggedTaskId(null);
                            setDragOverCol(null);
                          }}
                          style={{
                            borderColor: isOver ? accentHex : '#E7E5E4',
                            backgroundColor: isOver ? `${accentHex}08` : '#FFFFFF',
                          }}
                          className="rounded-2xl border p-3.5 min-h-[320px] transition-colors"
                        >
                          <div className="flex items-center justify-between mb-3 px-1">
                            <div className="flex items-center gap-2">
                              <h2 className="font-display text-sm font-bold">{col}</h2>
                              <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-xs font-mono text-stone-600">
                                {colTasks.length}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTaskModal({ open: true, task: null, defaultStatus: col })}
                              className="rounded-lg p-1 text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                              title={`Add task to ${col}`}
                            >
                              <Icon name="plus" className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="space-y-2.5">
                            {colTasks.map((task) => {
                              const colIdx = COLUMNS.indexOf(col);
                              return (
                                <motion.div
                                  key={task.id}
                                  layout
                                  layoutId={`kanban-card-${task.id}`}
                                  transition={SPRING_SNAPPY}
                                  draggable
                                  onDragStart={(e) => {
                                    setDraggedTaskId(task.id);
                                    if (e.dataTransfer) e.dataTransfer.setData('text/plain', task.id);
                                  }}
                                  onDragEnd={() => {
                                    setDraggedTaskId(null);
                                    setDragOverCol(null);
                                  }}
                                  whileHover={{ y: -2 }}
                                  className="rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] hover:bg-white p-3.5 shadow-[0_1px_4px_rgba(28,25,23,0.04)] cursor-grab active:cursor-grabbing"
                                >
                                  <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                                    <span className="font-mono">{task.dueDate}</span>
                                    <span className="font-medium text-stone-700">{task.priority}</span>
                                  </div>
                                  <div className="mt-1.5 text-sm font-semibold text-[#1C1917] leading-snug">
                                    {task.title}
                                  </div>
                                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70">
                                    <span className="text-xs text-stone-500 truncate">{task.assignee}</span>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        disabled={colIdx === 0}
                                        onClick={() => handleMoveTask(task.id, COLUMNS[colIdx - 1])}
                                        aria-label="Move left"
                                        className="rounded-md border border-stone-200 bg-white p-1 text-stone-600 disabled:opacity-30 hover:bg-stone-50"
                                      >
                                        <Icon name="chevronLeft" className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        disabled={colIdx === COLUMNS.length - 1}
                                        onClick={() => handleMoveTask(task.id, COLUMNS[colIdx + 1])}
                                        aria-label="Move right"
                                        className="rounded-md border border-stone-200 bg-white p-1 text-stone-600 disabled:opacity-30 hover:bg-stone-50"
                                      >
                                        <Icon name="chevronRight" className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  5. CALENDAR (December 2026 Schedule View)
              -------------------------------------------------------------- */}
              {activeModule === 'calendar' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Calendar — December 2026</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Scheduled task deadlines and sprint checkpoints.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5">
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-xs font-mono text-stone-400 mb-2">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <div key={d} className="py-1">
                          {d}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                      {Array.from({ length: 31 }, (_, i) => {
                        const day = i + 1;
                        const dateStr = `2026-12-${String(day).padStart(2, '0')}`;
                        const dayTasks = state.tasks.filter((t) => t.dueDate === dateStr);
                        const isToday = day === 4;
                        return (
                          <div
                            key={day}
                            style={{ borderColor: isToday ? accentHex : '#E7E5E4' }}
                            className="min-h-[72px] sm:min-h-[92px] rounded-xl border bg-[#FAF9F6] p-1.5 sm:p-2 flex flex-col justify-between"
                          >
                            <span
                              className="text-xs font-mono font-semibold"
                              style={{ color: isToday ? accentHex : '#57534E' }}
                            >
                              {day}
                            </span>
                            <div className="space-y-1 mt-1">
                              {dayTasks.map((dt) => (
                                <div
                                  key={dt.id}
                                  style={{ backgroundColor: `${accentHex}18`, color: accentHex }}
                                  className="rounded px-1.5 py-0.5 text-[10px] font-medium truncate"
                                >
                                  {dt.title}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  6. GOALS & OKRs (Spring Sliders)
              -------------------------------------------------------------- */}
              {activeModule === 'goals' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Goals & OKRs</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Adjust key result milestones with spring-animated progress meters.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {state.goals.map((goal) => (
                      <div key={goal.id} className="rounded-2xl bg-white border border-[#E7E5E4] p-5 space-y-4">
                        <div>
                          <span className="text-[11px] font-mono uppercase text-stone-400">
                            {goal.quarter} · {goal.owner}
                          </span>
                          <h2 className="font-display text-base sm:text-lg font-bold mt-0.5">{goal.objective}</h2>
                        </div>

                        <div className="space-y-4">
                          {goal.keyResults.map((kr) => (
                            <div key={kr.id} className="rounded-xl bg-[#FAF9F6] border border-stone-100 p-3.5">
                              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-medium mb-2">
                                <span>{kr.title}</span>
                                <span className="font-mono font-semibold shrink-0">
                                  {kr.unit === 'INR' ? formatINR(kr.current) : `${kr.current}/${kr.target} ${kr.unit}`}
                                </span>
                              </div>
                              <SpringSlider
                                min={0}
                                max={kr.target}
                                value={kr.current}
                                accentHex={accentHex}
                                onChange={(val) => {
                                  setState((prev) => ({
                                    ...prev,
                                    goals: prev.goals.map((g) => {
                                      if (g.id !== goal.id) return g;
                                      return {
                                        ...g,
                                        keyResults: g.keyResults.map((item) =>
                                          item.id === kr.id ? { ...item, current: val } : item
                                        ),
                                      };
                                    }),
                                  }));
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  7. NOTES & DOCS
              -------------------------------------------------------------- */}
              {activeModule === 'docs' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold">Notes & Docs</h1>
                      <p className="text-xs sm:text-sm text-stone-500">Live workspace notes with automatic saving.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const created = {
                          id: `doc-${Date.now()}`,
                          title: 'Untitled Workspace Note',
                          tag: 'Draft',
                          updatedAt: 'Just now',
                          content: '# New Note

Write your plan, study summary, or project notes here.',
                        };
                        setState((prev) => ({ ...prev, docs: [created, ...prev.docs] }));
                        setActiveDocId(created.id);
                        pushToast('Created new workspace note.');
                      }}
                      style={{ backgroundColor: accentHex }}
                      className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold text-white"
                    >
                      + New Doc
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 space-y-2">
                      {state.docs.map((doc) => {
                        const selected = doc.id === activeDocId;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setActiveDocId(doc.id)}
                            style={{ borderColor: selected ? accentHex : '#E7E5E4' }}
                            className="w-full text-left rounded-xl bg-white border p-3.5 transition-colors"
                          >
                            <div className="text-sm font-semibold truncate">{doc.title}</div>
                            <div className="text-xs text-stone-400 mt-1 flex items-center justify-between">
                              <span>{doc.tag}</span>
                              <span>{doc.updatedAt}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5">
                      {(() => {
                        const currentDoc = state.docs.find((d) => d.id === activeDocId) || state.docs[0];
                        if (!currentDoc) return null;
                        return (
                          <div className="space-y-3">
                            <input
                              type="text"
                              value={currentDoc.title}
                              onChange={(e) =>
                                setState((prev) => ({
                                  ...prev,
                                  docs: prev.docs.map((d) =>
                                    d.id === currentDoc.id ? { ...d, title: e.target.value, updatedAt: 'Saved now' } : d
                                  ),
                                }))
                              }
                              className="w-full font-display text-lg font-bold border-b border-stone-100 pb-2 focus:outline-none"
                            />
                            <textarea
                              rows={11}
                              value={currentDoc.content}
                              onChange={(e) =>
                                setState((prev) => ({
                                  ...prev,
                                  docs: prev.docs.map((d) =>
                                    d.id === currentDoc.id
                                      ? { ...d, content: e.target.value, updatedAt: 'Saved now' }
                                      : d
                                  ),
                                }))
                              }
                              className="w-full rounded-xl bg-[#FAF9F6] border border-[#E7E5E4] p-3.5 text-sm font-mono leading-relaxed focus:bg-white focus:outline-none"
                            />
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  8. TEAM & ROLES
              -------------------------------------------------------------- */}
              {activeModule === 'team' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Team & Workload</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Collaborator roles, active focus states, and sprint capacity.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.team.map((member) => (
                      <div key={member.id} className="rounded-2xl bg-white border border-[#E7E5E4] p-5">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <h2 className="font-display text-base font-bold">{member.name}</h2>
                            <p className="text-xs text-stone-500">{member.role}</p>
                          </div>
                          <span
                            className="rounded-full px-2.5 py-1 text-xs font-medium"
                            style={{ backgroundColor: `${accentHex}14`, color: accentHex }}
                          >
                            {member.status}
                          </span>
                        </div>
                        <div className="mt-4">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-stone-500">Sprint Capacity</span>
                            <span className="font-mono font-semibold">{member.load}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${member.load}%`, backgroundColor: accentHex }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  9. ANALYTICS
              -------------------------------------------------------------- */}
              {activeModule === 'analytics' && (
                <div className="space-y-5">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Analytics</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Task distribution across stages and project budget breakdown.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-white border border-[#E7E5E4] p-5">
                      <h2 className="font-display text-base font-bold mb-4">Tasks by Stage</h2>
                      <div className="space-y-3.5">
                        {COLUMNS.map((col) => {
                          const count = state.tasks.filter((t) => t.status === col).length;
                          const pct = state.tasks.length ? Math.round((count / state.tasks.length) * 100) : 0;
                          return (
                            <div key={col}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-medium">{col}</span>
                                <span className="font-mono">
                                  {count} ({pct}%)
                                </span>
                              </div>
                              <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${pct}%` }}
                                  transition={SPRING_SNAPPY}
                                  className="h-full rounded-full"
                                  style={{ backgroundColor: accentHex }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white border border-[#E7E5E4] p-5">
                      <h2 className="font-display text-base font-bold mb-4">Project Budgets (INR)</h2>
                      <div className="space-y-3.5">
                        {state.projects.map((p) => {
                          const pct = totalBudgetINR ? Math.round((p.budgetINR / totalBudgetINR) * 100) : 0;
                          return (
                            <div key={p.id}>
                              <div className="flex justify-between text-xs mb-1">
                                <span className="font-medium truncate pr-2">{p.name}</span>
                                <span className="font-mono shrink-0">{formatINR(p.budgetINR)}</span>
                              </div>
                              <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${pct}%` }}
                                  transition={SPRING_SNAPPY}
                                  className="h-full rounded-full"
                                  style={{ backgroundColor: accentHex }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  10. AI ASSISTANT
              -------------------------------------------------------------- */}
              {activeModule === 'ai' && (
                <div className="space-y-4 max-w-3xl">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Taskora AI Assistant</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Summarize progress, plan sprints, or type <code className="font-mono">create task: ...</code>
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] p-4 sm:p-5 space-y-4">
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {aiMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`rounded-xl p-3.5 text-sm leading-relaxed ${
                            msg.role === 'user'
                              ? 'bg-[#1C1917] text-white ml-auto max-w-[85%]'
                              : 'bg-[#FAF9F6] border border-stone-200/80 text-stone-800 max-w-[90%]'
                          }`}
                        >
                          {msg.text}
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const prompt = aiPrompt.trim();
                        if (!prompt) return;
                        const userMsg = { id: `u-${Date.now()}`, role: 'user', text: prompt };

                        let replyText = `You currently have ${state.tasks.length} tasks (${completedTasksCount} Done) across ${state.projects.length} projects with a combined budget of ${formatINR(totalBudgetINR)}.`;
                        if (prompt.toLowerCase().startsWith('create task:')) {
                          const titlePart = prompt.slice('create task:'.length).trim();
                          if (titlePart.length >= 3) {
                            const createdTask = {
                              id: `tsk-${Date.now()}`,
                              title: titlePart,
                              projectId: state.projects[0]?.id || 'prj-1',
                              status: 'Backlog',
                              priority: 'High',
                              dueDate: '2026-12-10',
                              assignee: state.user.name,
                              tags: ['AI'],
                              subtasks: [],
                            };
                            setState((prev) => ({ ...prev, tasks: [createdTask, ...prev.tasks] }));
                            replyText = `Added "${titlePart}" to your Backlog.`;
                            pushToast(`AI created task "${titlePart}"`);
                          }
                        }

                        const botMsg = { id: `b-${Date.now() + 1}`, role: 'assistant', text: replyText };
                        setAiMessages((prev) => [...prev, userMsg, botMsg]);
                        setAiPrompt('');
                      }}
                      className="flex gap-2 pt-2 border-t border-stone-100"
                    >
                      <input
                        type="text"
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Ask for a sprint summary or type: create task: Revise organic named reactions"
                        className="flex-1 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2.5 text-sm focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        style={{ backgroundColor: accentHex }}
                        className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white inline-flex items-center gap-1.5"
                      >
                        <Icon name="send" className="w-4 h-4" />
                        <span>Send</span>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  11. NOTIFICATIONS
              -------------------------------------------------------------- */}
              {activeModule === 'notifications' && (
                <div className="space-y-4 max-w-3xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="font-display text-xl sm:text-2xl font-bold">Notifications</h1>
                      <p className="text-xs sm:text-sm text-stone-500">Workspace updates and reminders.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
                        }))
                      }
                      className="rounded-xl border border-[#E7E5E4] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-50"
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] divide-y divide-stone-100">
                    {state.notifications.map((ntf) => (
                      <div key={ntf.id} className="p-4 flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            {ntf.unread && (
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accentHex }} />
                            )}
                            <span className="text-sm font-semibold">{ntf.title}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-stone-600 mt-1">{ntf.detail}</p>
                        </div>
                        <span className="text-xs font-mono text-stone-400 shrink-0">{ntf.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* --------------------------------------------------------------
                  12. SETTINGS (User-Selectable Accent + Export/Import + Reset)
              -------------------------------------------------------------- */}
              {activeModule === 'settings' && (
                <div className="space-y-6 max-w-3xl">
                  <div>
                    <h1 className="font-display text-xl sm:text-2xl font-bold">Settings</h1>
                    <p className="text-xs sm:text-sm text-stone-500">
                      Customize your accent color, spring preferences, and data backup.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] p-5 space-y-4">
                    <h2 className="font-display text-base font-bold">Accent Color</h2>
                    <div className="flex flex-wrap gap-2.5">
                      {ACCENT_PRESETS.map((preset) => {
                        const selected = accentHex.toLowerCase() === preset.hex.toLowerCase();
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            onClick={() => {
                              setState((prev) => ({ ...prev, accentHex: preset.hex }));
                              pushToast(`Accent updated to ${preset.name}`);
                            }}
                            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                              selected ? 'border-stone-900 bg-stone-50' : 'border-[#E7E5E4] bg-white'
                            }`}
                          >
                            <span className="h-4 w-4 rounded-full" style={{ backgroundColor: preset.hex }} />
                            <span>{preset.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-3 pt-1">
                      <label className="text-xs font-medium text-stone-600">Custom Hex:</label>
                      <input
                        type="color"
                        value={accentHex}
                        onChange={(e) => setState((prev) => ({ ...prev, accentHex: e.target.value }))}
                        className="h-8 w-12 rounded cursor-pointer border border-stone-200 bg-transparent"
                      />
                      <span className="text-xs font-mono text-stone-500">{accentHex}</span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white border border-[#E7E5E4] p-5 space-y-4">
                    <h2 className="font-display text-base font-bold">Workspace Controls</h2>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-sm font-medium">Auto-save workspace changes</div>
                        <div className="text-xs text-stone-500">Persist updates automatically to browser storage</div>
                      </div>
                      <SpringSwitch
                        checked={!!state.settings?.autoSave}
                        accentHex={accentHex}
                        label="Toggle auto-save"
                        onChange={(val) =>
                          setState((prev) => ({ ...prev, settings: { ...prev.settings, autoSave: val } }))
                        }
                      />
                    </div>

                    <div className="pt-3 border-t border-stone-100 flex flex-wrap gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = 'taskora-workspace-backup.json';
                          a.click();
                          URL.revokeObjectURL(url);
                          pushToast('Exported JSON workspace backup.');
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#E7E5E4] bg-[#FAF9F6] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-stone-100"
                      >
                        <Icon name="download" className="w-4 h-4" />
                        <span>Export JSON</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          localStorage.removeItem(STORAGE_KEY);
                          setState({
                            user: INITIAL_USER,
                            accentHex: '#3B82F6',
                            activeModule: 'dashboard',
                            projects: INITIAL_PROJECTS,
                            tasks: INITIAL_TASKS,
                            goals: INITIAL_GOALS,
                            docs: INITIAL_DOCS,
                            team: INITIAL_TEAM,
                            notifications: INITIAL_NOTIFICATIONS,
                            settings: { compactMode: false, keyboardHints: true, autoSave: true },
                          });
                          pushToast('Reset workspace to default sample data.');
                        }}
                        className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-rose-100"
                      >
                        <Icon name="trash" className="w-4 h-4" />
                        <span>Reset Demo Data</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* ====================================================================
          MOBILE / TABLET BOTTOM QUICK BAR (< 1024px)
      ==================================================================== */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E7E5E4] px-2 py-1.5 flex items-center justify-around">
        {[
          { id: 'dashboard', label: 'Home' },
          { id: 'kanban', label: 'Kanban' },
          { id: 'tasks', label: 'Tasks' },
          { id: 'projects', label: 'Projects' },
          { id: 'settings', label: 'Settings' },
        ].map((item) => {
          const active = activeModule === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModule(item.id)}
              style={{ color: active ? accentHex : '#57534E' }}
              className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-medium"
            >
              <Icon name={item.id} className="w-4 h-4" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ====================================================================
          MODALS, COMMAND PALETTE & STACKED TOASTS
      ==================================================================== */}
      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        modules={MODULES}
        tasks={state.tasks}
        projects={state.projects}
        onSelectModule={setActiveModule}
        onOpenNewTask={(defaultStatus = 'Backlog') => setTaskModal({ open: true, task: null, defaultStatus })}
        onMoveTask={handleMoveTask}
        accentHex={accentHex}
      />

      <TaskModal
        open={taskModal.open}
        initialTask={taskModal.task}
        defaultStatus={taskModal.defaultStatus}
        projects={state.projects}
        accentHex={accentHex}
        onClose={() => setTaskModal({ open: false, task: null, defaultStatus: 'Backlog' })}
        onSave={handleSaveTask}
      />

      <StackedToasts toasts={toasts} onDismiss={dismissToast} accentHex={accentHex} />
    </div>
  );
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF9F6] text-[#1C1917] flex items-center justify-center p-6">
          <div className="max-w-md rounded-2xl bg-white border border-[#E7E5E4] p-6 space-y-3">
            <h1 className="font-display text-lg font-bold">Taskora Recovery Mode</h1>
            <p className="text-xs text-stone-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(STORAGE_KEY);
                this.setState({ hasError: false, message: '' });
              }}
              className="rounded-xl bg-[#3B82F6] text-white px-4 py-2 text-xs font-semibold"
            >
              Reset & Reload Workspace
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <TaskoraWorkspace />
    </ErrorBoundary>
  );
}
