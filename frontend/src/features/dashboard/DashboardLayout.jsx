import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { toast } from 'react-toastify';
import '../landing-v2/landing-v2.css';

export const DashboardLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(user?.role ? user.role.toUpperCase() : '');

  const links = [
    { path: '/dashboard', label: 'Overview' },
    { path: '/dashboard/profile', label: 'Profile' },
    { path: '/dashboard/history', label: 'Cover history' },
    { path: '/dashboard/lab-index-history', label: 'Lab indexes' },
    { path: '/dashboard/templates', label: 'Templates' },
    { path: '/welcome', label: 'Student tour' },
    ...(isAdmin ? [{ path: '/admin', label: 'Admin portal' }] : []),
  ];

  const handleLogout = () => {
    logout();
    toast.info('Signed out');
    navigate('/login');
  };

  return (
    <div className="lv2 min-h-screen bg-white pt-16">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 px-5 py-6 sm:px-8 md:grid-cols-[12.5rem_1fr] md:gap-10 md:py-10">
        {/* Sidebar — a quiet index; becomes a swipeable row on phones */}
        <aside className="md:sticky md:top-24 md:self-start">
          <p className="lv2-mono hidden text-[10.5px] uppercase tracking-[0.16em] text-slate-400 md:block">Student desk</p>

          <nav aria-label="Dashboard" className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:mt-4 md:overflow-visible md:px-0">
            <ul className="flex gap-1.5 md:flex-col md:gap-0">
              {links.map((link, i) => {
                const active = location.pathname === link.path;
                return (
                  <li key={link.path} className="shrink-0">
                    <Link
                      to={link.path}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex items-center gap-3 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors duration-300 md:rounded-none md:border-0 md:border-l-2 md:px-3 md:py-2.5 ${
                        active
                          ? 'border-[#1a1a50] bg-[#1a1a50] text-white md:border-[#006A4E] md:bg-transparent md:text-slate-900'
                          : 'border-slate-200 text-slate-500 hover:text-slate-900 md:border-slate-100 md:hover:border-slate-300'
                      }`}
                    >
                      <span className={`lv2-mono hidden text-[10.5px] md:inline ${active ? 'text-[#006A4E]' : 'text-slate-300 group-hover:text-slate-400'}`}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="mt-6 hidden border-t border-slate-100 pt-4 md:block">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2 text-[13px] font-semibold text-slate-500 transition-colors hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
          <button
            type="button"
            onClick={handleLogout}
            className="mt-10 flex items-center gap-2 text-[13px] font-semibold text-slate-500 hover:text-rose-700 md:hidden"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
