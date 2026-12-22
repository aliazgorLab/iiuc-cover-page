import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import {
  earlierChanges,
  releaseChanges,
  releaseDate,
  releaseSeenKey,
  releaseVersion,
  RELEASE_SEEN_EVENT,
} from '../../config/release';
import ScaledA4 from '../../features/templates/ScaledA4';
import AssignmentCoverV2 from '../../features/cover-generator/assignment/AssignmentCoverV2';
import './releaseNotes.css';

const SAMPLE_COVER = {
  assignmentTitle: 'Stack and Queue Applications',
  courseCode: 'CSE-2321',
  courseTitle: 'Data Structures',
  teacherName: 'Dr. Farhana Rahman',
  teacherDesignation: 'Associate Professor',
  teacherDept: 'Dept. of CSE, IIUC',
  studentName: 'Md. Ali Azgor',
  studentId: 'C233093',
  semester: '3rd',
  section: '3CM',
  studentDept: 'CSE',
  submissionDate: '2026-12-22',
};

const CLOSE_MS = 190;

export default function VersionUpdateModal() {
  const modal = useRef(null);
  const closeTimer = useRef(0);
  const { pathname, search } = useLocation();
  const quietRoute = /^\/(?:create\/class(?:\/|$)|c\/|welcome(?:\/|$))/.test(pathname) ||
    new URLSearchParams(search).get('tour') === '1';

  useEffect(() => {
    const dialog = modal.current;
    let timer;
    const open = () => {
      clearTimeout(timer);
      clearTimeout(closeTimer.current);
      dialog.classList.remove('is-closing');
      if (!dialog.open) dialog.showModal();
    };
    window.addEventListener('open-release-notes', open);
    if (!quietRoute && !localStorage.getItem(releaseSeenKey)) timer = setTimeout(open, 600);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('open-release-notes', open);
    };
  }, [quietRoute]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Play the exit animation before the dialog actually closes.
  const close = () => {
    const dialog = modal.current;
    if (!dialog?.open || dialog.classList.contains('is-closing')) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return dialog.close();
    dialog.classList.add('is-closing');
    closeTimer.current = setTimeout(() => {
      dialog.classList.remove('is-closing');
      dialog.close();
    }, CLOSE_MS);
  };

  const markSeen = () => {
    localStorage.setItem(releaseSeenKey, '1');
    window.dispatchEvent(new CustomEvent(RELEASE_SEEN_EVENT));
  };

  return (
    <dialog
      ref={modal}
      aria-labelledby="release-heading"
      onClose={markSeen}
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === modal.current) close(); }}
      className="rn fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,46rem)] overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.45)] backdrop:bg-slate-950/55 backdrop:backdrop-blur-[2px]"
    >
      {/* Header */}
      <header className="rn-paper relative overflow-hidden border-b border-slate-200 px-5 pt-6 pb-7 sm:px-9 sm:pt-8 sm:pb-9">
        <button
          type="button"
          aria-label="Close release notes"
          onClick={close}
          className="absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full border border-slate-200 bg-white/90 text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#006A4E] sm:top-4 sm:right-4"
        >
          <X size={17} />
        </button>

        <div className="flex items-start gap-6 sm:gap-9">
          <div className="min-w-0 flex-1">
            <p className="rn-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10.5px] uppercase tracking-[0.16em] text-slate-500">
              <span className="inline-block h-px w-6 bg-[#006A4E]" aria-hidden="true" />
              <span className="text-[#006A4E]">Release notes</span>
              <span aria-hidden="true">·</span>
              <span>No. {releaseVersion}</span>
            </p>

            <h2 id="release-heading" className="mt-4 text-[1.75rem] leading-[1.08] font-extrabold tracking-tight text-[#1a1a50] sm:text-[2.35rem]">
              <span className="rn-line"><span style={{ '--i': 0 }}>A new look, and</span></span>
              <span className="rn-line"><span style={{ '--i': 1 }}><span className="rn-underline">two new covers.</span></span></span>
            </h2>

            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600">
              Here is what changed in version {releaseVersion}. Your saved covers, profile and history are unchanged.
            </p>

            <p className="rn-mono mt-5 text-[10.5px] uppercase tracking-[0.14em] text-slate-400">
              Released {releaseDate}
            </p>
          </div>

          {/* Real Editorial V2 cover, scaled down */}
          <div className="relative mt-10 mr-1 hidden w-[118px] shrink-0 min-[460px]:block sm:mt-9 sm:mr-6 sm:w-[146px]">
            <div className="rn-thumb relative">
              <span className="rn-crop tl" aria-hidden="true" />
              <span className="rn-crop tr" aria-hidden="true" />
              <span className="rn-crop bl" aria-hidden="true" />
              <span className="rn-crop br" aria-hidden="true" />
              <ScaledA4 className="shadow-[0_18px_40px_-18px_rgba(26,26,80,0.55)] ring-1 ring-slate-200">
                <AssignmentCoverV2 data={SAMPLE_COVER} />
              </ScaledA4>
            </div>
            <p className="rn-mono mt-4 text-center text-[9.5px] uppercase tracking-[0.14em] text-slate-400">Editorial V2</p>
          </div>
        </div>
      </header>

      {/* Changes */}
      <section className="px-5 py-5 sm:px-9 sm:py-7" aria-label={`Changes in version ${releaseVersion}`}>
        <ol className="rn-list divide-y divide-slate-100">
          {releaseChanges.map((change, i) => (
            <li key={change.title} className="rn-row grid grid-cols-[2.1rem_1fr] gap-x-3 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[2.6rem_1fr_auto] sm:gap-x-4" style={{ '--i': i }}>
              <span className="rn-no rn-mono pt-0.5 text-xs text-[#006A4E]" aria-hidden="true" />
              <div className="min-w-0">
                <h3 className="text-[15px] font-bold text-slate-900">{change.title}</h3>
                <p className="mt-1 text-[13px] leading-relaxed text-slate-600">{change.detail}</p>
              </div>
              <span className="rn-mono col-start-2 mt-2 justify-self-start rounded-full border border-slate-200 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.14em] text-slate-500 sm:col-start-auto sm:mt-0.5 sm:self-start">
                {change.tag}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-6 rounded-xl border border-dashed border-slate-300 px-4 py-3.5">
          <p className="rn-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">Earlier · version {earlierChanges.version}</p>
          <ul className="mt-2 space-y-1">
            {earlierChanges.items.map((item) => (
              <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-slate-600">
                <span className="mt-[0.6em] h-px w-2.5 shrink-0 bg-slate-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Actions */}
      <footer className="sticky bottom-0 flex flex-wrap items-center justify-end sm:justify-between gap-3 border-t border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur sm:px-9">
        <Link to="/feedback" onClick={close} className="hidden sm:inline text-[13px] font-semibold text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">
          Report a problem
        </Link>
        <div className="flex items-center gap-2">
          <button type="button" onClick={close} className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100">
            Got it
          </button>
          <Link
            to="/create?type=assignment&design=v2"
            onClick={close}
            className="group inline-flex items-center gap-2 rounded-full bg-[#1a1a50] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#006A4E]"
          >
            Try Editorial V2
            <ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </footer>
    </dialog>
  );
}
