import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, Check, FileText, LayoutDashboard, MessageSquare } from 'lucide-react';

const steps = [
  { label: 'Dashboard', title: 'Start with your student details', text: 'Your dashboard shows the name, ID and department used on your covers. Open Student Profile whenever you need to update them.', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Covers', title: 'Choose a cover for your next submission', text: 'Pick a format below, enter your course details and check the A4 preview. Download the finished cover as a PDF, or share an assignment or lab cover with your class.', icon: FileText, path: '/create' },
  { label: 'Feedback', title: 'Tell us what could work better', text: 'Use the form below to report an issue or suggest a change. You’ll see a confirmation when your report is saved. You can replay this tour from your dashboard.', icon: MessageSquare, path: '/feedback' },
];

export default function WelcomeTour() {
  const { pathname, search } = useLocation();
  const index = steps.findIndex(step => step.path === pathname);
  const params = new URLSearchParams(search);
  const active = index >= 0 && params.get('tour') === '1';
  const card = useRef(null);
  useEffect(() => {
    if (!active) return;
    const frame = requestAnimationFrame(() => {
      card.current?.focus({ preventScroll: true });
      card.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, pathname]);
  if (!active) return null;
  params.delete('tour');
  const { title, text } = steps[index];
  const next = steps[index + 1];
  return (
    <aside ref={card} tabIndex={-1} aria-labelledby="student-tour-heading" aria-describedby="student-tour-position"
      className="relative my-5 scroll-mt-24 rounded-2xl border border-emerald-800 bg-linear-to-br from-[#004735] via-[#005440] to-[#123c44] p-5 text-left text-white shadow-lg outline-none sm:p-6 [&+*]:outline-2 [&+*]:outline-offset-4 [&+*]:outline-emerald-500">
      <div aria-hidden="true" className="absolute -bottom-2 left-8 size-4 rotate-45 bg-[#005440]" />
      <header className="flex items-center justify-between gap-3">
        <p id="student-tour-position" className="text-xs font-semibold tracking-wide text-emerald-100">Student tour · {index + 1} of {steps.length}</p>
        <Link replace to={{ pathname, search: params.toString() }} className="rounded px-1 py-1 text-sm font-medium text-white underline decoration-white/45 underline-offset-4">Skip tour</Link>
      </header>
      <ol aria-label="Tour stops" className="my-4 grid grid-cols-3 gap-2">
        {steps.map((step, i) => {
          const Icon = i < index ? Check : step.icon;
          return (
            <li key={step.path} aria-current={i === index ? 'step' : undefined}
              className={`flex items-center gap-1.5 border-t-2 pt-2 text-xs font-semibold ${i === index ? 'border-amber-300 text-amber-200' : 'border-white/30 text-emerald-100'}`}>
              <Icon size={15} aria-hidden="true" /> {step.label}
            </li>
          );
        })}
      </ol>
      <h2 id="student-tour-heading" className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-50">{text}</p>
      <nav aria-label="Tour controls" className="mt-5 flex items-center justify-end gap-4">
        {index > 0 && <Link replace to={steps[index - 1].path + '?tour=1'} className="mr-auto inline-flex items-center gap-1.5 rounded py-2 text-sm font-semibold"><ArrowLeft size={16} /> Back</Link>}
        <Link replace to={next ? next.path + '?tour=1' : '/dashboard'} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-50">
          {next ? `Next: ${next.label}` : 'Finish tour'} {next ? <ArrowRight size={16} /> : <Check size={16} />}
        </Link>
      </nav>
    </aside>
  );
}
