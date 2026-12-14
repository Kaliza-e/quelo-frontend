import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Globe,
  Building2,
  Users,
  FileCheck2,
  Menu,
  X,
  ArrowLeft,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { QueloLogo } from '../brand/QueloBrand';
import { useAuth } from '../../contexts/AuthContext';

const PLATFORM_NAV = [
  { label: 'Global Overview', path: '/platform', icon: Globe, exact: true },
  { label: 'Institutions & Approvals', path: '/platform/institutions', icon: Building2 },
  { label: 'Users & Roles', path: '/platform/users', icon: Users },
  { label: 'Audit & Settings', path: '/platform/audit', icon: FileCheck2 },
];

export const PlatformLayout = ({ children, title, subtitle, action }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { displayName, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const NavContent = () => (
    <div className="flex flex-col h-full bg-[#082D2B] text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <Link to="/platform">
          <QueloLogo size="sm" variant="light" />
        </Link>
        <button
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-teal-200 hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <div className="p-3 rounded-xl bg-white/10 border border-white/15 flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#14B8A6] flex-shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#14B8A6]">Global Governance</p>
            <p className="text-xs font-extrabold text-white truncate">Platform Admin</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {PLATFORM_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#14B8A6] text-[#082D2B]'
                  : 'text-teal-100/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#082D2B]' : 'text-[#14B8A6]'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-white/10 space-y-2">
        <Link
          to="/home"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-teal-100/80 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Community App</span>
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out ({displayName})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#082D2B] flex">
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 z-30">
        <NavContent />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#082D2B]/50 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            <NavContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-[#E2E8E7] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E2E8E7] flex items-center justify-center text-[#082D2B]"
              aria-label="Open platform menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold text-[#082D2B] truncate">{title}</h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-[#082D2B] text-[#14B8A6] text-[10px] font-bold uppercase tracking-wider">
                  Platform Admin
                </span>
              </div>
              {subtitle && <p className="text-xs text-[#64748B] truncate hidden sm:block">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5">{action}</div>
        </header>

        <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
};

export default PlatformLayout;
