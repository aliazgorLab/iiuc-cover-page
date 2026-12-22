import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import WelcomeTour from './WelcomeTour';
import '../features/landing-v2/landing-v2.css';
import { useInView } from '../features/landing-v2/useInView';

const MAX_MESSAGE = 4000;

// Starter lines for the most common reports. They only pre-fill the text box.
const TOPICS = [
  ['Missing teacher', 'A teacher is missing from the faculty list: '],
  ['Missing department', 'My department is not in the list: '],
  ['Prints wrong', 'The cover does not print correctly. Page: '],
  ['Something broke', 'Something stopped working. Page: '],
  ['Idea', 'Suggestion: '],
];

const TIPS = [
  ['Which page', 'Create, Templates, Dashboard…'],
  ['What you expected', 'and what happened instead'],
  ['Your device', 'phone or computer, and the browser'],
];

export default function FeedbackPage() {
  const studentName = useAuthStore(state => state.user?.name);
  const [name, setName] = useState(studentName || '');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const submission = useRef(null);
  const messageField = useRef(null);
  const [ref, inView] = useInView({ threshold: 0.05 });

  async function send(event) {
    event.preventDefault();
    if (status === 'sending') return;
    const report = { name: name.trim(), message: message.trim() };
    if (!report.name || !report.message) {
      setError('Enter your name and a description before sending.');
      return;
    }
    if (submission.current?.name !== report.name || submission.current?.message !== report.message) {
      submission.current = { ...report, id: crypto.randomUUID() };
    }
    setError('');
    setStatus('sending');
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submission.current), signal: AbortSignal.timeout(45000),
      });
      const result = await response.json();
      if (response.status === 503 && result?.code === 'feedback_not_configured') {
        setStatus('idle');
        setError(import.meta.env.DEV
          ? 'To enable feedback, set FEEDBACK_SCRIPT_URL in frontend/.env.local to the deployed Apps Script /exec URL and restart Vite.'
          : 'Feedback is temporarily unavailable. Your text is still here to copy or send later.');
        return;
      }
      if (!response.ok || result?.saved !== true) throw new Error();
      setStatus('sent');
      setMessage('');
      submission.current = null;
    } catch {
      setStatus('idle');
      setError('We couldn’t confirm your report was received. Your text is here so you can try again.');
    }
  }

  function applyTopic(starter) {
    if (!message.trim()) setMessage(starter);
    requestAnimationFrame(() => {
      const el = messageField.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  const sending = status === 'sending';

  return (
    <div className="lv2 w-full bg-white">
      <section ref={ref} className={`lv2-paper min-h-[calc(100vh-4rem)] border-b border-slate-200 ${inView ? 'is-in' : ''}`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-28 pb-16 lg:pt-36 lg:pb-24 grid lg:grid-cols-[0.9fr_1.1fr] gap-12 lg:gap-20 items-start">
          {/* Left: context */}
          <div>
            <div className="lv2-reveal flex items-center gap-3">
              <span className="h-px w-10 bg-[#006A4E]" />
              <span className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#006A4E]">Feedback &amp; issues</span>
            </div>
            <h1 className="mt-7 font-display font-extrabold text-slate-900 text-[2.15rem] leading-[1.06] min-[400px]:text-[2.4rem] sm:text-6xl tracking-[-0.035em]">
              <span className="lv2-line-mask"><span style={{ '--d': '80ms' }}>Tell us what</span></span>
              <span className="lv2-line-mask">
                <span style={{ '--d': '170ms' }}>
                  <span className="lv2-underline">went wrong.</span>
                </span>
              </span>
            </h1>
            <p className="lv2-reveal mt-6 text-lg text-slate-600 leading-relaxed max-w-md" style={{ '--d': '300ms' }}>
              A missing teacher, a department that isn&rsquo;t listed, a cover that prints wrong, or an idea — it goes straight to the person who builds the site.
            </p>

            <div className="lv2-reveal mt-10 max-w-md" style={{ '--d': '380ms' }}>
              <div className="lv2-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">What helps us fix it fast</div>
              <ol className="mt-3 border-t border-slate-300/70">
                {TIPS.map(([title, body], i) => (
                  <li key={title} className="flex gap-4 py-3.5 border-b border-slate-300/70">
                    <span className="lv2-mono text-xs text-[#006A4E] pt-0.5">{String(i + 1).padStart(2, '0')}</span>
                    <span>
                      <span className="font-semibold text-slate-900">{title}</span>
                      <span className="text-slate-500"> — {body}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <WelcomeTour />
          </div>

          {/* Right: form */}
          <div className="lv2-reveal" style={{ '--d': '200ms' }}>
            {status === 'sent' ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
                <span className="h-12 w-12 rounded-full bg-[#006A4E] text-white grid place-items-center">
                  <Check className="h-6 w-6" />
                </span>
                <p role="status" className="mt-6 font-display font-extrabold text-3xl text-slate-900 tracking-tight">
                  Your report was received.
                </p>
                <p className="mt-3 text-slate-600 leading-relaxed max-w-md">
                  Thank you. Fixes and additions show up in the release notes — the bell in the navigation bar.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <button type="button" onClick={() => setStatus('idle')} className="btn-iiuc-primary !px-6 !py-3 text-sm">
                    Send another report
                  </button>
                  <Link to="/create" className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#006A4E] transition-colors">
                    Back to your cover
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={send} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
                <div>
                  <label htmlFor="feedback-name" className="lv2-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">Your name</label>
                  <input
                    id="feedback-name"
                    required
                    maxLength={120}
                    autoComplete="name"
                    value={name}
                    disabled={sending}
                    onChange={event => setName(event.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition-colors focus:border-[#006A4E] focus:ring-4 focus:ring-[#006A4E]/10 disabled:bg-slate-50"
                  />
                </div>

                <div>
                  <div className="flex items-baseline justify-between gap-3">
                    <label htmlFor="feedback-message" className="lv2-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">Issue or suggestion</label>
                    <span className={`lv2-mono text-[10px] ${message.length > MAX_MESSAGE * 0.9 ? 'text-amber-700' : 'text-slate-400'}`}>
                      {message.length}/{MAX_MESSAGE}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2" aria-label="Quick topics">
                    {TOPICS.map(([label, starter]) => (
                      <button
                        key={label}
                        type="button"
                        disabled={sending}
                        onClick={() => applyTopic(starter)}
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#006A4E] hover:text-[#006A4E] transition-colors disabled:opacity-50"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="feedback-message"
                    ref={messageField}
                    required
                    maxLength={MAX_MESSAGE}
                    rows={7}
                    value={message}
                    disabled={sending}
                    placeholder="Which page were you on? What happened?"
                    onChange={event => setMessage(event.target.value)}
                    className="mt-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 leading-relaxed outline-none transition-colors focus:border-[#006A4E] focus:ring-4 focus:ring-[#006A4E]/10 disabled:bg-slate-50 resize-y"
                  />
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-slate-500">You&rsquo;ll see a confirmation once it&rsquo;s saved.</span>
                  <button type="submit" disabled={sending} className="btn-iiuc-primary !px-6 !py-3 text-sm disabled:opacity-60 w-full sm:w-auto">
                    {sending ? 'Sending…' : 'Send feedback'}
                    {!sending && <ArrowRight className="h-4 w-4" />}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
