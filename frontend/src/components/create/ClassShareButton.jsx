import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { createClassLink } from '../../utils/classShare';

export default function ClassShareButton({ type, design, data }) {
  const [feedback, setFeedback] = useState(null);
  const current = feedback?.data === data && feedback?.design === design ? feedback : null;

  async function share() {
    setFeedback(null);
    let url;
    try {
      url = createClassLink(type, design, data);
    } catch (error) {
      setFeedback({ data, design, message: error.message });
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ data, design, message: 'Class link copied.' });
    } catch {
      setFeedback({ data, design, url, message: 'Copy this class link manually' });
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={share} className="btn-iiuc-outline w-full text-sm">
        <Share2 className="h-4 w-4" /> Share with class
      </button>
      <div role="status" className="text-sm font-medium">{current?.message}</div>
      {current?.url && (
        <input readOnly aria-label="Class link" value={current.url} onFocus={e => e.target.select()}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2" />
      )}
    </div>
  );
}
