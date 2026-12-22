import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Maximize2, X } from 'lucide-react';
import '../landing-v2/landing-v2.css';
import { useInView } from '../landing-v2/useInView';
import { useTemplateStore } from '../../stores/useTemplateStore';
import { useCoverStore } from '../../stores/useCoverStore';
import AssignmentCover from '../cover-generator/assignment/AssignmentCover';
import LabReportCover from '../cover-generator/lab-report/LabReportCover';
import LabIndexCover from '../cover-generator/lab-index/LabIndexCover';
import ProposalCover from '../cover-generator/proposal/ProposalCover';
import ProjectCover from '../../components/covers/ProjectCover';
import ScaledA4 from './ScaledA4';

const TYPE_META = {
  ASSIGNMENT: {
    tab: 'assignment',
    slug: 'assignment',
    label: 'Assignment',
    bestFor: 'Theory course assignments and home tasks.',
    fields: ['Course code & title', 'Course teacher, designation, department', 'Your name, ID, semester, section, department', 'Date of submission'],
    extras: ['Class link', 'Alternate designs'],
  },
  LAB_REPORT: {
    tab: 'labReport',
    slug: 'lab-report',
    label: 'Lab Report',
    bestFor: 'One report per lab experiment.',
    fields: ['Course code & title', 'Experiment number & name', 'Date of experiment (optional)', 'Course teacher and your details'],
    extras: ['Class link'],
  },
  LAB_INDEX: {
    tab: 'labIndex',
    slug: 'lab-index',
    label: 'Lab Index',
    bestFor: 'The index page at the front of your lab file.',
    fields: ['Course code & title', 'Experiment table: no., date, name, page, mark, signature', 'At least ten rows, padded automatically', 'Your name, ID and section'],
    extras: [],
  },
  PROJECT: {
    tab: 'project',
    slug: 'project',
    label: 'Project',
    bestFor: 'Group project reports.',
    fields: ['Project title', 'Course code & title', 'Supervisor details', 'Up to six members with IDs'],
    extras: [],
  },
  PROPOSAL: {
    tab: 'proposal',
    slug: 'proposal',
    label: 'Proposal',
    bestFor: 'Thesis, paper or project proposals.',
    fields: ['Editable heading (thesis / paper / project proposal)', 'Proposal title', 'Supervisor details', 'Team members with IDs'],
    extras: [],
  },
};

const sample = {
  assignmentTitle: 'Stack and Queue Applications',
  courseCode: 'CSE-2321',
  courseTitle: 'Data Structures',
  teacherName: 'Dr. Farhana Rahman',
  teacherDesignation: 'Associate Professor',
  teacherDept: 'Dept. of CSE, IIUC',
  studentName: 'Md. Ali Azgor',
  studentId: 'C233093',
  section: '3CM',
  semester: '3rd',
  studentDept: 'CSE',
  submissionDate: '2027-01-12',
  experimentNo: '04',
  experimentName: 'Binary Search Tree',
  experiments: [
    { no: '1', date: '2026-11-03', name: 'Array operations', page: '01-04', mark: '', dateSub: '', sign: '' },
    { no: '2', date: '2026-11-10', name: 'Linked list', page: '05-09', mark: '', dateSub: '', sign: '' },
    { no: '3', date: '2026-11-17', name: 'Stack and queue', page: '10-13', mark: '', dateSub: '', sign: '' },
  ],
};

const renderCover = (type) => {
  switch (type) {
    case 'LAB_REPORT':
      return <LabReportCover data={{ ...sample, courseCode: 'CSE-2322', courseTitle: 'Data Structures Lab' }} />;
    case 'LAB_INDEX':
      return <LabIndexCover data={{ ...sample, courseCode: 'CSE-2322', courseTitle: 'Data Structures Lab' }} />;
    case 'PROJECT':
      return (
        <ProjectCover
          projectTitle="Campus Event Management System"
          courseCode="CSE-4800"
          courseTitle="Project/Thesis"
          teacherName={sample.teacherName}
          teacherDesignation={sample.teacherDesignation}
          teacherDept={sample.teacherDept}
          groupMembers={[
            { name: 'Md. Ali Azgor', id: 'C233093' },
            { name: 'Team member', id: 'C23xxxx' },
            { name: 'Team member', id: 'C23xxxx' },
          ]}
          date={sample.submissionDate}
          departmentName="Dept. of Computer Science & Engineering"
        />
      );
    case 'PROPOSAL':
      return (
        <ProposalCover
          data={{
            ...sample,
            proposalType: 'Thesis Proposal',
            proposalTitle: 'Detecting Plagiarism in Bangla Academic Writing',
            proposalMembers: [
              { name: 'Md. Ali Azgor', id: 'C233093' },
              { name: 'Team member', id: 'C23xxxx' },
            ],
          }}
        />
      );
    default:
      return <AssignmentCover data={sample} />;
  }
};

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'ASSIGNMENT', label: 'Assignment' },
  { id: 'LAB_REPORT', label: 'Lab Report' },
  { id: 'LAB_INDEX', label: 'Lab Index' },
  { id: 'PROJECT', label: 'Project' },
  { id: 'PROPOSAL', label: 'Proposal' },
];

/* ── One template row ─────────────────────────────────────── */
const TemplateRow = ({ tpl, index, onUse, onPreview }) => {
  const [ref, inView] = useInView({ threshold: 0.15 });
  const type = tpl.type?.toUpperCase();
  const meta = TYPE_META[type] || TYPE_META.ASSIGNMENT;

  return (
    <li ref={ref} className={`border-t border-slate-200 first:border-t-0 ${inView ? 'is-in' : ''}`}>
      <div className="grid @3xl:grid-cols-[minmax(0,300px)_1fr] gap-8 @3xl:gap-14 py-10 @3xl:py-14">
        {/* Preview */}
        <button
          type="button"
          onClick={() => onPreview(tpl)}
          className="lv2-reveal lv2-shelf-item group relative w-full max-w-[280px] @3xl:max-w-none mx-auto @3xl:mx-0 text-left"
          aria-label={`Preview ${tpl.name} at full size`}
        >
          <div className="lv2-sheet !aspect-auto !overflow-visible !bg-transparent !shadow-none">
            <ScaledA4 className="border border-slate-200 shadow-[0_1px_1px_rgba(15,23,42,0.04),0_8px_16px_-6px_rgba(15,23,42,0.08),0_28px_60px_-20px_rgba(15,23,42,0.22)] transition-shadow duration-500 group-hover:shadow-[0_14px_24px_-8px_rgba(15,23,42,0.14),0_40px_70px_-24px_rgba(0,106,78,0.35)]">
              {renderCover(type)}
            </ScaledA4>
          </div>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#1a1a50]/90 text-white px-3 py-1.5 text-[11px] font-semibold opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
            <Maximize2 className="h-3.5 w-3.5" />
            Full size
          </span>
        </button>

        {/* Details */}
        <div className="flex flex-col">
          <div className="lv2-reveal flex items-center gap-3" style={{ '--d': '80ms' }}>
            <span className="lv2-mono text-xs text-[#006A4E]">{String(index + 1).padStart(2, '0')}</span>
            <span className="h-px w-8 bg-slate-300" />
            <span className="lv2-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">{meta.label}</span>
          </div>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-slate-900 text-2xl @xl:text-3xl tracking-[-0.025em] leading-tight" style={{ '--d': '140ms' }}>
            {tpl.name}
          </h2>
          <p className="lv2-reveal mt-3 text-slate-600 leading-relaxed max-w-xl" style={{ '--d': '200ms' }}>
            {tpl.description}
          </p>

          <div className="lv2-reveal mt-7 grid @xl:grid-cols-[140px_1fr] gap-x-6 gap-y-2 max-w-2xl" style={{ '--d': '260ms' }}>
            <div className="lv2-mono text-[11px] uppercase tracking-[0.14em] text-slate-400 pt-1">Best for</div>
            <div className="text-slate-800 font-medium">{meta.bestFor}</div>
          </div>
          <div className="lv2-reveal mt-5 grid @xl:grid-cols-[140px_1fr] gap-x-6 gap-y-2 max-w-2xl" style={{ '--d': '300ms' }}>
            <div className="lv2-mono text-[11px] uppercase tracking-[0.14em] text-slate-400 pt-1">On the page</div>
            <ul className="text-slate-700 space-y-1.5">
              {meta.fields.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-[0.6em] h-px w-3 shrink-0 bg-[#006A4E]" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lv2-reveal mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" style={{ '--d': '360ms' }}>
            <button type="button" onClick={() => onUse(type)} className="btn-iiuc-primary !px-6 !py-3 text-sm">
              Use this template
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onPreview(tpl)}
              className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#006A4E] transition-colors"
            >
              View full size
              <ArrowRight className="h-4 w-4" />
            </button>
            {meta.extras.length > 0 && (
              <div className="flex flex-wrap gap-2 @3xl:ml-auto">
                {meta.extras.map((x) => (
                  <span key={x} className="lv2-mono text-[10px] uppercase tracking-wider text-[#1a1a50] bg-[#F3CF45]/30 px-2 py-1 rounded">
                    {x}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </li>
  );
};

/* ── Full-size preview ─────────────────────────────────────── */
const Lightbox = ({ tpl, onClose, onUse }) => {
  useEffect(() => {
    if (!tpl) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [tpl, onClose]);

  if (!tpl) return null;
  const type = tpl.type?.toUpperCase();

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1a1a50]/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`${tpl.name} preview`}
      onClick={onClose}
    >
      <div className="w-full max-w-[min(92vw,calc((100dvh-150px)*0.7096))]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-4 mb-3 text-white">
          <div className="min-w-0">
            <div className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-[#F3CF45]">A4 · 210 × 296 mm</div>
            <div className="font-display font-bold truncate">{tpl.name}</div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 h-9 w-9 grid place-items-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="Close preview"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <ScaledA4 className="shadow-2xl">{renderCover(type)}</ScaledA4>
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={() => onUse(type)} className="btn-iiuc-gold !px-6 !py-3 text-sm">
            Use this template
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Gallery ──────────────────────────────────────────────── */
export const TemplateGallery = ({ showHeader = true }) => {
  const navigate = useNavigate();
  const { templates, fetchTemplates, isLoading } = useTemplateStore();
  const setActiveTab = useCoverStore((s) => s.setActiveTab);
  const [filter, setFilter] = useState('ALL');
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    fetchTemplates();
  }, [fetchTemplates]);

  const visible = useMemo(
    () => templates.filter((t) => filter === 'ALL' || t.type?.toUpperCase() === filter),
    [templates, filter],
  );

  const counts = useMemo(() => {
    const c = { ALL: templates.length };
    templates.forEach((t) => {
      const k = t.type?.toUpperCase();
      c[k] = (c[k] || 0) + 1;
    });
    return c;
  }, [templates]);

  const handleUse = (type) => {
    const meta = TYPE_META[type] || TYPE_META.ASSIGNMENT;
    setActiveTab(meta.tab);
    navigate(`/create?type=${meta.slug}`);
  };

  return (
    <div className="lv2 @container w-full">
      {showHeader && (
        <div className="mb-8">
          <div className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">Templates</div>
          <h1 className="mt-2 font-display font-extrabold text-slate-900 text-3xl tracking-[-0.025em]">
            Pick the page your course asks for.
          </h1>
        </div>
      )}

      {/* Filter */}
      <div className="sticky top-16 z-20 -mx-5 px-5 py-3 bg-white/90 backdrop-blur border-b border-slate-200 @3xl:static @3xl:mx-0 @3xl:px-0 @3xl:bg-transparent @3xl:backdrop-blur-none">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="Filter templates">
          {FILTERS.filter((f) => f.id === 'ALL' || counts[f.id]).map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`shrink-0 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#1a1a50] border-[#1a1a50] text-white'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-400'
                }`}
              >
                {f.label}
                <span className={`lv2-mono text-[10px] ${active ? 'text-[#F3CF45]' : 'text-slate-400'}`}>{counts[f.id] || 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && templates.length === 0 ? (
        <div className="py-20 text-center text-slate-500">Loading templates…</div>
      ) : visible.length > 0 ? (
        <ol key={filter} className="mt-2">
          {visible.map((tpl, i) => (
            <TemplateRow key={tpl._id || tpl.slug} tpl={tpl} index={i} onUse={handleUse} onPreview={setPreview} />
          ))}
        </ol>
      ) : (
        <div className="py-20 text-center text-slate-500">No templates in this category yet.</div>
      )}

      <Lightbox tpl={preview} onClose={() => setPreview(null)} onUse={handleUse} />
    </div>
  );
};

export default TemplateGallery;
