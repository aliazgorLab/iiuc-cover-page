import React from 'react';
import { useCoverStore } from '../../stores/useCoverStore';

const TABS = [
  { id: 'assignment', label: 'Assignment', desc: 'Course, teacher & student' },
  { id: 'labReport', label: 'Lab Report', desc: 'Experiment no. & name' },
  { id: 'labIndex', label: 'Lab Index', desc: 'Ten-row experiment table' },
  { id: 'project', label: 'Project', desc: 'Up to six members' },
  { id: 'proposal', label: 'Proposal', desc: 'Thesis, paper or project' },
];

// Tiny page glyph so each format reads as a document, not an icon.
const PageGlyph = ({ active, variant }) => (
  <span
    className={`relative h-9 w-[26px] shrink-0 border ${active ? 'border-[#F3CF45]/70 bg-white/5' : 'border-slate-300 bg-white'}`}
    aria-hidden="true"
  >
    <span className={`absolute left-1/2 top-1 h-1 w-1.5 -translate-x-1/2 rounded-sm ${active ? 'bg-[#F3CF45]' : 'bg-[#1a1a50]/70'}`} />
    {variant === 'labIndex' ? (
      <span className={`absolute inset-x-1 top-3.5 bottom-1.5 border ${active ? 'border-white/40' : 'border-slate-300'}`}
        style={{ backgroundImage: `repeating-linear-gradient(to bottom, transparent 0 3px, ${active ? 'rgba(255,255,255,.35)' : '#cbd5e1'} 3px 4px)` }} />
    ) : (
      <>
        <span className={`absolute inset-x-1.5 top-3.5 h-px ${active ? 'bg-white/50' : 'bg-slate-300'}`} />
        <span className={`absolute inset-x-1.5 top-5 h-px ${active ? 'bg-white/50' : 'bg-slate-300'}`} />
        <span className={`absolute left-2 right-2 top-[26px] h-1.5 border ${active ? 'border-white/50' : 'border-slate-300'}`} />
      </>
    )}
  </span>
);

export const DocumentSelector = () => {
  const { activeTab, setActiveTab } = useCoverStore();

  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-3">
        <span className="lv2-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Format</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <div
        className="-mx-5 px-5 scroll-px-5 sm:mx-0 sm:px-0 flex gap-2.5 overflow-x-auto snap-x [scrollbar-width:none] md:grid md:grid-cols-5 md:overflow-visible"
        role="tablist"
        aria-label="Cover format"
      >
        {TABS.map((tab, i) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`snap-start shrink-0 min-w-[200px] md:min-w-0 flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors duration-300 ${
                isActive
                  ? 'bg-[#1a1a50] border-[#1a1a50] text-white'
                  : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
              }`}
            >
              <PageGlyph active={isActive} variant={tab.id} />
              <span className="min-w-0">
                <span className={`block lv2-mono text-[10px] ${isActive ? 'text-[#F3CF45]' : 'text-slate-400'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="block font-display font-bold text-[15px] tracking-tight leading-tight">{tab.label}</span>
                <span className={`block text-[11px] leading-tight mt-0.5 truncate ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                  {tab.desc}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default DocumentSelector;
