import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { CoverStoreContext, createCoverStore } from '../stores/useCoverStore';
import { useAuthStore } from '../stores/useAuthStore';
import { readClassLink, loadClassShare } from '../utils/classShare';
import { API_BASE_URL } from '../config/apiConfig';
import Create from './Create';

function buildIsolatedStore(cover) {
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
}

function ClassWorkspace({ slug, hash }) {
  const [store, setStore] = useState(() => (slug ? null : buildIsolatedStore(readClassLink(hash))));
  const [loading, setLoading] = useState(Boolean(slug));
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);

    loadClassShare(slug, API_BASE_URL)
      .then((cover) => {
        if (!active) return;
        setStore(buildIsolatedStore(cover));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setStore(null);
        setLoadFailed(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <main className="max-w-xl mx-auto px-4 pt-28 pb-16 text-center">
        <p className="text-sm font-semibold text-slate-600">Loading shared class cover...</p>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="max-w-xl mx-auto px-4 pt-28 pb-16">
        <h1 className="text-xl font-bold">{loadFailed ? 'Could not load this shared cover' : 'Invalid or incomplete class link'}</h1>
        {loadFailed
          ? <p className="my-3"><button className="text-emerald-800 underline" onClick={() => window.location.reload()}>Try again</button></p>
          : <p className="my-3">Ask your class representative for the full link, or start a new cover.</p>}
        <Link to="/create" className="text-emerald-800 underline">Create a cover</Link>
      </main>
    );
  }

  return (
    <CoverStoreContext.Provider value={store}>
      <Create sharedClass />
    </CoverStoreContext.Provider>
  );
}

export default function SharedClassCover() {
  const { slug } = useParams();
  const { hash } = useLocation();
  const account = useAuthStore((state) => state.user?._id || state.user?.id || 'guest');
  return <ClassWorkspace key={account + (slug || hash)} slug={slug} hash={hash} />;
}
