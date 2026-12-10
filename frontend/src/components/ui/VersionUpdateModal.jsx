import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import { releaseNotes, releaseVersion } from '../../config/release';

const seenKey = `iiuc_release_notes_${releaseVersion}`;

export default function VersionUpdateModal() {
  const modal = useRef(null);
  const { pathname, search } = useLocation();
  const quietRoute = /^\/(?:create\/class(?:\/|$)|c\/|welcome(?:\/|$))/.test(pathname) ||
    new URLSearchParams(search).get('tour') === '1';

  useEffect(() => {
    const dialog = modal.current;
    const open = () => { if (!dialog.open) dialog.showModal(); };
    window.addEventListener('open-release-notes', open);
    const timer = !quietRoute && !localStorage.getItem(seenKey) ? setTimeout(open, 600) : null;
    return () => {
      clearTimeout(timer);
      window.removeEventListener('open-release-notes', open);
    };
  }, [quietRoute]);

  return (
    <dialog ref={modal} aria-labelledby="release-heading" onClose={() => localStorage.setItem(seenKey, '1')}
      className="fixed inset-0 m-auto max-h-[85vh] w-[min(92vw,36rem)] overflow-y-auto rounded-2xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-900/60">
      <header className="flex items-start justify-between gap-4 bg-[#006A4E] p-6 text-white">
        <div><p className="flex items-center gap-2 text-sm font-semibold"><Bell size={16} /> Version {releaseVersion}</p>
          <h2 id="release-heading" className="mt-2 text-2xl font-extrabold">What’s new</h2></div>
        <button aria-label="Close release notes" onClick={() => modal.current.close()}><X /></button>
      </header>
      <ul className="divide-y divide-slate-100 px-6">{releaseNotes.map(([title, detail]) => (
        <li key={title} className="py-4"><h3 className="font-bold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm text-slate-600">{detail}</p></li>
      ))}</ul>
      <footer className="px-6 pb-6 text-right"><button onClick={() => modal.current.close()} className="btn-iiuc-primary">Got it</button></footer>
    </dialog>
  );
}
