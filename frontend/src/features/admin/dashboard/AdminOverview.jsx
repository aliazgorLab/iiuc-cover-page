import React from 'react';
import { Users, FileText, BookOpen, GraduationCap, Building2, TrendingUp, Clock } from 'lucide-react';
import { StatsCard } from '../components/StatsCard';
import { useAdminData } from '../useAdminData';

const fmt = (n) => (n != null ? n.toLocaleString() : '—');
const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const TYPE_COLORS = {
  ASSIGNMENT: { bar: 'bg-blue-500',   badge: 'bg-blue-50 text-blue-700 border-blue-100' },
  LAB_REPORT: { bar: 'bg-purple-500', badge: 'bg-purple-50 text-purple-700 border-purple-100' },
  LAB_INDEX:  { bar: 'bg-amber-500',  badge: 'bg-amber-50 text-amber-700 border-amber-100' },
  PROJECT:    { bar: 'bg-[#006A4E]',  badge: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
};

const DEPT_PALETTE = ['bg-[#006A4E]', 'bg-[#1a1a50]', 'bg-amber-500', 'bg-blue-500', 'bg-purple-500', 'bg-rose-500'];

const MODULE_ICON = {
  STUDENTS:  '👨‍🎓',
  TEACHERS:  '👨‍🏫',
  COURSES:   '📚',
  TEMPLATES: '📄',
  SYSTEM:    '⚙️',
  AUTH:      '🔐',
};

const CssBar = ({ label, count, max, color, badge }) => {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className={`font-bold px-2 py-0.5 rounded border text-[10px] ${badge}`}>{label}</span>
        <span className="font-black text-slate-700">{fmt(count)} <span className="text-slate-400 font-medium">({pct}%)</span></span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} rounded-full transition-all duration-700`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const AdminOverview = () => {
  const { data: analytics, loading, error, retry } = useAdminData('analytics');
  const activityFeed = useAdminData('activity/recent');
  const activity = activityFeed.data || [];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { overview = {}, kpi = {}, coversByType = [], coversByDept = [] } = analytics || {};
  const ov = { ...kpi, ...overview };
  const maxType = ov.totalCovers;
  const maxDept = ov.totalCovers;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-lg font-black text-slate-900">Dashboard Overview</h1>
        <p className="text-xs text-slate-500 font-medium mt-0.5">Real-time IIUC platform metrics & operational telemetry</p>
      </div>

      {error ? (<div role="alert" className="rounded-xl border border-amber-200 bg-white p-5"><p>{error}</p><button className="mt-2 text-sm font-bold text-[#006A4E]" onClick={retry}>Retry dashboard metrics</button></div>) : (<>
      {/* Primary Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard label="Total Students" value={fmt(ov.totalStudents)} icon={Users} color="navy" sub="Registered accounts" />
        <StatsCard label="Active Teachers" value={fmt(ov.totalTeachers)} icon={GraduationCap} color="emerald" sub="Faculty members" />
        <StatsCard label="Courses" value={fmt(ov.totalCourses)} icon={BookOpen} color="slate" sub="Academic courses" />
        <StatsCard label="Covers Generated" value={fmt(ov.totalCovers)} icon={FileText} color="amber" sub={`${fmt(ov.todayCovers)} today`} />
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatsCard label="This Week" value={fmt(ov.weekCovers)} icon={TrendingUp} color="emerald" sub="Covers this week" />
        <StatsCard label="Departments" value={fmt(ov.totalDepartments)} icon={Building2} color="navy" sub="Represented by students" />
        <StatsCard label="Today's Covers" value={fmt(ov.todayCovers)} icon={Clock} color="amber" sub="Generated today" />
        <StatsCard label="Active Students" value={fmt(ov.activeStudents)} icon={Users} color="emerald" sub="Accounts with active status" />
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Cover Type Breakdown */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-[#006A4E]" />
            <h3 className="text-sm font-black text-slate-900">Cover Generation by Type</h3>
          </div>
          {coversByType.length === 0 ? (
            <div className="py-8 text-center">
              <FileText className="h-8 w-8 text-slate-200 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-medium">No cover data yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {coversByType.map((item) => (
                <CssBar
                  key={item._id}
                  label={item._id || 'OTHER'}
                  count={item.count}
                  max={maxType}
                  color={(TYPE_COLORS[item._id] || { bar: 'bg-slate-400' }).bar}
                  badge={(TYPE_COLORS[item._id] || { badge: 'bg-slate-50 text-slate-600 border-slate-200' }).badge}
                />
              ))}
            </div>
          )}
        </div>

        {/* Department Usage */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Building2 className="h-4 w-4 text-[#1a1a50]" />
            <h3 className="text-sm font-black text-slate-900">Cover Usage by Department</h3>
          </div>
          {coversByDept.length === 0 ? (
            <div className="py-8 text-center">
              <Building2 className="h-8 w-8 text-slate-200 mx-auto mb-2" />
              <p className="text-xs text-slate-400 font-medium">No department data yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {coversByDept.map((item, i) => (
                <CssBar
                  key={item._id || i}
                  label={item._id || 'Unknown'}
                  count={item.count}
                  max={maxDept}
                  color={DEPT_PALETTE[i % DEPT_PALETTE.length]}
                  badge="bg-slate-50 text-slate-700 border-slate-200"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      </>)}

      {/* Recent Activity Feed */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-black text-slate-900">Recent Admin Activity</h3>
          </div>
          <a href="/admin/activity" className="text-[11px] font-bold text-[#006A4E] hover:underline">View all →</a>
        </div>
        {activityFeed.error ? (
          <p role="alert">{activityFeed.error} <button onClick={activityFeed.retry}>Retry activity</button></p>
        ) : activityFeed.loading ? <p>Loading activity...</p> : activity.length === 0 ? (
          <div className="py-6 text-center">
            <Clock className="h-7 w-7 text-slate-200 mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-medium">No admin actions recorded yet.</p>
          </div>
        ) : (
          <div className="space-y-0 divide-y divide-slate-50">
            {activity.map((log) => (
              <div key={log._id} className="flex items-start gap-3 py-2.5">
                <div className="w-7 h-7 rounded-full bg-[#1a1a50] text-white flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                  {MODULE_ICON[log.module] || '⚙️'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-800 leading-snug">{log.description}</p>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                    by <span className="font-bold text-slate-600">{log.adminName}</span> · {fmtDate(log.createdAt)}
                  </p>
                </div>
                <span className="text-[9px] font-bold px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded uppercase flex-shrink-0">
                  {log.module}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOverview;
