import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CoverStoreContext, createCoverStore } from '../stores/useCoverStore';
import { useAuthStore } from '../stores/useAuthStore';
import { readClassLink } from '../utils/classShare';
import Create from './Create';

function ClassWorkspace({ hash }) {
  const [store] = useState(() => {
    const cover = readClassLink(hash);
    if (!cover) return null;
    const copy = createCoverStore();
    const state = copy.getState();
    state.setActiveTab(cover.type);
    state.setUseSavedInfo(false);
    if (cover.type === 'assignment') {
      state.setAssignmentVersion(cover.design);
      state.setAssignmentData(cover.fields);
    } else {
      state.setLabReportData(cover.fields);
    }
    return copy;
  });
  if (!store) return (
    <main className="max-w-xl mx-auto px-4 pt-28 pb-16">
      <h1 className="text-xl font-bold">Invalid or incomplete class link</h1>
      <p className="my-3">Ask your class representative for the full link, or start a new cover.</p>
      <Link to="/create" className="text-emerald-800 underline">Create a cover</Link>
    </main>
  );
  return <CoverStoreContext.Provider value={store}><Create sharedClass /></CoverStoreContext.Provider>;
}

export default function SharedClassCover() {
  const { hash } = useLocation();
  const account = useAuthStore(state => state.user?._id || state.user?.id || 'guest');
  return <ClassWorkspace key={account + hash} hash={hash} />;
}
