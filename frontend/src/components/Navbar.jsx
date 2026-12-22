import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, ChevronDown, LayoutDashboard, History, Bell, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { toast } from 'react-toastify';
import iiucLogo from '../Image/logo.png';
import { releaseVersion, releaseSeenKey, RELEASE_SEEN_EVENT } from '../config/release';

const NAV_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'Templates', path: '/templates' },
  { name: 'Features', path: '/features' },
  { name: 'About', path: '/about' },
  { name: 'Feedback', path: '/feedback' },
];

const openReleaseNotes = () => window.dispatchEvent(new CustomEvent('open-release-notes'));

// "Md. Ali Azgor" -> "Ali": skip common name prefixes so the chip shows a real first name.
const NAME_PREFIX = /^(md\.?|mohammad|mohammed|muhammad|mohd\.?|mst\.?|mosammat|mrs?\.?|ms\.?|dr\.?|sk\.?|sheikh)$/i;
const shortName = (name) => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  return parts.find((p) => !NAME_PREFIX.test(p)) || parts[0] || 'Student';
};

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hasUnread, setHasUnread] = useState(() => !localStorage.getItem(releaseSeenKey));
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    toast.info('Signed out');
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onSeen = () => setHasUnread(false);
    window.addEventListener(RELEASE_SEEN_EVENT, onSeen);
    return () => window.removeEventListener(RELEASE_SEEN_EVENT, onSeen);
  }, []);

  // Mobile menu: lock page scroll and close on Escape.
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && setIsMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isMenuOpen]);

  const isActive = (path) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path));
  const onCreate = location.pathname.startsWith('/create');
  const solid = scrolled || isMenuOpen;

  return (
    <>
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-[background-color,border-color,box-shadow] duration-300 border-b ${
        solid
          ? 'bg-white/90 backdrop-blur-md border-slate-200 shadow-[0_8px_24px_-18px_rgba(15,23,42,0.25)]'
          : 'bg-white/70 backdrop-blur-sm border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-6">
          {/* Brand */}
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 shrink-0">
            <img src={iiucLogo} alt="IIUC crest" className="w-9 h-9 object-contain" />
            <span className="leading-none">
              <span className="block font-display text-[15px] font-extrabold text-slate-900 tracking-tight">IIUC Cover Page</span>
              <span className="block mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#006A4E]" style={{ fontFamily: "'IBM Plex Mono', ui-monospace, monospace" }}>
                Cover studio
              </span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={active ? 'page' : undefined}
                  className={`group relative px-3 py-2 text-sm font-semibold transition-colors ${
                    active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute left-3 right-3 -bottom-px h-[2px] bg-[#006A4E] origin-left transition-transform duration-300 ${
                      active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-hover:bg-slate-300'
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-2">
            <button
              type="button"
              onClick={openReleaseNotes}
              className="relative h-9 w-9 grid place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title={`What's new in version ${releaseVersion}`}
              aria-label={`What's new in version ${releaseVersion}`}
            >
              <Bell className="h-4 w-4" />
              {hasUnread && <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-[#F3CF45] ring-2 ring-white" />}
            </button>

            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  aria-expanded={isProfileDropdownOpen}
                  className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-slate-200 bg-white hover:border-slate-400 text-sm font-semibold text-slate-800 transition-colors"
                >
                  <span className="w-7 h-7 rounded-full bg-[#1a1a50] text-[#F3CF45] grid place-items-center text-xs font-bold">
                    {shortName(user?.name).charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">{shortName(user?.name)}</span>
                  <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-[0_24px_48px_-20px_rgba(15,23,42,0.35)] border border-slate-200 py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                    </div>
                    {[
                      ['/dashboard', 'Student dashboard', LayoutDashboard],
                      ['/dashboard/profile', 'Academic profile', User],
                      ['/dashboard/history', 'Cover history', History],
                    ].map((item) => {
                      const [to, label] = item;
                      const Icon = item[2];
                      return (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setIsProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#006A4E]"
                      >
                        <Icon className="h-4 w-4" />
                        {label}
                      </Link>
                      );
                    })}
                    <div className="pt-1 border-t border-slate-100 mt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors">
                Sign in
              </Link>
            )}

            <Link
              to="/create"
              aria-current={onCreate ? 'page' : undefined}
              className={`ml-1 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                onCreate ? 'bg-[#1a1a50] text-white' : 'bg-[#006A4E] text-white hover:bg-[#00523d]'
              }`}
            >
              Create a cover
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden h-10 w-10 -mr-2 grid place-items-center rounded-full text-slate-800 hover:bg-slate-100"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

    </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div
          id="mobile-menu"
          className="md:hidden fixed inset-x-0 top-16 bottom-0 z-50 bg-white overflow-y-auto"
          style={{ animation: 'lv2-menu-in 0.35s cubic-bezier(0.2, 0.7, 0.2, 1)' }}
        >
          <style>{`@keyframes lv2-menu-in { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
            @media (prefers-reduced-motion: reduce) { #mobile-menu { animation: none !important; } }`}</style>
          <div className="px-5 pt-4 pb-8 flex flex-col min-h-full">
            <ul className="border-t border-slate-200">
              {[...NAV_LINKS.slice(0, 1), { name: 'Create a cover', path: '/create' }, ...NAV_LINKS.slice(1)].map((link, i) => {
                const active = link.path === '/create' ? onCreate : isActive(link.path);
                return (
                  <li key={link.path} className="border-b border-slate-200">
                    <Link
                      to={link.path}
                      onClick={() => setIsMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className="flex items-baseline gap-4 py-4"
                    >
                      <span className={`font-mono text-[11px] ${active ? 'text-[#006A4E]' : 'text-slate-400'}`} style={{ fontFamily: "'IBM Plex Mono', ui-monospace, monospace" }}>
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className={`font-display font-extrabold text-[1.75rem] tracking-[-0.03em] ${active ? 'text-[#006A4E]' : 'text-slate-900'}`}>
                        {link.name}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                openReleaseNotes();
              }}
              className="mt-6 flex items-center gap-2 text-sm font-semibold text-slate-700"
            >
              <Bell className="h-4 w-4 text-[#006A4E]" />
              What&rsquo;s new in version {releaseVersion}
            </button>

            <div className="mt-auto pt-10 space-y-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 w-full h-12 rounded-xl bg-[#1a1a50] text-white text-sm font-semibold"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Student dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="w-full h-12 rounded-xl border border-slate-200 text-sm font-semibold text-red-600"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center w-full h-12 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900"
                >
                  Sign in with IIUC account
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
