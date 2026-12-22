import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useUserStore } from '../../stores/useUserStore';
import { useAuthStore } from '../../stores/useAuthStore';
import { useInView, usePrefersReducedMotion } from '../landing-v2/useInView';
import { releaseVersion } from '../../config/release';
import WelcomeTour from '../../pages/WelcomeTour';
import crest from '../../Image/logo.png';

import { API_BASE_URL as API } from '../../config/apiConfig';

const FORMATS = [
  { slug: 'assignment', label: 'Assignment', desc: 'Course, teacher & student' },
  { slug: 'lab-report', label: 'Lab Report', desc: 'Experiment no. & name' },
  { slug: 'lab-index', label: 'Lab Index', desc: 'Ten-row experiment table' },
  { slug: 'project', label: 'Project', desc: 'Up to six members' },
  { slug: 'proposal', label: 'Proposal', desc: 'Thesis, paper or project' },
];

const TYPE_LABELS = {
  ASSIGNMENT: 'Assignment',
  LAB_REPORT: 'Lab Report',
  LAB_INDEX: 'Lab Index',
  PROJECT: 'Project',
  PROPOSAL: 'Proposal',
};

const typeLabel = (type) => {
  if (!type) return 'Cover';
  return TYPE_LABELS[type] || type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
};

const coverTitle = (data = {}) =>
  data.assignmentTitle || data.experimentName || data.projectTitle || data.proposalTitle || 'Untitled cover';

const openReleaseNotes = () => window.dispatchEvent(new CustomEvent('open-release-notes'));

// Counts up to `target` once `run` is true; jumps straight there when motion is reduced.
const useCountUp = (target, run, reduced) => {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || typeof target !== 'number') return undefined;
    if (reduced || target === 0) {
      const id = requestAnimationFrame(() => setValue(target));
      return () => cancelAnimationFrame(id);
    }
    const start = performance.now();
    const duration = Math.min(1200, 500 + target * 40);
    let id;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [target, run, reduced]);
  return value;
};

// Tiny page glyph so each format reads as a document, not an icon.
const PageGlyph = ({ table }) => (
  <span className="relative h-9 w-[26px] shrink-0 border border-slate-300 bg-white transition-colors duration-300 group-hover:border-[#006A4E]" aria-hidden="true">
    <span className="absolute left-1/2 top-1 h-1 w-1.5 -translate-x-1/2 rounded-sm bg-[#1a1a50]/70" />
    {table ? (
      <span
        className="absolute inset-x-1 top-3.5 bottom-1.5 border border-slate-300"
        style={{ backgroundImage: 'repeating-linear-gradient(to bottom, transparent 0 3px, #cbd5e1 3px 4px)' }}
      />
    ) : (
      <>
        <span className="absolute inset-x-1.5 top-3.5 h-px bg-slate-300" />
        <span className="absolute inset-x-1.5 top-5 h-px bg-slate-300" />
        <span className="absolute left-2 right-2 top-[26px] h-1.5 border border-slate-300" />
      </>
    )}
  </span>
);

const SectionLabel = ({ children, action }) => (
  <div className="flex items-center gap-3">
    <span className="lv2-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-500">{children}</span>
    <span className="h-px flex-1 bg-slate-200" />
    {action}
  </div>
);

export const StudentDashboard = () => {
  const { studentName, studentId, departmentName } = useUserStore();
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')));
  const [pageRef, inView] = useInView({ threshold: 0.05 });
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    fetch(`${API}/users/dashboard-stats`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data) setStats(json.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const displayName = studentName || user?.name || 'IIUC student';

  // Only real profile values — missing ones are shown as "Not set".
  const profileRows = [
    ['Student ID', studentId || user?.studentId],
    ['Department', departmentName || user?.department],
    ['Batch', user?.batch],
    ['Semester', user?.semester],
    ['Section', user?.section],
  ];
  const filled = profileRows.filter(([, v]) => v).length;
  const profileComplete = filled === profileRows.length;

  const totalCovers = useCountUp(stats?.totalCovers ?? 0, inView && !loading, reduced);
  const monthlyCovers = useCountUp(stats?.monthlyCovers ?? 0, inView && !loading, reduced);
  const topFormat = stats?.totalCovers ? typeLabel(stats?.favoriteTemplate) : '—';
  const recentActivity = stats?.recentActivity || [];

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div ref={pageRef} className={`space-y-10 ${inView ? 'is-in' : ''}`}>
      <WelcomeTour />

      {/* Greeting */}
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="lv2-mono lv2-reveal text-[10.5px] uppercase tracking-[0.16em] text-slate-400">
            Overview · {today}
          </p>
          <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-tight text-slate-900 sm:text-[2.6rem]">
            <span className="lv2-line-mask"><span style={{ '--d': '60ms' }}>Welcome back,</span></span>
            <span className="lv2-line-mask"><span style={{ '--d': '160ms' }} className="text-[#1a1a50]">{displayName}.</span></span>
          </h1>
          <p className="lv2-reveal mt-3 max-w-md text-sm leading-relaxed text-slate-500" style={{ '--d': '260ms' }}>
            Start a new cover or reopen one you made before.
          </p>
        </div>
        <div className="lv2-reveal flex shrink-0 items-center gap-4" style={{ '--d': '320ms' }}>
          <Link
            to="/create"
            className="group inline-flex items-center gap-2 rounded-full bg-[#1a1a50] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#006A4E]"
          >
            Create a cover
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <Link to="/dashboard/history" className="text-sm font-semibold text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">
            History
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_17.5rem]">
        <div className="min-w-0 space-y-10">
          {/* Numbers */}
          <section className="lv2-reveal" style={{ '--d': '380ms' }} aria-label="Your covers">
            <dl className="grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200">
              {[
                ['Covers saved', loading ? '—' : totalCovers],
                ['This month', loading ? '—' : monthlyCovers],
                ['Most used', loading ? '—' : topFormat],
              ].map(([label, value], i) => (
                <div key={label} className={`py-4 sm:py-5 ${i === 0 ? 'pr-3' : 'px-3 sm:px-5'}`}>
                  <dt className="lv2-mono text-[9.5px] uppercase tracking-[0.14em] text-slate-400 sm:text-[10.5px]">{label}</dt>
                  <dd className={`mt-1.5 font-extrabold tracking-tight text-slate-900 tabular-nums ${typeof value === 'number' ? 'text-3xl sm:text-4xl' : 'text-base leading-tight sm:text-xl'}`}>
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Start a cover */}
          <section className="lv2-reveal space-y-3" style={{ '--d': '440ms' }}>
            <SectionLabel>Start a cover</SectionLabel>
            <ul className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
              {FORMATS.map((f, i) => (
                <li key={f.slug}>
                  <Link
                    to={`/create?type=${f.slug}`}
                    className="group flex items-center gap-3.5 border-b border-slate-100 py-3 transition-colors hover:border-slate-300"
                  >
                    <span className="lv2-mono w-5 text-[10.5px] text-slate-300 transition-colors group-hover:text-[#006A4E]">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <PageGlyph table={f.slug === 'lab-index'} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-slate-900">{f.label}</span>
                      <span className="block truncate text-xs text-slate-500">{f.desc}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 -translate-x-1 text-slate-300 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:text-[#006A4E] group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Recent covers */}
          <section className="lv2-reveal space-y-3" style={{ '--d': '500ms' }}>
            <SectionLabel
              action={
                <Link to="/dashboard/history" className="text-xs font-semibold text-[#006A4E] underline-offset-4 hover:underline">
                  View all
                </Link>
              }
            >
              Recent covers
            </SectionLabel>

            {loading ? (
              <ul className="space-y-2" aria-hidden="true">
                {[0, 1, 2].map((n) => (
                  <li key={n} className="h-12 animate-pulse rounded-lg bg-slate-50" />
                ))}
              </ul>
            ) : recentActivity.length > 0 ? (
              <ul>
                {recentActivity.map((cov) => (
                  <li key={cov._id} className="flex items-center gap-4 border-b border-slate-100 py-3">
                    <span className="lv2-mono w-[5.5rem] shrink-0 text-[10px] uppercase tracking-[0.12em] text-[#006A4E]">
                      {typeLabel(cov.coverType)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-900">{coverTitle(cov.coverData)}</span>
                      <span className="block truncate text-xs text-slate-500">{cov.coverData?.courseCode || 'No course code'}</span>
                    </span>
                    <span className="lv2-mono shrink-0 text-[10.5px] text-slate-400">
                      {new Date(cov.createdAt).toLocaleDateString('en-GB')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center">
                <p className="text-sm font-semibold text-slate-800">No saved covers yet.</p>
                <p className="mt-1 text-xs text-slate-500">Covers you download while signed in will appear here.</p>
                <Link to="/create" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006A4E] underline-offset-4 hover:underline">
                  Make your first cover <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Student card */}
        <aside className="lv2-reveal space-y-5 lg:pt-1" style={{ '--d': '420ms' }}>
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="flex items-center gap-3 border-b border-slate-200 bg-[#fbfcfd] px-4 py-3">
              <img src={crest} alt="" className="h-8 w-auto" />
              <div className="min-w-0">
                <p className="lv2-mono text-[9.5px] uppercase tracking-[0.16em] text-slate-400">IIUC · Student card</p>
                <p className="truncate text-sm font-bold text-slate-900">{displayName}</p>
              </div>
            </div>
            <dl className="divide-y divide-dashed divide-slate-200 px-4">
              {profileRows.map(([label, value]) => (
                <div key={label} className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="lv2-mono shrink-0 text-[9.5px] uppercase tracking-[0.14em] text-slate-400">{label}</dt>
                  <dd className={`truncate text-right text-[13px] ${value ? 'font-semibold text-slate-900' : 'italic text-slate-400'}`}>
                    {value || 'Not set'}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="border-t border-slate-200 px-4 py-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  {profileComplete ? 'Fills in on every cover' : `${filled} of ${profileRows.length} filled`}
                </span>
                <Link to="/dashboard/profile" className="font-semibold text-[#006A4E] underline-offset-4 hover:underline">
                  {profileComplete ? 'Edit' : 'Complete'}
                </Link>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full origin-left rounded-full bg-[#006A4E] transition-transform duration-1000 ease-[cubic-bezier(0.2,0.7,0.2,1)]"
                  style={{ transform: `scaleX(${inView ? filled / profileRows.length : 0})`, transitionDelay: '600ms' }}
                />
              </div>
            </div>
          </div>

          <ul className="space-y-1 text-[13px]">
            <li>
              <button type="button" onClick={openReleaseNotes} className="group flex w-full items-center justify-between py-1.5 font-semibold text-slate-600 hover:text-slate-900">
                What&rsquo;s new in {releaseVersion}
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-[#006A4E]" />
              </button>
            </li>
            <li>
              <Link to="/dashboard/lab-index-history" className="group flex items-center justify-between py-1.5 font-semibold text-slate-600 hover:text-slate-900">
                Saved lab indexes
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-[#006A4E]" />
              </Link>
            </li>
            <li>
              <Link to="/feedback" className="group flex items-center justify-between py-1.5 font-semibold text-slate-600 hover:text-slate-900">
                Report a problem
                <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 transition-colors group-hover:text-[#006A4E]" />
              </Link>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
};

export default StudentDashboard;
