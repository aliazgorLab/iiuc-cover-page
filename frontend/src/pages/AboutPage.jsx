import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import '../features/landing-v2/landing-v2.css';
import { useInView } from '../features/landing-v2/useInView';
import { releaseVersion } from '../config/release';
import crest from '../Image/logo.png';

const DEVELOPER = {
  name: 'Md. Ali Azgor',
  role: 'Full Stack Developer',
  study: 'Computer Science & Engineering',
  university: 'International Islamic University Chittagong',
  image: '/developer.jpg',
  bio: [
    'I built IIUC Cover Page because every assignment at IIUC starts the same way: re-typing a cover in Word, hunting for the crest, fixing the margins again.',
    'I design, build and maintain the whole thing — the cover templates, the student accounts, the admin tools — and keep shipping improvements based on what students report.',
  ],
  links: [
    { label: 'LinkedIn', handle: 'in/ali-azgor', url: 'https://www.linkedin.com/in/ali-azgor/' },
    { label: 'Facebook', handle: 'ali.azgor.92317', url: 'https://www.facebook.com/ali.azgor.92317/' },
    { label: 'Instagram', handle: '@aliazgor_', url: 'https://www.instagram.com/aliazgor_/' },
    { label: 'Email', handle: 'ali.azgor0810@gmail.com', url: 'mailto:ali.azgor0810@gmail.com' },
  ],
};

const PRINCIPLES = [
  {
    title: 'Follow the format',
    body: 'The crest, the trilingual name plate and the campus border, placed on an exact A4 page. What you see on screen is what comes out of the printer.',
  },
  {
    title: 'Never ask twice',
    body: 'Your profile fills your details in. The faculty directory fills your teacher in. A class link fills the course in for everyone.',
  },
  {
    title: 'Free, without conditions',
    body: 'Every template and every export is free. You can make a cover as a guest — an account only saves you time.',
  },
];

// What the app actually runs on today.
const STACK = [
  ['Interface', 'React 19 · Vite · Tailwind CSS 4 · Zustand'],
  ['Accounts & data', 'Google sign-in · Firebase Authentication · Cloud Firestore'],
  ['API', 'Node.js · Express · MongoDB'],
  ['Documents', 'pdf-lib · jsPDF · html2canvas'],
  ['Hosting', 'Vercel'],
];

// Taken from the project history.
const TIMELINE = [
  ['Jan 2026', 'First release', 'Assignment covers with a live A4 preview and PDF export. Google sign-in follows the same month.'],
  ['Feb 2026', 'Lab Index', 'A multi-experiment table that pads itself to ten rows.'],
  ['Aug 2026', 'Version 2.0', 'The 2.0 platform release, with release notes inside the app.'],
  ['Sep 2026', 'Lab reports & announcements', 'Optional date of experiment on lab reports, and email announcements to students.'],
  ['Oct 2026', 'Moved to Firebase', 'Accounts and data move to Firebase, with security rules audited before release.'],
  ['Dec 2026', 'Proposals & class links', 'Proposal covers, six-member project covers, class share links, in-app feedback and a guided tour.'],
];

const Eyebrow = ({ children, className = '', light = false }) => (
  <div className={`lv2-mono text-[11px] uppercase tracking-[0.18em] ${light ? 'text-[#F3CF45]' : 'text-[#006A4E]'} ${className}`}>
    {children}
  </div>
);

/* Passport-size photo, pinned like on an application form */
const PassportPhoto = () => {
  const [failed, setFailed] = useState(false);
  return (
    <figure className="shrink-0 w-[92px] sm:w-[112px]">
      <div className="lv2-portrait overflow-hidden bg-[#1a1a50] aspect-[35/45] ring-1 ring-slate-300 ring-offset-4 ring-offset-white">
        {!failed ? (
          <img
            src={DEVELOPER.image}
            alt={`Portrait of ${DEVELOPER.name}`}
            onError={() => setFailed(true)}
            className="w-full h-full object-cover object-[50%_22%]"
          />
        ) : (
          <div className="w-full h-full grid place-items-center font-display font-extrabold text-2xl text-white">MA</div>
        )}
      </div>
      <figcaption className="mt-3 text-center lv2-mono text-[9px] uppercase tracking-wider text-slate-400">35 × 45 mm</figcaption>
    </figure>
  );
};

/* The developer credit, set like an IIUC cover page */
const CreditSheet = () => {
  const rows = [
    ['Name', DEVELOPER.name],
    ['Role', DEVELOPER.role],
    ['Department', 'CSE'],
    ['University', 'IIUC, Chattogram'],
    ['On the project', 'Since January 2026'],
    ['Current release', `v${releaseVersion}`],
  ];
  return (
    <div className="lv2-reveal relative bg-white p-2.5 sm:p-3 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_8px_16px_-6px_rgba(15,23,42,0.08),0_40px_80px_-30px_rgba(26,26,80,0.35)]" style={{ '--d': '160ms' }}>
      <div className="relative border-[3px] border-double border-[#1a1a50] px-5 py-6 sm:px-8 sm:py-8 overflow-hidden">
        <img src={crest} alt="" aria-hidden="true" className="pointer-events-none absolute right-[-12%] bottom-[-14%] w-[62%] opacity-[0.05]" />

        <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
          <div className="flex items-center gap-2.5">
            <img src={crest} alt="" aria-hidden="true" className="w-7 h-auto" />
            <span className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-slate-500">Developer credit</span>
          </div>
          <span className="lv2-mono text-[10px] text-slate-400">No. 001</span>
        </div>

        <div className="mt-6 flex items-start justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="font-display font-extrabold text-slate-900 text-sm tracking-[0.08em] underline underline-offset-4 decoration-2">
              PREPARED BY :
            </div>
            <div className="lv2-reveal mt-5" style={{ '--d': '320ms' }}>
              <div className="font-bold uppercase text-slate-500 text-[11px] tracking-wide">Name</div>
              <div className="mt-1 font-display font-extrabold text-slate-900 text-xl sm:text-2xl tracking-tight leading-tight">
                {DEVELOPER.name}
              </div>
            </div>
            <div className="lv2-reveal mt-4" style={{ '--d': '390ms' }}>
              <div className="font-bold uppercase text-slate-500 text-[11px] tracking-wide">Role</div>
              <div className="mt-1 font-semibold text-[#006A4E]">{DEVELOPER.role}</div>
            </div>
          </div>
          <PassportPhoto />
        </div>

        <dl className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
          {rows.slice(2).map(([k, v], i) => (
            <div
              key={k}
              className="lv2-reveal grid grid-cols-[120px_1fr] sm:grid-cols-[140px_1fr] gap-2 text-sm"
              style={{ '--d': `${460 + i * 70}ms` }}
            >
              <dt className="font-bold uppercase text-slate-500 text-[11px] sm:text-xs tracking-wide pt-[2px]">{k}</dt>
              <dd className="font-semibold text-slate-700 min-w-0">
                <span className="text-slate-400 mr-1">:</span>
                {v}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex items-end justify-between gap-6">
          <div className="lv2-reveal" style={{ '--d': '820ms' }}>
            <div className="text-[22px] leading-none text-[#1a1a50] italic" style={{ fontFamily: "'Times New Roman', Times, serif" }}>
              Ali Azgor
            </div>
            <div className="mt-2 w-40 border-t border-slate-400 pt-1.5 lv2-mono text-[9px] uppercase tracking-wider text-slate-400">
              Signature
            </div>
          </div>
          <div className="text-right lv2-mono text-[9px] uppercase tracking-wider text-slate-400 leading-relaxed">
            iiuccoverpage
            <br />
            .vercel.app
          </div>
        </div>
      </div>
    </div>
  );
};

export const AboutPage = () => {
  const [introRef, introIn] = useInView({ threshold: 0.1 });
  const [principlesRef, principlesIn] = useInView({ threshold: 0.15 });
  const [devRef, devIn] = useInView({ threshold: 0.15 });
  const [stackRef, stackIn] = useInView({ threshold: 0.15 });
  const [timeRef, timeIn] = useInView({ threshold: 0.1 });
  const [ctaRef, ctaIn] = useInView({ threshold: 0.2 });

  return (
    <div className="lv2 w-full bg-white">
      {/* ── Intro ─────────────────────────────────────────── */}
      <section ref={introRef} className={`lv2-paper border-b border-slate-200 ${introIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-28">
          <div className="lv2-reveal flex items-center gap-3">
            <span className="h-px w-10 bg-[#006A4E]" />
            <Eyebrow>About · IIUC Cover Page</Eyebrow>
          </div>
          <h1 className="mt-7 font-display font-extrabold text-slate-900 text-[2.15rem] leading-[1.06] min-[400px]:text-[2.4rem] sm:text-6xl lg:text-7xl tracking-[-0.035em] max-w-4xl">
            <span className="lv2-line-mask"><span style={{ '--d': '80ms' }}>A small tool for the page</span></span>
            <span className="lv2-line-mask">
              <span style={{ '--d': '170ms' }}>
                <span className="lv2-underline">every student</span> prints.
              </span>
            </span>
          </h1>
          <div className="mt-10 grid lg:grid-cols-2 gap-10 lg:gap-20 items-end">
            <p className="lv2-reveal text-lg sm:text-xl leading-relaxed text-slate-600 max-w-xl" style={{ '--d': '360ms' }}>
              IIUC Cover Page makes the cover for assignments, lab reports, lab indexes, projects and proposals —
              in the university&rsquo;s layout, at exact A4, in about a minute. It is built and run by an IIUC
              student, for IIUC students.
            </p>
            <dl className="lv2-reveal grid grid-cols-2 sm:grid-cols-4 border-t border-slate-300/70" style={{ '--d': '460ms' }}>
              {[
                ['2026', 'Started'],
                [`v${releaseVersion}`, 'Current release'],
                ['05', 'Cover formats'],
                ['Free', 'For everyone'],
              ].map(([k, v], i) => (
                <div key={v} className={`pt-4 pb-2 ${i % 2 === 1 || i > 1 ? 'sm:pl-5' : ''} ${i > 0 ? 'sm:border-l sm:border-slate-300/70' : ''} ${i % 2 === 1 ? 'pl-5 border-l border-slate-300/70' : ''}`}>
                  <dt className="font-display text-2xl font-extrabold tracking-tight text-slate-900">{k}</dt>
                  <dd className="mt-1 lv2-mono text-[11px] uppercase tracking-wider text-slate-500">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* ── Principles ────────────────────────────────────── */}
      <section ref={principlesRef} className={`bg-white border-b border-slate-200 ${principlesIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28">
          <Eyebrow className="lv2-reveal">01 — Principles</Eyebrow>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05] max-w-2xl" style={{ '--d': '80ms' }}>
            Three rules every feature has to follow.
          </h2>
          <ol className="mt-14 grid md:grid-cols-3 border-t border-slate-900">
            {PRINCIPLES.map((p, i) => (
              <li
                key={p.title}
                className={`lv2-reveal pt-6 pb-4 md:pr-8 ${i > 0 ? 'border-t md:border-t-0 md:border-l border-slate-300 md:pl-8' : ''}`}
                style={{ '--d': `${160 + i * 100}ms` }}
              >
                <span className="lv2-mono text-xs text-[#006A4E]">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-4 font-display font-bold text-2xl text-slate-900 tracking-tight">{p.title}</h3>
                <p className="mt-3 text-[15px] text-slate-600 leading-relaxed">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Developer ─────────────────────────────────────── */}
      <section ref={devRef} className={`bg-slate-50 border-b border-slate-200 ${devIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[1.1fr_0.9fr] gap-14 lg:gap-20 items-center">
          <div className="lg:order-1">
            <Eyebrow className="lv2-reveal">02 — Made by</Eyebrow>
            <h2 className="mt-4 font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]">
              <span className="lv2-line-mask"><span style={{ '--d': '80ms' }} className="text-slate-400">Designed and built by</span></span>
              <span className="lv2-line-mask"><span style={{ '--d': '160ms' }} className="text-slate-900">{DEVELOPER.name}.</span></span>
            </h2>
            <p className="lv2-reveal mt-4 text-slate-500" style={{ '--d': '240ms' }}>
              <span className="font-semibold text-[#006A4E]">{DEVELOPER.role}</span> · {DEVELOPER.study}, {DEVELOPER.university}
            </p>

            <div className="mt-8 space-y-4 max-w-xl">
              {DEVELOPER.bio.map((para, i) => (
                <p key={i} className="lv2-reveal text-[17px] leading-relaxed text-slate-700" style={{ '--d': `${320 + i * 80}ms` }}>
                  {para}
                </p>
              ))}
            </div>

            <ul className="lv2-reveal mt-10 border-t border-slate-300 max-w-xl" style={{ '--d': '480ms' }}>
              {DEVELOPER.links.map((l) => (
                <li key={l.label} className="border-b border-slate-300">
                  <a
                    href={l.url}
                    target={l.url.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noopener noreferrer"
                    className="lv2-row-link flex items-center gap-4 py-4 text-slate-900"
                  >
                    <span className="lv2-mono text-[11px] uppercase tracking-wider text-slate-500 w-24 shrink-0">{l.label}</span>
                    <span className="font-semibold truncate">{l.handle}</span>
                    <ArrowUpRight className="ml-auto h-4 w-4 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:order-2 w-full max-w-[480px] mx-auto lg:mx-0 lg:justify-self-end">
            <CreditSheet />
          </div>
        </div>
      </section>

      {/* ── Stack ─────────────────────────────────────────── */}
      <section ref={stackRef} className={`bg-white border-b border-slate-200 ${stackIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-20">
          <div>
            <Eyebrow className="lv2-reveal">03 — Built with</Eyebrow>
            <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
              What it runs on.
            </h2>
            <p className="lv2-reveal mt-5 text-slate-600 leading-relaxed max-w-sm" style={{ '--d': '160ms' }}>
              Covers are drawn in the browser and exported on your device — your document never has to leave it to become a PDF.
            </p>
          </div>
          <dl className="border-t border-slate-900">
            {STACK.map(([k, v], i) => (
              <div
                key={k}
                className="lv2-reveal grid sm:grid-cols-[180px_1fr] gap-1 sm:gap-6 py-5 border-b border-slate-200"
                style={{ '--d': `${120 + i * 70}ms` }}
              >
                <dt className="lv2-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 pt-1">{k}</dt>
                <dd className="font-display font-semibold text-lg text-slate-900 tracking-tight">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ── Timeline ──────────────────────────────────────── */}
      <section ref={timeRef} className={`bg-[#1a1a50] text-white ${timeIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
          <div>
            <Eyebrow light className="lv2-reveal">04 — Timeline</Eyebrow>
            <h2 className="lv2-reveal mt-4 font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
              One year,
              <br />
              <span className="text-slate-400">release by release.</span>
            </h2>
          </div>
          <ol className="relative pl-8">
            <span className="lv2-timeline-line absolute left-[5px] top-2 bottom-2 w-px bg-white/25" aria-hidden="true" />
            {TIMELINE.map(([date, title, body], i) => {
              const last = i === TIMELINE.length - 1;
              return (
                <li key={date} className="lv2-reveal relative pb-10 last:pb-0" style={{ '--d': `${200 + i * 110}ms` }}>
                  <span
                    className={`absolute -left-8 top-1.5 h-[11px] w-[11px] rounded-full border-2 ${last ? 'bg-[#F3CF45] border-[#F3CF45]' : 'bg-[#1a1a50] border-white/60'}`}
                    aria-hidden="true"
                  />
                  <div className={`lv2-mono text-[11px] uppercase tracking-[0.16em] ${last ? 'text-[#F3CF45]' : 'text-slate-400'}`}>{date}</div>
                  <h3 className="mt-1.5 font-display font-bold text-xl tracking-tight">{title}</h3>
                  <p className="mt-1.5 text-slate-300 leading-relaxed max-w-lg">{body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* ── Closing ───────────────────────────────────────── */}
      <section ref={ctaRef} className={`lv2-paper ${ctaIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
          <h2 className="lv2-reveal font-display font-extrabold text-slate-900 text-4xl sm:text-6xl tracking-[-0.04em] leading-[1.0]">
            Something to fix?
            <br />
            <span className="lv2-underline">Tell me.</span>
          </h2>
          <div className="lv2-reveal lg:justify-self-end flex flex-col items-start gap-5" style={{ '--d': '120ms' }}>
            <p className="text-slate-600 max-w-sm leading-relaxed">
              A missing department, a teacher not in the list, a layout that prints wrong — every report is read.
            </p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link to="/feedback" className="btn-iiuc-primary !px-6 !py-3.5 text-sm">
                Send feedback
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/create"
                className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#006A4E] transition-colors"
              >
                Create a cover
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
