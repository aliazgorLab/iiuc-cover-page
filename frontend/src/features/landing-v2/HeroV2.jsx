import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import CoverSheet from './CoverSheet';
import { useInView, usePrefersReducedMotion } from './useInView';

// Sample covers the hero types out, in order. Names are illustrative.
const SAMPLES = [
  {
    title: 'ASSIGNMENT',
    variant: 'assignment',
    fields: [
      { id: 'code', group: 'course', label: 'COURSE CODE', text: 'CSE-2321', hint: 'Course code' },
      { id: 'ctitle', group: 'course', label: 'COURSE TITLE', text: 'Data Structures', hint: 'Course title' },
      { id: 'teacherName', group: 'teacher', text: 'Dr. Farhana Rahman', hint: 'Course teacher' },
      { id: 'teacherRole', group: 'teacher', text: 'Associate Professor,', hint: 'Designation' },
      { id: 'teacherDept', group: 'teacher', text: 'Dept. of CSE, IIUC', hint: 'Department' },
      { id: 'name', group: 'student', label: 'NAME', text: 'Md. Ali Azgor', hint: 'Student name' },
      { id: 'sid', group: 'student', label: 'ID NO', text: 'C233093', hint: 'Student ID' },
      { id: 'sem', group: 'student', label: 'SEMESTER', text: '3rd', hint: 'Semester' },
      { id: 'sec', group: 'student', label: 'SECTION', text: '3CM', hint: 'Section' },
      { id: 'dept', group: 'student', label: 'DEPARTMENT', text: 'CSE', hint: 'Department' },
    ],
  },
  {
    title: 'LAB REPORT',
    variant: 'labReport',
    fields: [
      { id: 'code', group: 'course', label: 'COURSE CODE', text: 'CSE-2322', hint: 'Course code' },
      { id: 'ctitle', group: 'course', label: 'COURSE TITLE', text: 'Data Structures Lab', hint: 'Course title' },
      { id: 'expNo', group: 'course', label: 'EXPERIMENT NO', text: '04', hint: 'Experiment no.' },
      { id: 'expName', group: 'course', label: 'EXPERIMENT', text: 'Binary Search Tree', hint: 'Experiment name' },
      { id: 'teacherName', group: 'teacher', text: 'Md. Tanvir Hasan', hint: 'Course teacher' },
      { id: 'teacherRole', group: 'teacher', text: 'Lecturer,', hint: 'Designation' },
      { id: 'teacherDept', group: 'teacher', text: 'Dept. of CSE, IIUC', hint: 'Department' },
      { id: 'name', group: 'student', label: 'NAME', text: 'Md. Ali Azgor', hint: 'Student name' },
      { id: 'sid', group: 'student', label: 'ID NO', text: 'C233093', hint: 'Student ID' },
      { id: 'sem', group: 'student', label: 'SEMESTER', text: '3rd', hint: 'Semester' },
      { id: 'dept', group: 'student', label: 'DEPARTMENT', text: 'CSE', hint: 'Department' },
    ],
  },
  {
    title: 'ASSIGNMENT',
    variant: 'assignment',
    fields: [
      { id: 'code', group: 'course', label: 'COURSE CODE', text: 'EEE-1121', hint: 'Course code' },
      { id: 'ctitle', group: 'course', label: 'COURSE TITLE', text: 'Basic Electrical Engineering', hint: 'Course title' },
      { id: 'teacherName', group: 'teacher', text: 'Engr. Rafiqul Karim', hint: 'Course teacher' },
      { id: 'teacherRole', group: 'teacher', text: 'Assistant Professor,', hint: 'Designation' },
      { id: 'teacherDept', group: 'teacher', text: 'Dept. of EEE, IIUC', hint: 'Department' },
      { id: 'name', group: 'student', label: 'NAME', text: 'Md. Ali Azgor', hint: 'Student name' },
      { id: 'sid', group: 'student', label: 'ID NO', text: 'C233093', hint: 'Student ID' },
      { id: 'sem', group: 'student', label: 'SEMESTER', text: '3rd', hint: 'Semester' },
      { id: 'sec', group: 'student', label: 'SECTION', text: '3CM', hint: 'Section' },
      { id: 'dept', group: 'student', label: 'DEPARTMENT', text: 'CSE', hint: 'Department' },
    ],
  },
];

const CHAR_MS = 26;
const FIELD_PAUSE_MS = 180;
const READY_HOLD_MS = 2600;
const SWAP_MS = 450;

const totalChars = (fields) => fields.reduce((n, f) => n + f.text.length, 0);

export const HeroV2 = () => {
  const reduced = usePrefersReducedMotion();
  const [copyRef, copyIn] = useInView({ threshold: 0.1 });
  const [stageRef, stageVisible] = useInView({ threshold: 0.15, once: false });

  const [sampleIdx, setSampleIdx] = useState(0);
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState('idle'); // idle → typing → ready → out

  const sample = SAMPLES[sampleIdx];
  const total = useMemo(() => totalChars(sample.fields), [sample]);

  // Resolve how much of each field is visible for the current char position.
  const { values, activeId } = useMemo(() => {
    let remaining = reduced ? Infinity : pos;
    let active = null;
    const v = {};
    for (const f of sample.fields) {
      const shown = Math.max(0, Math.min(f.text.length, remaining));
      v[f.id] = f.text.slice(0, shown);
      if (active === null && shown < f.text.length) active = f.id;
      remaining -= f.text.length;
    }
    return { values: v, activeId: active };
  }, [pos, sample, reduced]);

  // Kick off once the hero copy has revealed.
  useEffect(() => {
    if (reduced || !copyIn || phase !== 'idle') return undefined;
    const t = setTimeout(() => setPhase('typing'), 900);
    return () => clearTimeout(t);
  }, [copyIn, phase, reduced]);

  // Typing / hold / swap loop. Pauses while the hero is off-screen.
  useEffect(() => {
    if (reduced || !stageVisible) return undefined;
    let t;
    if (phase === 'typing') {
      // Small pause whenever we cross into a new field.
      let acc = 0;
      let atBoundary = false;
      for (const f of sample.fields) {
        acc += f.text.length;
        if (acc === pos) { atBoundary = true; break; }
        if (acc > pos) break;
      }
      t = setTimeout(() => {
        if (pos + 1 >= total) {
          setPos(total);
          setPhase('ready');
        } else {
          setPos(pos + 1);
        }
      }, atBoundary && pos > 0 ? FIELD_PAUSE_MS : CHAR_MS);
    } else if (phase === 'ready') {
      t = setTimeout(() => setPhase('out'), READY_HOLD_MS);
    } else if (phase === 'out') {
      t = setTimeout(() => {
        setSampleIdx((i) => (i + 1) % SAMPLES.length);
        setPos(0);
        setPhase('typing');
      }, SWAP_MS);
    }
    return () => clearTimeout(t);
  }, [phase, pos, total, sample, stageVisible, reduced]);

  const pick = (group) =>
    sample.fields
      .filter((f) => f.group === group)
      .map((f) => ({ id: f.id, label: f.label, value: values[f.id] }));

  const teacherVals = {
    name: values.teacherName,
    designation: values.teacherRole,
    dept: values.teacherDept,
  };

  const activeField = sample.fields.find((f) => f.id === activeId);
  const isReady = reduced || phase === 'ready' || phase === 'out';
  const typing = phase === 'typing';

  return (
    <section className="relative lv2-paper border-b border-slate-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-28 pb-20 lg:pt-36 lg:pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-16 lg:gap-10 items-center">
          {/* ── Copy ───────────────────────────────────────── */}
          <div ref={copyRef} className={copyIn ? 'is-in' : ''}>
            <div className="lv2-reveal flex items-center gap-3" style={{ '--d': '0ms' }}>
              <span className="h-px w-10 bg-[#006A4E]" />
              <span className="lv2-mono text-[11px] font-medium uppercase tracking-[0.18em] text-[#006A4E]">
                IIUC · Academic Cover Studio
              </span>
            </div>

            <h1 className="mt-7 font-display font-extrabold text-slate-900 text-[2.15rem] leading-[1.06] min-[400px]:text-[2.4rem] sm:text-6xl lg:text-[4.25rem] tracking-[-0.035em]">
              <span className="lv2-line-mask"><span style={{ '--d': '80ms' }}>Submission-ready</span></span>
              <span className="lv2-line-mask"><span style={{ '--d': '170ms' }}>covers for every</span></span>
              <span className="lv2-line-mask">
                <span style={{ '--d': '260ms' }}>
                  <span className="lv2-underline">IIUC course.</span>
                </span>
              </span>
            </h1>

            <p className="lv2-reveal mt-7 max-w-md text-base sm:text-lg leading-relaxed text-slate-600" style={{ '--d': '420ms' }}>
              Pick a format, add your course and teacher, and download a print-exact A4 cover as PDF or
              JPG — laid out the way IIUC expects it.
            </p>

            <div className="lv2-reveal mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" style={{ '--d': '520ms' }}>
              <Link to="/create" className="btn-iiuc-primary !px-6 !py-3.5 text-sm">
                Create a cover
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/templates"
                className="lv2-link-arrow inline-flex items-center gap-2 text-sm font-semibold text-slate-800 hover:text-[#006A4E] transition-colors"
              >
                Browse templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <dl className="lv2-reveal mt-14 grid grid-cols-3 max-w-lg border-t border-slate-300/70" style={{ '--d': '640ms' }}>
              {[
                ['05', 'Cover formats'],
                ['A4', '210 × 296 mm'],
                ['Free', 'No sign-in needed'],
              ].map(([k, v], i) => (
                <div key={k} className={`pt-4 ${i > 0 ? 'pl-5 border-l border-slate-300/70' : ''}`}>
                  <dt className="font-display text-2xl font-extrabold tracking-tight text-slate-900">{k}</dt>
                  <dd className="mt-1 lv2-mono text-[11px] uppercase tracking-wider text-slate-500">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* ── Live cover stage ───────────────────────────── */}
          <div ref={stageRef} className={`relative mx-auto w-full max-w-[300px] sm:max-w-[400px] ${copyIn ? 'is-in' : ''}`}>
            <div className="lv2-reveal relative" style={{ '--d': '300ms' }}>
              {/* Sheets underneath */}
              <CoverSheet
                variant="labIndex"
                title="LAB INDEX"
                className="!absolute inset-0 origin-bottom-left"
                style={{ transform: 'translate(-9%, 3%) rotate(-5deg) scale(0.96)' }}
              />
              <CoverSheet
                variant="project"
                title="PROJECT REPORT"
                className="!absolute inset-0 origin-bottom-right"
                style={{ transform: 'translate(8%, 2%) rotate(4deg) scale(0.96)' }}
              />

              {/* Print marks */}
              <div className="hidden sm:block absolute inset-0 pointer-events-none z-20">
                <span className="lv2-crop tl" />
                <span className="lv2-crop tr" />
                <span className="lv2-crop bl" />
                <span className="lv2-crop br" />
                <div className="lv2-ruler-x" />
                <span className="absolute -top-[66px] left-0 lv2-mono text-[10px] text-slate-500">0</span>
                <span className="absolute -top-[66px] right-0 lv2-mono text-[10px] text-slate-500">210 mm</span>
                <div className="lv2-ruler-y" />
                <span
                  className="absolute bottom-0 -left-[62px] lv2-mono text-[10px] text-slate-500 origin-bottom-left whitespace-nowrap"
                  style={{ transform: 'translateX(10px) rotate(-90deg)' }}
                >
                  296 mm
                </span>
              </div>

              {/* Front sheet */}
              <CoverSheet
                key={sampleIdx}
                variant={sample.variant}
                title={sample.title}
                course={pick('course')}
                teacher={teacherVals}
                student={pick('student')}
                active={typing ? activeId : null}
                caret={typing ? activeId : null}
                className={`relative z-10 lv2-swap ${phase === 'out' ? 'is-out' : ''}`}
              />

              {/* Status chip */}
              <div
                className="absolute z-30 -bottom-6 -left-4 sm:-left-10 w-[230px] bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-[0_12px_30px_-12px_rgba(15,23,42,0.25)]"
                aria-live="polite"
              >
                <div className="lv2-mono text-[10px] uppercase tracking-[0.16em] text-slate-400">
                  {isReady ? 'Ready to export' : 'Filling in'}
                </div>
                <div className="mt-1 h-5 relative">
                  <div className={`absolute inset-0 text-sm font-semibold text-slate-800 lv2-stamp ${!isReady ? 'is-on' : ''}`}>
                    {activeField?.hint || 'Starting…'}
                  </div>
                  <div className={`absolute inset-0 flex items-center gap-2 lv2-stamp ${isReady ? 'is-on' : ''}`}>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#006A4E] text-white">PDF</span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#1a1a50] text-[#F3CF45]">JPG</span>
                    <span className="text-xs text-slate-500 font-medium">A4 · print-exact</span>
                  </div>
                </div>
                <div className="mt-2.5 h-[2px] bg-slate-100 overflow-hidden rounded-full">
                  <div
                    className="h-full bg-[#006A4E] origin-left transition-transform duration-200 ease-linear"
                    style={{ transform: `scaleX(${reduced ? 1 : Math.min(1, pos / total)})` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroV2;
