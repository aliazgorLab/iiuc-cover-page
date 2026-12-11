import { useRef, useState } from 'react';
import { CheckCircle2, MessageSquare, Send } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import WelcomeTour from './WelcomeTour';

export default function FeedbackPage() {
  const studentName = useAuthStore(state => state.user?.name);
  const [name, setName] = useState(studentName || '');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const submission = useRef(null);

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

  return (
    <section className="mx-auto max-w-2xl px-4 pt-28 pb-16">
      <MessageSquare aria-hidden="true" className="mb-4 h-8 w-8 text-[#006A4E]" />
      <h1 className="text-3xl font-extrabold text-slate-900">Feedback &amp; issues</h1>
      <p className="mt-2 text-slate-600">Tell the site owner what went wrong or what you’d like to change.</p>
      <WelcomeTour />
      {status === 'sent' ? (
        <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          <p role="status" className="flex items-center gap-2 font-semibold text-emerald-900"><CheckCircle2 size={20} /> Your report was received.</p>
          <button onClick={() => setStatus('idle')} className="mt-4 text-sm font-semibold text-emerald-800 underline">Send another report</button>
        </div>
      ) : (
        <form onSubmit={send} className="mt-7 space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div><label htmlFor="feedback-name" className="block font-semibold">Your name</label>
            <input id="feedback-name" required maxLength={120} autoComplete="name" value={name} disabled={status === 'sending'}
              onChange={event => setName(event.target.value)} className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
          <div><label htmlFor="feedback-message" className="block font-semibold">Issue or suggestion</label>
            <textarea id="feedback-message" required maxLength={4000} rows={6} value={message} disabled={status === 'sending'}
              placeholder="Which page were you on? What happened?" onChange={event => setMessage(event.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2" /></div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={status === 'sending'} className="btn-iiuc-primary disabled:opacity-60"><Send size={16} /> {status === 'sending' ? 'Sending…' : 'Send feedback'}</button>
        </form>
      )}
    </section>
  );
}
