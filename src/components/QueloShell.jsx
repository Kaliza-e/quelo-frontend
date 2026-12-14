import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Ticket,
  Search,
  Activity as ActivityIcon,
  User,
  Bell,
  Building2,
  ShieldCheck,
  LogOut,
  LogIn,
  ChevronRight,
  CheckCircle2,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Download,
} from 'lucide-react';
import { QueloLogo, QueloAppIcon } from './brand/QueloBrand';
import { useAuth } from '../contexts/AuthContext';
import { usePwa } from '../contexts/PwaContext';
import { queloNotify } from '../services/queloNotify';
import { PwaStatusBanner } from './pwa/PwaStatusBanner';
import { resolveAssetUrl } from '../services/queloApi';

const NAV_ITEMS = [
  { label: 'Home', path: '/home', icon: Home },
  { label: 'Queues', path: '/queues', icon: Ticket },
  { label: 'Lost & Found', path: '/lost-found', icon: Search },
  { label: 'Activity', path: '/activity', icon: ActivityIcon },
  { label: 'Profile', path: '/profile', icon: User },
];

export const QueloShell = ({ children, title, subtitle, headerAction }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isInstitutionAdmin, isOperator, isPlatformAdmin, displayName, logout } = useAuth();
  const { canInstall, promptInstall } = usePwa() || {};

  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('quelo_sidebar_collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('quelo_sidebar_collapsed', next ? '1' : '0');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const onOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const onEscape = (e) => {
      if (e.key === 'Escape') {
        setNotifOpen(false);
        setMobileDrawerOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEscape);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEscape);
    };
  }, []);

  const isActive = (path) => {
    if (path === '/home') return location.pathname === '/' || location.pathname === '/home';
    return location.pathname.startsWith(path);
  };

  const initials = (displayName || 'Q').charAt(0).toUpperCase();
  const fullName =
    user?.firstName || user?.lastName
      ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
      : displayName;

  const handleLogout = () => {
    setMobileDrawerOpen(false);
    logout();
    queloNotify.info({
      title: 'Signed out',
      description: 'You have been safely signed out of your Quelo account.',
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F8F7] text-[#102D2A] flex flex-col lg:flex-row">
      {/* ── Refined Collapsible Desktop Sidebar ── */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-[#E4ECE9] z-30 transition-all duration-200 ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-64'
        }`}
      >
        {/* Brand + Collapse Toggle */}
        <div
          className={`h-16 flex items-center border-b border-[#E4ECE9] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/home"
            title="Quelo Home"
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE] rounded-xl"
          >
            {collapsed ? <QueloAppIcon size={34} /> : <QueloLogo size="sm" showTagline />}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
              className="w-8 h-8 rounded-lg text-[#71818A] hover:text-[#102D2A] hover:bg-[#F5F8F7] flex items-center justify-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE]"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav aria-label="Sidebar navigation" className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
          {collapsed && (
            <button
              type="button"
              onClick={toggleCollapsed}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="w-full h-9 mb-2 rounded-xl text-[#71818A] hover:text-[#102D2A] hover:bg-[#F5F8F7] flex items-center justify-center transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}

          {!collapsed && (
            <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#71818A]">
              Workspace
            </p>
          )}

          {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                title={collapsed ? label : undefined}
                aria-label={label}
                className={`group relative flex items-center rounded-xl text-[13px] transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE] ${
                  collapsed ? 'justify-center h-11 px-0' : 'gap-3 px-3.5 py-2.5'
                } ${
                  active
                    ? 'bg-[#E8F7F4] text-[#073B36] font-semibold'
                    : 'text-[#52656A] font-medium hover:bg-[#F5F8F7] hover:text-[#102D2A]'
                }`}
              >
                {active && (
                  <span
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#12BFAE]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${
                    active ? 'text-[#073B36]' : 'text-[#71818A] group-hover:text-[#102D2A]'
                  }`}
                />
                {!collapsed && <span className="flex-1 truncate">{label}</span>}
              </Link>
            );
          })}

          {/* Role-Based Management Workspaces */}
          {(isOperator || isInstitutionAdmin || isPlatformAdmin) && (
            <div className="pt-4 mt-4 border-t border-[#E4ECE9] space-y-1">
              {!collapsed && (
                <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#71818A]">
                  Administration
                </p>
              )}
              {(isOperator || isInstitutionAdmin) && (
                <Link
                  to="/institution"
                  title={collapsed ? 'Institution Desk' : undefined}
                  className={`flex items-center rounded-xl text-[13px] font-semibold text-[#073B36] hover:bg-[#E8F7F4]/70 transition-colors ${
                    collapsed ? 'justify-center h-11 px-0' : 'justify-between gap-2 px-3.5 py-2.5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Building2 className="w-[18px] h-[18px] text-[#12BFAE]" />
                    {!collapsed && <span>Institution Desk</span>}
                  </span>
                  {!collapsed && <ChevronRight className="w-3.5 h-3.5 text-[#71818A]" />}
                </Link>
              )}
              {isPlatformAdmin && (
                <Link
                  to="/platform"
                  title={collapsed ? 'Platform Admin' : undefined}
                  className={`flex items-center rounded-xl text-[13px] font-semibold text-[#102D2A] hover:bg-[#F5F8F7] transition-colors ${
                    collapsed ? 'justify-center h-11 px-0' : 'justify-between gap-2 px-3.5 py-2.5'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck className="w-[18px] h-[18px] text-[#073B36]" />
                    {!collapsed && <span>Platform Admin</span>}
                  </span>
                  {!collapsed && <ChevronRight className="w-3.5 h-3.5 text-[#71818A]" />}
                </Link>
              )}
            </div>
          )}
        </nav>

        {/* Bottom User Profile & Sign Out */}
        <div className="p-3 border-t border-[#E4ECE9]">
          {isAuthenticated ? (
            collapsed ? (
              <div className="flex flex-col items-center gap-2">
                <Link
                  to="/profile"
                  title={`${fullName} — Profile`}
                  className="w-9 h-9 rounded-full bg-[#073B36] text-white text-xs font-bold flex items-center justify-center overflow-hidden"
                >
                  {user?.avatarUrl ? (
                    <img src={resolveAssetUrl(user.avatarUrl)} alt={fullName} className="w-full h-full object-cover" />
                  ) : (
                    initials
                  )}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Sign out"
                  aria-label="Sign out"
                  className="p-2 rounded-lg text-[#71818A] hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F5F8F7] border border-[#E4ECE9]">
                <Link to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1 group">
                  <div className="w-9 h-9 rounded-full bg-[#073B36] text-white text-xs font-bold flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {user?.avatarUrl ? (
                      <img src={resolveAssetUrl(user.avatarUrl)} alt={fullName} className="w-full h-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#102D2A] truncate group-hover:text-[#073B36]">
                      {fullName}
                    </p>
                    <p className="text-[11px] text-[#71818A] truncate">{user?.email || 'Member'}</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="p-2 rounded-lg text-[#71818A] hover:text-rose-600 hover:bg-rose-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE]"
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )
          ) : (
            <Link
              to="/login"
              title="Sign In to Quelo"
              className={`quelo-btn-primary w-full text-xs py-2.5 ${collapsed ? '!px-0' : ''}`}
            >
              <LogIn className="w-4 h-4 text-[#12BFAE]" />
              {!collapsed && <span>Sign In to Quelo</span>}
            </Link>
          )}
        </div>
      </aside>

      {/* ── Mobile Secondary Drawer ── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#062E2B]/45 backdrop-blur-xs"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[82vw] bg-white h-full shadow-2xl z-10 flex flex-col justify-between p-4 pt-safe pb-safe">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-[#E4ECE9]">
                <QueloLogo size="sm" showTagline />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close navigation drawer"
                  className="w-8 h-8 rounded-lg text-[#71818A] hover:bg-[#F5F8F7] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1">
                {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
                  const active = isActive(path);
                  return (
                    <Link
                      key={path}
                      to={path}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm ${
                        active ? 'bg-[#E8F7F4] text-[#073B36] font-semibold' : 'text-[#52656A] font-medium'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#12BFAE]" />
                      <span>{label}</span>
                    </Link>
                  );
                })}
              </div>

              {(isOperator || isInstitutionAdmin || isPlatformAdmin) && (
                <div className="pt-4 border-t border-[#E4ECE9] space-y-1">
                  <p className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-[#71818A]">
                    Administration
                  </p>
                  {(isOperator || isInstitutionAdmin) && (
                    <Link
                      to="/institution"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#073B36] bg-[#E8F7F4]/60"
                    >
                      <Building2 className="w-4 h-4 text-[#12BFAE]" />
                      <span>Institution Desk</span>
                    </Link>
                  )}
                  {isPlatformAdmin && (
                    <Link
                      to="/platform"
                      onClick={() => setMobileDrawerOpen(false)}
                      className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#102D2A] bg-[#F5F8F7]"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#073B36]" />
                      <span>Platform Admin</span>
                    </Link>
                  )}
                </div>
              )}

              {canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    void promptInstall();
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#073B36] text-white text-xs font-semibold"
                >
                  <Download className="w-4 h-4 text-[#12BFAE]" />
                  <span>Install Quelo App</span>
                </button>
              )}
            </div>

            <div className="pt-4 border-t border-[#E4ECE9]">
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out ({displayName})</span>
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="quelo-btn-primary w-full text-xs"
                >
                  Sign In to Quelo
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* ── Main Content Column ── */}
      <div
        className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        {/* Clean Top Header Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-[#E4ECE9] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E4ECE9] bg-white flex items-center justify-center text-[#102D2A]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link to="/home" className="lg:hidden flex-shrink-0">
              <QueloLogo size="sm" />
            </Link>
            <div className="hidden lg:block min-w-0">
              {title && (
                <h1 className="text-base font-bold text-[#102D2A] truncate leading-tight">
                  {title}
                </h1>
              )}
              {subtitle && <p className="text-xs text-[#71818A] truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {headerAction}

            {/* Notification Popover Trigger */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-expanded={notifOpen}
                aria-label="Toggle notifications"
                className="w-9 h-9 rounded-xl border border-[#E4ECE9] bg-white hover:bg-[#F5F8F7] flex items-center justify-center text-[#102D2A] relative transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#12BFAE]"
              >
                <Bell className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-[#12BFAE] absolute top-2 right-2" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-[#E4ECE9] shadow-[0_14px_34px_-10px_rgba(7,59,54,0.16)] overflow-hidden z-40 quelo-auth-enter">
                  <div className="px-4 py-3 border-b border-[#E4ECE9] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#102D2A]">Notifications</span>
                    <Link
                      to="/activity"
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] font-semibold text-[#073B36] hover:text-[#12BFAE]"
                    >
                      View activity
                    </Link>
                  </div>

                  <div className="divide-y divide-[#F0F5F3] text-xs">
                    <div className="p-3.5 flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
                        <Bell className="w-3.5 h-3.5 text-[#12BFAE]" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#102D2A]">Queue turn alerts active</p>
                        <p className="text-[#71818A] mt-0.5 leading-relaxed">
                          Updates appear automatically as your ticket progresses.
                        </p>
                      </div>
                    </div>

                    <div className="p-3.5 flex items-start gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#E8F7F4] text-[#073B36] flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#12BFAE]" />
                      </div>
                      <div>
                        <p className="font-semibold text-[#102D2A]">Private claim protection</p>
                        <p className="text-[#71818A] mt-0.5 leading-relaxed">
                          Ownership verification details stay restricted to institution staff.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {!isAuthenticated && (
              <Link to="/login" className="lg:hidden quelo-btn-primary text-xs !px-3.5 !py-2">
                Sign In
              </Link>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <PwaStatusBanner />
          {children}
        </main>
      </div>

      {/* ── Mobile Bottom 5-Tab Navigation Bar ── */}
      <nav
        aria-label="Primary navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E4ECE9] px-2 pt-1.5 pb-safe"
      >
        <div className="max-w-lg mx-auto grid grid-cols-5 gap-1">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            return (
              <Link
                key={path}
                to={path}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-colors ${
                  active ? 'text-[#073B36]' : 'text-[#71818A] hover:text-[#102D2A]'
                }`}
              >
                <div
                  className={`w-10 h-7 rounded-full flex items-center justify-center transition-colors ${
                    active ? 'bg-[#E8F7F4]' : ''
                  }`}
                >
                  <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#12BFAE] stroke-[2.3]' : ''}`} />
                </div>
                <span className={`text-[10px] mt-0.5 leading-none ${active ? 'font-bold text-[#073B36]' : 'font-medium'}`}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default QueloShell;
