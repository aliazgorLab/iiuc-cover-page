import React from 'react';

// Numbered automatically by the .lv2-form counter on the Create page.
export const FormSection = ({ title, badge, children }) => {
  return (
    <div className="institutional-card p-6 space-y-4">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-3">
          <span className="lv2-sec-no" aria-hidden="true" />
          <h3 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h3>
        </div>
        {badge && (
          <span className="lv2-mono text-[10px] uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
            {badge}
          </span>
        )}
      </div>

      <div className="space-y-4">{children}</div>
    </div>
  );
};

export default FormSection;
