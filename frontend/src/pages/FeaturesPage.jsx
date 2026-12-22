import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import '../features/landing-v2/landing-v2.css';
import { useInView } from '../features/landing-v2/useInView';

// Every item here maps to something the app does today.
const CHAPTERS = [
  {
    id: 'formats',
    title: 'Formats',
    intro: 'Five cover types, laid out on the university’s page and sized to exact A4.',
    items: [
      ['Five templates', 'Assignment, Lab Report, Lab Index, Project and Proposal covers.'],
      ['Two designs where it matters', 'Assignment and Proposal covers come in a classic and a second design. Switch any time — your details stay.'],
      ['Exact A4', 'Every page is 210 × 296 mm with the crest, trilingual name plate and campus border in place.'],
      ['Six-member projects', 'Group project covers fit up to six members on a single page.'],
    ],
  },
  {
    id: 'filling',
    title: 'Filling in',
    intro: 'Less typing, fewer spelling mistakes in a teacher’s name.',
    items: [
      ['Course search', 'Pick a course and its code and title fill in together.'],
      ['Faculty directory', 'Search IIUC teachers for name, designation and department. Visiting or external teachers can be typed in manually.'],
      ['Profile auto-fill', 'Signed-in students get their name, ID, department, semester and section filled in automatically.', 'Signed in'],
      ['Class links', 'One person fills the course, teacher and date, then shares a link. Classmates add only their own details.', 'Assignment · Lab Report'],
      ['Self-padding lab index', 'The experiment table always shows at least ten rows, ready for the rest of the semester.'],
      ['Optional experiment date', 'Lab reports can show the date the experiment was done — or leave it out.'],
    ],
  },
  {
    id: 'output',
    title: 'Output',
    intro: 'What you download is what you print.',
    items: [
      ['Print-ready PDF', 'A single A4 page rendered at high resolution, ready for the printer.'],
      ['High-resolution JPG', 'An image of the cover for sharing or uploading.'],
      ['Attach your work', 'Add your assignment as a PDF and download one file: the cover first, your pages after it.'],
      ['Day-first dates', 'Dates print as DD/MM/YYYY, the way they are written at IIUC.'],
    ],
  },
  {
    id: 'account',
    title: 'Account',
    intro: 'Optional. Everything above works without it.',
    items: [
      ['IIUC sign-in', 'Sign in with Google using your IIUC student email.', 'Signed in'],
      ['Draft auto-save', 'While you work, your draft is saved every 30 seconds and offered back if you leave mid-way.', 'Signed in'],
      ['Cover history', 'Search past covers and reopen any of them to edit.', 'Signed in'],
      ['Feedback & release notes', 'Report a problem from the feedback page, and see what changed from the bell in the navigation bar.'],
    ],
  },
];

const Chapter = ({ chapter, index }) => {
  const [ref, inView] = useInView({ threshold: 0.1 });
  return (
    <section id={chapter.id} ref={ref} className={`scroll-mt-24 border-t border-slate-900 ${inView ? 'is-in' : ''}`}>
      <div className="grid lg:grid-cols-[0.8fr_1.2fr] gap-8 lg:gap-16 pt-8 pb-16 lg:pb-24">
        <div>
          <div className="lv2-reveal lv2-mono text-xs text-[#006A4E]">{String(index + 1).padStart(2, '0')}</div>
          <h2 className="lv2-reveal mt-3 font-display font-extrabold text-slate-900 text-3xl sm:text-4xl tracking-[-0.03em]" style={{ '--d': '60ms' }}>
            {chapter.title}
          </h2>
          <p className="lv2-reveal mt-3 text-slate-600 leading-relaxed max-w-sm" style={{ '--d': '120ms' }}>
            {chapter.intro}
          </p>
        </div>
        <ul>
          {chapter.items.map(([title, body, tag], i) => (
            <li
              key={title}
              className="lv2-reveal grid sm:grid-cols-[200px_1fr] gap-x-8 gap-y-1.5 py-5 border-b border-slate-200 first:pt-0"
              style={{ '--d': `${120 + i * 60}ms` }}
            >
              <h3 className="font-display font-bold text-lg text-slate-900 tracking-tight">{title}</h3>
              <div>
                <p className="text-slate-600 leading-relaxed">{body}</p>
                {tag && (
                  <span className="mt-2 inline-block lv2-mono text-[10px] uppercase tracking-wider text-[#1a1a50] bg-[#F3CF45]/30 px-2 py-0.5 rounded">
                    {tag}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export const FeaturesPage = () => {
  const [heroRef, heroIn] = useInView({ threshold: 0.1 });
  const [ctaRef, ctaIn] = useInView({ threshold: 0.2 });
  const total = CHAPTERS.reduce((n, c) => n + c.items.length, 0);

  return (
    <div className="lv2 w-full bg-white">
      <section ref={heroRef} className={`lv2-paper border-b border-slate-200 ${heroIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-32 pb-14 lg:pt-40 lg:pb-20">
          <div className="lv2-reveal flex items-center gap-3">
            <span className="h-px w-10 bg-[#006A4E]" />
            <span className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">Features · {total} in total</span>
          </div>
          <h1 className="mt-7 font-display font-extrabold text-slate-900 text-[2.15rem] leading-[1.06] min-[400px]:text-[2.4rem] sm:text-6xl lg:text-[4.25rem] tracking-[-0.035em] max-w-4xl">
            <span className="lv2-line-mask"><span style={{ '--d': '80ms' }}>Everything the cover needs.</span></span>
            <span className="lv2-line-mask">
              <span style={{ '--d': '170ms' }} className="text-slate-400">Nothing it doesn&rsquo;t.</span>
            </span>
          </h1>

          {/* Chapter index */}
          <nav aria-label="Feature chapters" className="lv2-reveal mt-12 grid grid-cols-2 sm:grid-cols-4 border-t border-slate-300/70" style={{ '--d': '360ms' }}>
            {CHAPTERS.map((c, i) => (
              <a
                key={c.id}
                href={`#${c.id}`}
                className={`group pt-4 pb-1 pr-4 ${i % 2 === 1 ? 'pl-4 border-l border-slate-300/70' : ''} ${i === 2 ? 'sm:pl-4 sm:border-l sm:border-slate-300/70' : ''} ${i > 1 ? 'mt-4 sm:mt-0' : ''}`}
              >
                <span className="lv2-mono text-[11px] text-slate-400">{String(i + 1).padStart(2, '0')} · {c.items.length}</span>
                <span className="mt-1 flex items-center gap-2 font-display font-bold text-lg text-slate-900 group-hover:text-[#006A4E] transition-colors">
                  {c.title}
                  <ArrowRight className="h-4 w-4 rotate-90 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300" />
                </span>
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-16 lg:pt-24">
        {CHAPTERS.map((c, i) => (
          <Chapter key={c.id} chapter={c} index={i} />
        ))}
      </div>

      <section ref={ctaRef} className={`bg-[#1a1a50] text-white ${ctaIn ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
          <h2 className="lv2-reveal font-display font-extrabold text-4xl sm:text-6xl tracking-[-0.04em] leading-[1.0]">
            Try it on your
            <br />
            <span className="text-[#F3CF45]">next submission.</span>
          </h2>
          <div className="lv2-reveal lg:justify-self-end flex flex-col items-start gap-5" style={{ '--d': '120ms' }}>
            <p className="text-slate-300 max-w-sm leading-relaxed">No account needed. Sign in later if you want your details remembered.</p>
            <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link to="/create" className="btn-iiuc-gold !px-6 !py-3.5 text-sm">
                Create a cover
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/templates" className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white transition-colors">
                See the templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FeaturesPage;
