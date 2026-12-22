import React from 'react';
import CoverSheet from './CoverSheet';
import { useInView } from './useInView';

const sampleCover = {
  title: 'ASSIGNMENT',
  course: [
    { id: 'c', label: 'COURSE CODE', value: 'CSE-2321' },
    { id: 't', label: 'COURSE TITLE', value: 'Data Structures' },
  ],
  teacher: { name: 'Dr. Farhana Rahman', designation: 'Associate Professor,', dept: 'Dept. of CSE, IIUC' },
  student: [
    { id: 'n', label: 'NAME', value: 'Md. Ali Azgor' },
    { id: 'i', label: 'ID NO', value: 'C233093' },
  ],
};

const Card = ({ className = '', eyebrow, title, body, children, delay = 0 }) => (
  <article className={`lv2-card lv2-reveal flex flex-col p-6 sm:p-7 ${className}`} style={{ '--d': `${delay}ms` }}>
    <div className="lv2-card-stage lv2-paper relative overflow-hidden flex-1 min-h-[220px]">{children}</div>
    <div className="mt-6">
      <div className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-[#006A4E]">{eyebrow}</div>
      <h3 className="mt-2 font-display font-bold text-xl text-slate-900 tracking-tight">{title}</h3>
      <p className="mt-2 text-[15px] text-slate-600 leading-relaxed max-w-lg">{body}</p>
    </div>
  </article>
);

/* Visual: cover + your PDF become one file */
const MergeVisual = () => (
  <div className="absolute inset-0 flex items-center justify-center gap-6 sm:gap-12 px-6">
    <div className="relative w-[44%] sm:w-[34%] max-w-[190px]">
      {[3, 2, 1].map((n) => (
        <div
          key={n}
          className="lv2-merge-page absolute inset-0 bg-white border border-slate-200 shadow-sm p-[8%]"
          style={{ '--x': `${n * 7}%`, '--y': `${n * -4}%`, '--r': `${n * 2}deg`, '--d': `${200 + n * 120}ms`, aspectRatio: '210 / 296' }}
        >
          <div className="space-y-[6%]">
            <div className="h-1.5 w-2/3 bg-slate-200 rounded" />
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-1 bg-slate-100 rounded" style={{ width: `${70 + ((i * 37) % 30)}%` }} />
            ))}
          </div>
        </div>
      ))}
      <CoverSheet {...sampleCover} className="relative z-10" />
    </div>

    <div className="hidden sm:flex flex-col gap-2.5 text-sm">
      {[
        ['Page 1', 'Cover page', 'bg-[#006A4E] text-white'],
        ['Page 2–9', 'assignment.pdf', 'bg-slate-100 text-slate-700'],
      ].map(([k, v, c]) => (
        <div key={k} className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-[0_10px_24px_-16px_rgba(15,23,42,0.35)]">
          <span className={`lv2-mono text-[10px] px-2 py-0.5 rounded ${c}`}>{k}</span>
          <span className="font-medium text-slate-700">{v}</span>
        </div>
      ))}
      <div className="mt-1 flex items-center gap-2 lv2-mono text-[11px] text-slate-500">
        <span className="h-px w-6 bg-slate-300" />
        one PDF, ready to submit
      </div>
    </div>
  </div>
);

/* Visual: CR shares a link, classmates add only themselves */
const ClassVisual = () => (
  <div className="absolute inset-0 p-5 flex flex-col justify-center">
    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-sm">
      <span className="h-2 w-2 rounded-full bg-[#006A4E]" />
      <span className="lv2-mono text-[12px] text-slate-700 truncate">…/c/cse2321-3am</span>
      <span className="ml-auto text-[11px] font-semibold text-[#006A4E]">Copied</span>
    </div>
    <div className="mt-3 text-[11px] lv2-mono uppercase tracking-wider text-slate-400">Shared with the class</div>
    <div className="mt-1.5 text-xs text-slate-600">CSE-2321 · Dr. Farhana Rahman · 12/01/2027</div>
    <ul className="lv2-stagger mt-3 space-y-1.5">
      <li className="flex items-center justify-between bg-white border border-[#006A4E]/30 rounded-md px-3 py-1.5 text-xs">
        <span className="font-semibold text-slate-900">
          Md. Ali Azgor <span className="ml-1 lv2-mono text-[10px] text-[#006A4E]">you</span>
        </span>
        <span className="lv2-mono text-slate-500">C233093</span>
      </li>
      {[1, 2].map((n) => (
        <li key={n} className="flex items-center justify-between bg-white/70 border border-dashed border-slate-200 rounded-md px-3 py-1.5 text-xs">
          <span className="text-slate-400">Classmate</span>
          <span className="lv2-mono text-slate-300">C23·····</span>
        </li>
      ))}
    </ul>
  </div>
);

/* Visual: faculty directory search */
const FacultyVisual = () => (
  <div className="absolute inset-0 p-5 flex flex-col justify-center">
    <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 shadow-sm">
      rahman<span className="inline-block w-px h-4 bg-[#006A4E] ml-0.5 align-middle" />
    </div>
    <ul className="lv2-stagger mt-2 bg-white border border-slate-200 rounded-lg overflow-hidden text-xs shadow-sm">
      <li className="px-3 py-2 bg-[#006A4E]/[0.07]">
        <div className="font-semibold text-slate-900">Dr. Farhana Rahman</div>
        <div className="text-slate-500">Associate Professor · Dept. of CSE, IIUC</div>
      </li>
      <li className="px-3 py-2 border-t border-slate-100">
        <div className="font-medium text-slate-700">Md. Habibur Rahman</div>
        <div className="text-slate-400">Lecturer · Dept. of EEE, IIUC</div>
      </li>
      <li className="px-3 py-2 border-t border-slate-100 text-[#006A4E] font-semibold">
        + External teacher — type manually
      </li>
    </ul>
  </div>
);

/* Visual: lab index pads to ten rows */
const LabIndexVisual = () => (
  <div className="absolute inset-0 p-5 flex items-center">
    <table className="w-full text-[11px] bg-white border border-slate-300 shadow-sm">
      <thead>
        <tr className="bg-slate-50 text-left">
          <th className="border border-slate-300 px-2 py-1 w-8 lv2-mono font-medium">#</th>
          <th className="border border-slate-300 px-2 py-1 font-semibold">Experiment</th>
          <th className="border border-slate-300 px-2 py-1 w-14 font-semibold">Mark</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: 7 }).map((_, i) => (
          <tr key={i} className={i >= 3 ? 'text-slate-300' : ''}>
            <td className="border border-slate-300 px-2 py-[3px] lv2-mono">{String(i + 1).padStart(2, '0')}</td>
            <td className="border border-slate-300 px-2 py-[3px] text-slate-700">{['Basic I/O', 'Conditionals', 'Loops'][i] || ''}</td>
            <td className="border border-slate-300 px-2 py-[3px]" />
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* Visual: saved cover history */
const HistoryVisual = () => (
  <ul className="lv2-stagger absolute inset-0 p-5 flex flex-col justify-center gap-2">
    {[
      ['Assignment', 'CSE-2321', 'Today'],
      ['Lab Report', 'CSE-2322', 'Mon'],
      ['Lab Index', 'CSE-2322', 'Last week'],
      ['Assignment', 'EEE-1121', 'Last week'],
    ].map(([t, c, d], i) => (
      <li key={i} className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs shadow-sm">
        <span className="h-7 w-5 border border-slate-300 bg-white shrink-0 relative">
          <span className="absolute inset-x-1 top-1 h-px bg-[#1a1a50]" />
        </span>
        <span className="font-semibold text-slate-800 whitespace-nowrap">{t}</span>
        <span className="lv2-mono text-slate-500 whitespace-nowrap hidden min-[400px]:inline">{c}</span>
        <span className="ml-auto text-slate-400 whitespace-nowrap">{d}</span>
      </li>
    ))}
  </ul>
);

export const DetailsBento = () => {
  const [headRef, headIn] = useInView();
  const [gridRef, gridIn] = useInView({ threshold: 0.08 });

  return (
    <section className="bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div ref={headRef} className={`grid lg:grid-cols-2 gap-6 items-end ${headIn ? 'is-in' : ''}`}>
          <div>
            <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">02 — Details</div>
            <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
              The small things that
              <br />
              save the night before.
            </h2>
          </div>
          <p className="lv2-reveal text-slate-600 text-base sm:text-lg leading-relaxed lg:max-w-md lg:justify-self-end" style={{ '--d': '160ms' }}>
            Beyond the cover itself — the parts of submitting work that usually cost you twenty minutes.
          </p>
        </div>

        <div ref={gridRef} className={`mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5 ${gridIn ? 'is-in' : ''}`}>
          <Card
            className="lg:col-span-4"
            eyebrow="PDF attachment"
            title="Your assignment, behind the cover."
            body="Attach the PDF you already wrote. Download one file with the cover as page one and your work after it — nothing to merge yourself."
          >
            <MergeVisual />
          </Card>
          <Card
            className="lg:col-span-2"
            delay={100}
            eyebrow="Class link"
            title="Fill it once for the whole class."
            body="The CR enters the course, teacher and date, then shares a link. Everyone else adds only their own name and ID."
          >
            <ClassVisual />
          </Card>
          <Card
            className="lg:col-span-2"
            delay={150}
            eyebrow="Faculty directory"
            title="Find your teacher, not their spelling."
            body="Search the IIUC faculty list for name, designation and department. Visiting faculty can be typed in manually."
          >
            <FacultyVisual />
          </Card>
          <Card
            className="lg:col-span-2"
            delay={200}
            eyebrow="Lab index"
            title="Ten rows, always."
            body="Add the experiments you have done. The table pads itself to at least ten rows so there is room for the rest of the semester."
          >
            <LabIndexVisual />
          </Card>
          <Card
            className="lg:col-span-2"
            delay={250}
            eyebrow="History"
            title="Every cover, kept."
            body="Signed-in students can search past covers and reopen any of them to edit — handy when only the experiment number changes."
          >
            <HistoryVisual />
          </Card>
        </div>
      </div>
    </section>
  );
};

export default DetailsBento;
