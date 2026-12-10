import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, MessageSquare } from 'lucide-react';

const steps = [
  { title: 'Your student dashboard', text: 'Open Student Profile to save your name, ID, and department. You can reuse those details on your next cover.', icon: LayoutDashboard, path: '/dashboard' },
  { title: 'Create your first cover', text: 'Choose a document type, enter your course details, and check the A4 preview. Download your PDF or share an assignment or lab report with your class.', icon: FileText, path: '/create' },
  { title: 'Get help or suggest a change', text: 'Use this form to report a problem or request a change. The notification bell also shows what’s new in each release.', icon: MessageSquare, path: '/feedback' },
];

export default function WelcomeTour() {
  const { pathname, search } = useLocation();
  const index = steps.findIndex(step => step.path === pathname);
  if (index < 0 || new URLSearchParams(search).get('tour') !== '1') return null;
  const { title, text, icon: Icon } = steps[index];
  return (
    <aside aria-label="Student tour" className="fixed bottom-3 right-3 left-3 z-40 mx-auto max-w-md rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl sm:left-auto sm:bottom-6 sm:right-6">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-emerald-800">Student tour · {index + 1} of {steps.length}</p>
        <Link to={pathname} replace className="text-sm text-emerald-800 underline">Skip tour</Link>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2 className="mt-3 flex items-center gap-2 text-lg font-bold"><Icon aria-hidden="true" size={19} />{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{text}</p>
      </div>
      <div className="mt-4 flex items-center gap-4">
        {index > 0 && <Link replace to={steps[index - 1].path + '?tour=1'} className="text-sm font-semibold">Back</Link>}
        {index === steps.length - 1 ? <Link replace className="btn-iiuc-primary ml-auto" to="/dashboard">Finish tour</Link>
          : <Link replace className="btn-iiuc-primary ml-auto" to={steps[index + 1].path + '?tour=1'}>Next</Link>}
      </div>
    </aside>
  );
}
