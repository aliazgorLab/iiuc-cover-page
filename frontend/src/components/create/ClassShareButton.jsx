import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { createShortClassLink } from '../../utils/classShare';
import { API_BASE_URL } from '../../config/apiConfig';

export default function ClassShareButton({ type, design, data }) {
  const [feedback, setFeedback] = useState(null);
  const [isSharing, setIsSharing] = useState(false);
  const current = feedback?.data === data && feedback?.design === design ? feedback : null;

  async function share() {
    setFeedback(null);
    setIsSharing(true);
    let url;
    try {
      url = await createShortClassLink(type, design, data, API_BASE_URL);
    } catch (error) {
      setFeedback({ data, design, message: error.message });
      setIsSharing(false);
      return;
    }
    setIsSharing(false);
    try {
      await navigator.clipboard.writeText(url);
      setFeedback({ data, design, url, message: 'Short class link copied.' });
    } catch {
      setFeedback({ data, design, url, message: 'Copy this class link manually' });
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={share}
        disabled={isSharing}
        className="btn-iiuc-outline w-full text-sm disabled:opacity-60"
      >
        <Share2 className="h-4 w-4" />
        {isSharing ? 'Creating short link...' : 'Share with class'}
      </button>
      <div role="status" className="text-sm font-medium text-emerald-700">
        {current?.message}
      </div>
      {current?.url && (
        <input
          readOnly
          aria-label="Class link"
          value={current.url}
          onFocus={(e) => e.target.select()}
          className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-xs text-slate-700"
        />
      )}
    </div>
  );
}
