import React from 'react';

// Same department set students can pick in their profile.
const DEPARTMENTS = [
  ['CSE', 'Computer Science & Engineering'],
  ['EEE', 'Electrical & Electronic Engineering'],
  ['CCE', 'Computer & Communication Engineering'],
  ['ETE', 'Electronics & Telecommunication Engineering'],
  ['CE', 'Civil Engineering'],
  ['Pharmacy', ''],
  ['BBA', 'Business Administration'],
  ['LAW', ''],
  ['ELL', 'English Language & Literature'],
  ['Economics & Banking', ''],
  ['Finance & Banking', ''],
  ['QSIS', 'Quranic Sciences & Islamic Studies'],
  ['DIS', 'Dawah & Islamic Studies'],
  ['SHIS', 'Sciences of Hadith & Islamic Studies'],
];

const Row = ({ hidden }) => (
  <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
    {DEPARTMENTS.map(([code, name]) => (
      <li key={code} className="flex items-center gap-3 px-7">
        <span className="font-display font-extrabold text-slate-900 text-lg tracking-tight">{code}</span>
        {name && <span className="text-sm text-slate-500 whitespace-nowrap">{name}</span>}
        <span className="ml-7 h-1 w-1 rounded-full bg-[#006A4E]/50" />
      </li>
    ))}
  </ul>
);

export const DepartmentRibbon = () => (
  <section className="bg-white border-b border-slate-200">
    <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-8 flex items-center gap-3">
      <span className="lv2-mono text-[11px] uppercase tracking-[0.18em] text-slate-500">
        One cover studio for every department
      </span>
      <span className="h-px flex-1 bg-slate-200" />
    </div>
    <div className="lv2-marquee overflow-hidden py-7">
      <div className="lv2-marquee-track">
        <Row />
        <Row hidden />
      </div>
    </div>
  </section>
);

export default DepartmentRibbon;
