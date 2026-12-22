import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useInView } from './useInView';

// Printer's colophon: the facts, set as a spec sheet rather than stat cards.
const SPECS = [
  ['Format', 'A4 portrait', '210 × 296 mm'],
  ['Output', 'Print-ready PDF', 'High-resolution JPG'],
  ['Templates', 'Assignment · Lab Report · Lab Index', 'Project · Proposal'],
  ['Cost', 'Free', 'Guest mode, no account needed'],
];

// 2 columns on mobile, 4 on desktop — hairlines between cells only.
const CELL_BORDERS = [
  '',
  'pl-6 border-l',
  'border-t lg:border-t-0 lg:pl-6 lg:border-l',
  'pl-6 border-l border-t lg:border-t-0',
];

export const Colophon = () => {
  const [ref, inView] = useInView({ threshold: 0.2 });

  return (
    <section ref={ref} className={`lv2-paper ${inView ? 'is-in' : ''}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28">
        <dl className="grid grid-cols-2 lg:grid-cols-4 border-t border-slate-900">
          {SPECS.map(([k, a, b], i) => (
            <div
              key={k}
              className={`lv2-reveal pt-5 pb-8 pr-6 border-slate-300 ${CELL_BORDERS[i]}`}
              style={{ '--d': `${i * 80}ms` }}
            >
              <dt className="lv2-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">{k}</dt>
              <dd className="mt-3 font-display font-bold text-slate-900 text-lg tracking-tight">{a}</dd>
              <dd className="mt-0.5 text-sm text-slate-500">{b}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 lg:mt-28 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
          <h2 className="lv2-reveal font-display font-extrabold text-slate-900 text-4xl sm:text-6xl lg:text-7xl tracking-[-0.04em] leading-[1.0]" style={{ '--d': '120ms' }}>
            Your next cover
            <br />
            takes a <span className="lv2-underline">minute.</span>
          </h2>
          <div className="lv2-reveal lg:justify-self-end flex flex-col items-start gap-4" style={{ '--d': '220ms' }}>
            <p className="text-slate-600 max-w-sm leading-relaxed">
              Spend the time on the assignment, not the page in front of it.
            </p>
            <Link to="/create" className="btn-iiuc-primary !px-7 !py-4 text-sm">
              Create a cover
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Colophon;
