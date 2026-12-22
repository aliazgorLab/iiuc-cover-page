import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CoverSheet from './CoverSheet';
import { useInView } from './useInView';
import { useCoverStore } from '../../stores/useCoverStore';

const blankTeacher = { name: 'Course Teacher', designation: 'Designation,', dept: 'Dept. of CSE, IIUC' };
const studentRows = [
  { id: 'n', label: 'NAME', value: 'Student Name' },
  { id: 'i', label: 'ID NO', value: 'C2xxxxx' },
  { id: 's', label: 'SEMESTER', value: '—' },
];

const TEMPLATES = [
  {
    id: 'assignment',
    title: 'Assignment',
    desc: 'Course, teacher and student details on the standard single-page cover.',
    sheet: {
      title: 'ASSIGNMENT',
      course: [
        { id: 'c', label: 'COURSE CODE', value: 'CSE-1121' },
        { id: 't', label: 'COURSE TITLE', value: 'Computer Programming I' },
      ],
      teacher: blankTeacher,
      student: studentRows,
    },
  },
  {
    id: 'labReport',
    title: 'Lab Report',
    desc: 'Adds experiment number and name for every lab submission.',
    sheet: {
      title: 'LAB REPORT',
      course: [
        { id: 'c', label: 'COURSE CODE', value: 'CSE-1122' },
        { id: 'e', label: 'EXPERIMENT NO', value: '01' },
        { id: 'x', label: 'EXPERIMENT', value: 'Basic I/O' },
      ],
      teacher: blankTeacher,
      student: studentRows,
    },
  },
  {
    id: 'labIndex',
    title: 'Lab Index',
    desc: 'An experiment table with at least ten rows ready for marks.',
    sheet: {
      variant: 'labIndex',
      title: 'LAB INDEX',
      course: [{ id: 'c', label: 'COURSE CODE', value: 'CSE-1122' }],
      student: studentRows.slice(0, 2),
    },
  },
  {
    id: 'project',
    title: 'Project',
    desc: 'One cover for the whole group — up to six members.',
    sheet: {
      variant: 'project',
      title: 'PROJECT REPORT',
      course: [{ id: 'c', label: 'COURSE CODE', value: 'CSE-4800' }],
      teacher: { name: 'Supervisor', designation: 'Designation,', dept: 'Dept. of CSE, IIUC' },
      members: [
        { name: 'Member One', id: 'C22xxxx' },
        { name: 'Member Two', id: 'C22xxxx' },
        { name: 'Member Three', id: 'C22xxxx' },
      ],
    },
  },
  {
    id: 'proposal',
    title: 'Proposal',
    desc: 'Thesis or project proposals with an editable heading and supervisor.',
    sheet: {
      variant: 'proposal',
      title: 'THESIS PROPOSAL',
      course: [{ id: 't', label: 'TITLE', value: 'Proposed Research Topic' }],
      teacher: { name: 'Supervisor', designation: 'Designation,', dept: 'Dept. of CSE, IIUC' },
      members: [
        { name: 'Member One', id: 'C20xxxx' },
        { name: 'Member Two', id: 'C20xxxx' },
      ],
    },
  },
];

export const TemplateShelf = () => {
  const setActiveTab = useCoverStore((s) => s.setActiveTab);
  const [headRef, headIn] = useInView();
  const [gridRef, gridIn] = useInView({ threshold: 0.1 });

  return (
    <section className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28">
        <div ref={headRef} className={`grid lg:grid-cols-2 gap-6 items-end ${headIn ? 'is-in' : ''}`}>
          <div>
            <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">
              01 — Formats
            </div>
            <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
              Five formats.
              <br />
              One standard.
            </h2>
          </div>
          <p className="lv2-reveal text-slate-600 text-base sm:text-lg leading-relaxed lg:max-w-md lg:justify-self-end" style={{ '--d': '160ms' }}>
            Each template is a real A4 page, not a mock-up. What you see here is the layout you print.
          </p>
        </div>

        <div
          ref={gridRef}
          className={`mt-11 pt-3 -mx-5 px-5 scroll-px-5 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 md:mt-14 md:pt-0 md:mx-0 md:px-0 md:pb-0 md:overflow-visible md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-x-6 md:gap-y-12 [scrollbar-width:none] ${gridIn ? 'is-in' : ''}`}
        >
          {TEMPLATES.map((t, i) => (
            <Link
              key={t.id}
              to="/create"
              onClick={() => setActiveTab(t.id)}
              className="lv2-shelf-item lv2-reveal group block outline-none shrink-0 w-[62vw] max-w-[260px] snap-start md:w-auto md:max-w-none"
              style={{ '--d': `${i * 90}ms` }}
            >
              <div className="flex items-baseline justify-between mb-4">
                <span className="lv2-mono text-[11px] text-slate-400">{String(i + 1).padStart(2, '0')}</span>
                <span className="h-px flex-1 mx-3 bg-slate-200" />
              </div>
              <CoverSheet variant={t.sheet.variant || t.id} {...t.sheet} />
              <h3 className="mt-6 font-display font-bold text-lg text-slate-900 tracking-tight">{t.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{t.desc}</p>
              <span className="lv2-shelf-cta mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                Start
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TemplateShelf;
