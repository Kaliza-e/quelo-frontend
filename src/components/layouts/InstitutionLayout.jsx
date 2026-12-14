import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Radio,
  Layers,
  PackageSearch,
  Users,
  Menu,
  X,
  ArrowLeft,
  LogOut,
  Building2,
} from 'lucide-react';
import { QueloLogo } from '../brand/QueloBrand';
import { useAuth } from '../../contexts/AuthContext';

const INST_NAV = [
  { label: 'Overview', path: '/institution', icon: LayoutDashboard, exact: true },
  { label: 'Queue Operator Desk', path: '/institution/queue-desk', icon: Radio },
  { label: 'Services & Branches', path: '/institution/services', icon: Layers },
  { label: 'Lost & Found Claims', path: '/institution/lost-found', icon: PackageSearch },
  { label: 'Staff & Reports', path: '/institution/staff', icon: Users },
];

export const InstitutionLayout = ({ children, title, subtitle, action }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { displayName, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isActive = (item) =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path);

  const NavContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#EEF2F1]">
        <Link to="/institution">
          <QueloLogo size="sm" />
        </Link>
        <button
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#64748B] hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <div className="p-3 rounded-xl bg-[#E8F7F4] border border-[#14B8A6]/25 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#082D2B] text-[#14B8A6] flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#0D9488]">Institution Workspace</p>
            <p className="text-xs font-extrabold text-[#082D2B] truncate">City General Health</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
        {INST_NAV.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                active
                  ? 'bg-[#082D2B] text-white'
                  : 'text-[#475569] hover:bg-[#E8F7F4] hover:text-[#082D2B]'
              }`}
            >
              <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#14B8A6]' : 'text-[#64748B]'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-[#EEF2F1] space-y-2">
        <Link
          to="/home"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-[#64748B] hover:bg-[#F8FAF9] hover:text-[#082D2B]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Community App</span>
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out ({displayName})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAF9] text-[#082D2B] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E2E8E7] z-30">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-[#082D2B]/40 backdrop-blur-xs" onClick={() => setDrawerOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl z-10">
            <NavContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#E2E8E7] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl border border-[#E2E8E7] flex items-center justify-center text-[#082D2B]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-[#082D2B] truncate">{title}</h1>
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

export default InstitutionLayout;
