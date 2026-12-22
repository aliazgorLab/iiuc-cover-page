import React, { useEffect, useState } from 'react';
import CoverSheet from './CoverSheet';
import { useInView, usePrefersReducedMotion } from './useInView';

const STEP_MS = 4200;

const STEPS = [
  {
    title: 'Choose a format',
    desc: 'Assignment, lab report, lab index, project or proposal — start from the page your course asks for.',
  },
  {
    title: 'Add your details',
    desc: 'Search the course list and faculty directory instead of typing names. Signed-in students skip their own details entirely.',
  },
  {
    title: 'Download and print',
    desc: 'Export a print-ready PDF or a high-resolution JPG to share. Exactly A4, no margins to fix.',
  },
];

const baseSheet = {
  title: 'ASSIGNMENT',
  course: [
    { id: 'code', label: 'COURSE CODE', value: 'CSE-2321' },
    { id: 'ctitle', label: 'COURSE TITLE', value: 'Data Structures' },
  ],
  student: [
    { id: 'name', label: 'NAME', value: 'Md. Ali Azgor' },
    { id: 'sid', label: 'ID NO', value: 'C233093' },
    { id: 'dept', label: 'DEPARTMENT', value: 'CSE' },
  ],
};

const Stage = ({ step }) => {
  // Step 0 — three formats, one selected
  if (step === 0) {
    return (
      <div className="relative w-full h-full flex items-center justify-center gap-4 sm:gap-6 px-6">
        {['LAB REPORT', 'ASSIGNMENT', 'LAB INDEX'].map((t, i) => (
          <div
            key={t}
            className={`transition-all duration-500 ${i === 1 ? 'w-[42%] z-10' : 'w-[30%] opacity-60'}`}
          >
            <div className={`rounded-[2px] ${i === 1 ? 'ring-2 ring-[#006A4E] ring-offset-4 ring-offset-slate-50' : ''}`}>
              <CoverSheet variant={t === 'LAB INDEX' ? 'labIndex' : 'assignment'} title={t} />
            </div>
            <div className={`mt-4 text-center lv2-mono text-[10px] uppercase tracking-wider ${i === 1 ? 'text-[#006A4E]' : 'text-slate-400'}`}>
              {i === 1 ? 'Selected' : t.toLowerCase()}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Step 1 — faculty search feeding the teacher box
  if (step === 1) {
    return (
      <div className="relative w-full h-full flex items-center justify-center px-6">
        <div className="w-[46%] max-w-[260px]">
          <CoverSheet
            {...baseSheet}
            teacher={{ name: 'Dr. Farhana Rahman', designation: 'Associate Professor,', dept: 'Dept. of CSE, IIUC' }}
            active="teacherName"
          />
        </div>
        <div className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-[240px] bg-white border border-slate-200 rounded-xl shadow-[0_16px_40px_-16px_rgba(15,23,42,0.3)] p-3.5">
          <div className="lv2-mono text-[10px] uppercase tracking-wider text-slate-400">Course teacher</div>
          <div className="mt-1.5 px-3 py-2 rounded-lg border border-[#006A4E] text-sm text-slate-900 font-medium">
            farhana<span className="inline-block w-px h-4 bg-[#006A4E] ml-0.5 align-middle" />
          </div>
          <ul className="mt-2 text-sm">
            <li className="px-3 py-2 rounded-lg bg-[#006A4E]/[0.07]">
              <div className="font-semibold text-slate-900">Dr. Farhana Rahman</div>
              <div className="text-xs text-slate-500">Associate Professor · CSE</div>
            </li>
            <li className="px-3 py-2">
              <div className="font-medium text-slate-600">Farhana Akter</div>
              <div className="text-xs text-slate-400">Lecturer · EEE</div>
            </li>
          </ul>
        </div>
      </div>
    );
  }

  // Step 2 — export
  return (
    <div className="relative w-full h-full flex items-center justify-center px-6">
      <div className="w-[46%] max-w-[260px]">
        <CoverSheet
          {...baseSheet}
          teacher={{ name: 'Dr. Farhana Rahman', designation: 'Associate Professor,', dept: 'Dept. of CSE, IIUC' }}
        />
      </div>
      <div className="absolute right-4 sm:right-8 bottom-8 w-[230px] space-y-2">
        {[
          ['PDF', 'Print-ready · A4', 'bg-[#006A4E] text-white'],
          ['JPG', 'High resolution · for sharing', 'bg-[#1a1a50] text-[#F3CF45]'],
        ].map(([k, v, c]) => (
          <div key={k} className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl px-3 py-2.5 shadow-[0_12px_30px_-14px_rgba(15,23,42,0.3)]">
            <span className={`text-[11px] font-bold px-2 py-1 rounded-md ${c}`}>{k}</span>
            <span className="text-xs font-medium text-slate-600">{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const Workflow = () => {
  const reduced = usePrefersReducedMotion();
  const [ref, visible] = useInView({ threshold: 0.35, once: false });
  const [headRef, headIn] = useInView();
  const [step, setStep] = useState(0);
  const [shown, setShown] = useState(0);
  const [cycle, setCycle] = useState(0);

  // Auto-advance while on screen.
  useEffect(() => {
    if (reduced || !visible) return undefined;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(t);
  }, [step, cycle, visible, reduced]);

  // Crossfade the stage when the step changes.
  useEffect(() => {
    if (step === shown) return undefined;
    const t = setTimeout(() => setShown(step), 300);
    return () => clearTimeout(t);
  }, [step, shown]);

  const fading = step !== shown;

  const select = (i) => {
    setStep(i);
    setCycle((c) => c + 1);
  };

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div ref={headRef} className={headIn ? 'is-in' : ''}>
          <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">03 — Process</div>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05] max-w-xl" style={{ '--d': '80ms' }}>
            From blank page to printed cover in three steps.
          </h2>
        </div>

        <div ref={ref} className="mt-14 grid lg:grid-cols-[0.9fr_1.1fr] gap-10 lg:gap-16 items-stretch">
          <ol className="flex flex-col justify-center">
            {STEPS.map((s, i) => {
              const isActive = i === step;
              return (
                <li key={s.title} className="border-t border-slate-200 first:border-t-0">
                  <button
                    type="button"
                    onClick={() => select(i)}
                    className="w-full text-left py-6 group"
                    aria-current={isActive ? 'step' : undefined}
                  >
                    <div className="flex items-baseline gap-5">
                      <span className={`lv2-mono text-xs transition-colors ${isActive ? 'text-[#006A4E]' : 'text-slate-400'}`}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <div className="flex-1">
                        <h3 className={`font-display font-bold text-xl sm:text-2xl tracking-tight transition-colors ${isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600'}`}>
                          {s.title}
                        </h3>
                        <div
                          className="grid transition-[grid-template-rows,opacity] duration-500"
                          style={{
                            gridTemplateRows: isActive ? '1fr' : '0fr',
                            opacity: isActive ? 1 : 0,
                            transitionTimingFunction: 'var(--lv2-ease)',
                          }}
                        >
                          <p className="overflow-hidden text-slate-600 leading-relaxed text-[15px] pt-2 max-w-md">{s.desc}</p>
                        </div>
                      </div>
                    </div>
                    <div
                      key={`${i}-${cycle}-${step}`}
                      className={`lv2-progress mt-5 ml-10 ${isActive && visible && !reduced ? 'is-running' : ''} ${i < step || (isActive && reduced) ? 'is-done' : ''}`}
                      style={{ '--dur': `${STEP_MS}ms` }}
                    >
                      <i />
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="relative lv2-paper rounded-2xl border border-slate-200 min-h-[380px] sm:min-h-[520px] overflow-hidden">
            <div className={`absolute inset-0 lv2-swap ${fading ? 'is-out' : ''}`}>
              <Stage step={shown} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Workflow;
