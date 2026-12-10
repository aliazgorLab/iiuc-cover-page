import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, MessageSquare, Sparkles, X } from 'lucide-react';
import { feedbackUpdate, recentUpdates, releaseVersion } from '../../config/release';
import campus from '../../Image/footer.png';

const seenKey = `iiuc_release_notes_${releaseVersion}`;

export default function VersionUpdateModal() {
  const modal = useRef(null);
  const { pathname, search } = useLocation();
  const quietRoute = /^\/(?:create\/class(?:\/|$)|c\/|welcome(?:\/|$))/.test(pathname) ||
    new URLSearchParams(search).get('tour') === '1';

  useEffect(() => {
    const dialog = modal.current;
    let timer;
    const open = () => {
      clearTimeout(timer);
      if (!dialog.open) dialog.showModal();
    };
    window.addEventListener('open-release-notes', open);
    if (!quietRoute && !localStorage.getItem(seenKey)) timer = setTimeout(open, 600);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('open-release-notes', open);
    };
  }, [quietRoute]);

  const close = () => modal.current.close();

  return (
    <dialog ref={modal} aria-labelledby="release-heading" onClose={() => localStorage.setItem(seenKey, '1')}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[min(94vw,42rem)] overflow-y-auto overscroll-contain rounded-3xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-sm">
      <header className="relative isolate overflow-hidden bg-emerald-950 px-5 py-6 text-white sm:px-8 sm:py-8">
        <img src={campus} alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-2/3 object-cover object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-r from-[#004635] via-[#005841]/95 to-[#004635]/55" />
        <p className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold">
          <Sparkles size={14} aria-hidden="true" className="text-amber-300" /> Version {releaseVersion}
        </p>
        <h2 id="release-heading" className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">What’s new in feedback</h2>
        <button type="button" aria-label="Close release notes" onClick={close}
          className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-black/20 text-white hover:bg-black/40 focus-visible:outline-2 sm:top-4 sm:right-4">
          <X size={19} />
        </button>
      </header>
      <div className="space-y-5 px-4 py-5 sm:px-8 sm:py-6">
        <section className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:gap-4 sm:p-5">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#006A4E] text-white">
            <MessageSquare size={21} aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-bold text-emerald-950 sm:text-lg">{feedbackUpdate.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{feedbackUpdate.detail}</p>
          </div>
        </section>
        <section>
          <h3 className="mb-3 text-sm font-bold text-slate-700">From version 2.9</h3>
          <ul className="grid gap-2.5 sm:grid-cols-3">
            {recentUpdates.map(update => (
              <li key={update.title} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 sm:block">
                <update.icon aria-hidden="true" size={19} className="mt-0.5 shrink-0 text-[#006A4E] sm:mb-3" />
                <div>
                  <h4 className="text-sm font-bold">{update.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{update.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3 sm:px-8 sm:py-4">
        <button type="button" onClick={close} className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200">Got it</button>
        <Link to="/feedback" onClick={close} className="btn-iiuc-primary text-sm">
          Open feedback <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </footer>
    </dialog>
  );
}
