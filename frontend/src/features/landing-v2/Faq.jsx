import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight } from 'lucide-react';
import { useInView } from './useInView';

const FAQS = [
  {
    q: 'Is it free?',
    a: 'Yes. Every template, the PDF export and the JPG export are free. Guest mode works without an account.',
  },
  {
    q: 'Do I need to sign in?',
    a: 'No. Signing in with your @ugrad.iiuc.ac.bd account only adds convenience: your academic profile fills itself in, and your covers are saved to your dashboard.',
  },
  {
    q: 'Will it print at the right size?',
    a: 'Covers are built on an exact A4 page. Print the PDF at 100% (“Actual size”) and turn off “Fit to page” in your printer settings.',
  },
  {
    q: 'My teacher is not in the list. What now?',
    a: 'Choose the external teacher option and type the name, designation and department yourself. It looks the same on the cover.',
  },
  {
    q: 'Can I add my assignment after the cover?',
    a: 'Yes. Attach your assignment as a PDF and download a single file — the cover first, your pages after it.',
  },
  {
    q: 'How does a class link work?',
    a: 'One person fills in the course, teacher and submission date, then shares the link. Classmates who open it only add their own name, ID and section.',
  },
];

export const Faq = () => {
  const [open, setOpen] = useState(0);
  const [ref, inView] = useInView({ threshold: 0.15 });

  return (
    <section ref={ref} className={`bg-white border-b border-slate-200 ${inView ? 'is-in' : ''}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-[0.8fr_1.2fr] gap-12 lg:gap-20">
        <div>
          <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">05 — Questions</div>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
            Before you ask.
          </h2>
          <p className="lv2-reveal mt-5 text-slate-600 leading-relaxed max-w-sm" style={{ '--d': '160ms' }}>
            Something missing — a department, a format, a teacher? Tell us and it gets added.
          </p>
          <Link
            to="/feedback"
            className="lv2-reveal lv2-link-arrow mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 hover:text-[#006A4E] transition-colors"
            style={{ '--d': '220ms' }}
          >
            Send feedback
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="border-t border-slate-200">
          {FAQS.map((f, i) => {
            const isOpen = open === i;
            const id = `lv2-faq-${i}`;
            return (
              <li key={f.q} className="lv2-reveal border-b border-slate-200" style={{ '--d': `${120 + i * 60}ms` }}>
                <button
                  type="button"
                  className={`w-full flex items-center justify-between gap-6 py-5 text-left ${isOpen ? 'is-open-btn' : ''}`}
                  aria-expanded={isOpen}
                  aria-controls={id}
                  onClick={() => setOpen(isOpen ? -1 : i)}
                >
                  <span className={`font-display font-bold text-lg tracking-tight transition-colors ${isOpen ? 'text-[#006A4E]' : 'text-slate-900'}`}>
                    {f.q}
                  </span>
                  <span className={`lv2-faq-icon shrink-0 h-8 w-8 rounded-full border grid place-items-center transition-colors ${isOpen ? 'border-[#006A4E] text-[#006A4E]' : 'border-slate-300 text-slate-500'}`}>
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                <div id={id} className={`lv2-faq-body ${isOpen ? 'is-open' : ''}`}>
                  <p className="overflow-hidden text-slate-600 leading-relaxed pr-14 pb-0">
                    <span className="block pb-6">{f.a}</span>
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default Faq;
