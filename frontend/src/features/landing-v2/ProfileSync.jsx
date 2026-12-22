import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CoverSheet from './CoverSheet';
import { useInView, usePrefersReducedMotion } from './useInView';

const PROFILE = [
  { id: 'name', label: 'NAME', value: 'Md. Ali Azgor' },
  { id: 'sid', label: 'ID NO', value: 'C233093' },
  { id: 'dept', label: 'DEPARTMENT', value: 'CSE' },
  { id: 'sem', label: 'SEMESTER', value: '3rd' },
  { id: 'sec', label: 'SECTION', value: '3CM' },
];

export const ProfileSync = () => {
  const reduced = usePrefersReducedMotion();
  const [ref, inView] = useInView({ threshold: 0.3, once: false });
  const [headRef, headIn] = useInView({ threshold: 0.3 });
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (reduced || !inView) return undefined;
    const t = setTimeout(() => setActive((a) => (a + 1) % (PROFILE.length + 2)), active === -1 ? 500 : 1100);
    return () => clearTimeout(t);
  }, [active, inView, reduced]);

  const activeId = PROFILE[active]?.id;

  return (
    <section ref={ref} className={`bg-[#1a1a50] text-white relative overflow-hidden ${headIn ? 'is-in' : ''}`}>
      <div ref={headRef} className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-2 gap-14 lg:gap-20 items-center">
        <div>
          <div className="lv2-reveal lv2-mono text-[11px] uppercase tracking-[0.18em] text-[#F3CF45]">04 — IIUC account</div>
          <h2 className="lv2-reveal mt-4 font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.03em] leading-[1.05]" style={{ '--d': '80ms' }}>
            Enter your details once.
            <br />
            <span className="text-slate-400">Never again.</span>
          </h2>
          <p className="lv2-reveal mt-6 text-slate-300 text-base sm:text-lg leading-relaxed max-w-md" style={{ '--d': '160ms' }}>
            Sign in with your <span className="text-white font-medium">@ugrad.iiuc.ac.bd</span> account. Your name, ID,
            department, semester and section go onto every cover automatically, and your past covers stay in one place.
          </p>
          <div className="lv2-reveal mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={{ '--d': '240ms' }}>
            <Link to="/login" className="btn-iiuc-gold !px-6 !py-3.5 text-sm">
              Continue with IIUC account
            </Link>
            <Link
              to="/create"
              className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-200 hover:text-white transition-colors"
            >
              Or continue as a guest
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="lv2-reveal relative flex items-center justify-center gap-6 sm:gap-10" style={{ '--d': '200ms' }}>
          {/* Profile card */}
          <div className="w-[56%] max-w-[270px] rounded-2xl bg-white/[0.04] border border-white/15 p-3.5 sm:p-5">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
              <div className="h-9 w-9 rounded-full bg-[#006A4E] grid place-items-center font-display font-bold text-sm">MA</div>
              <div>
                <div className="text-sm font-semibold">Academic profile</div>
                <div className="hidden sm:block lv2-mono text-[10px] text-slate-400">saved to your account</div>
              </div>
            </div>
            <dl className="mt-3 space-y-1">
              {PROFILE.map((p) => (
                <div
                  key={p.id}
                  className={`flex justify-between gap-2 px-2 sm:px-2.5 py-2 rounded-lg transition-colors duration-500 ${
                    activeId === p.id ? 'bg-[#F3CF45]/15' : ''
                  }`}
                >
                  <dt className="lv2-mono text-[10px] uppercase tracking-wider text-slate-400 pt-0.5">{p.label}</dt>
                  <dd className={`text-sm font-semibold transition-colors duration-500 ${activeId === p.id ? 'text-[#F3CF45]' : 'text-white'}`}>
                    {p.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Connector */}
          <svg className="hidden sm:block absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-4 text-[#F3CF45]/60" viewBox="0 0 48 16" fill="none" aria-hidden="true">
            <path d="M0 8h44M38 2l6 6-6 6" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          {/* Cover receiving the data */}
          <div className="w-[40%] max-w-[210px]">
            <CoverSheet
              title="ASSIGNMENT"
              course={[
                { id: 'code', label: 'COURSE CODE', value: 'EEE-1121' },
                { id: 'ctitle', label: 'COURSE TITLE', value: 'Basic Electrical Eng.' },
              ]}
              teacher={{ name: 'Engr. Rafiqul Karim', designation: 'Assistant Professor,', dept: 'Dept. of EEE, IIUC' }}
              student={PROFILE}
              active={activeId}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProfileSync;
