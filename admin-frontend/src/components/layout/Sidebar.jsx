import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Calculator,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  HeartPulse,
  Home,
  Landmark,
  LayoutDashboard,
  Leaf,
  LogOut,
  MessageSquare,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission } from '../../utils/permissions';

export const MENU_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, perm: 'dashboard:view' },
  { to: '/guides', label: 'Beginner Guide', icon: BookOpen, perm: 'guides:manage' },
  { to: '/breeds', label: 'Cattle Breeds', icon: Sparkles, perm: 'breeds:manage' },
  { to: '/feeding', label: 'Feeding & Nutrition', icon: Leaf, perm: 'feeding:manage' },
  { to: '/healthcare', label: 'Healthcare', icon: HeartPulse, perm: 'healthcare:manage' },
  { to: '/shed-planner', label: 'Cow Shed Planner', icon: Home, perm: 'sheds:manage' },
  { to: '/calculator', label: 'Investment Calculator', icon: Calculator, perm: 'calculator:manage' },
  { to: '/schemes', label: 'Government Schemes', icon: Landmark, perm: 'schemes:manage' },
  { to: '/farmer-stories', label: 'Farmer Stories & Videos', icon: Video, perm: 'stories:manage' },
  { to: '/surveys', label: 'Farmer Surveys', icon: ClipboardList, perm: 'surveys:manage' },
  { to: '/community', label: 'Community Q&A', icon: MessageSquare, perm: 'community:manage' },
  { to: '/users', label: 'User Management', icon: Users, perm: 'users:manage' },
  { to: '/admins', label: 'Admin Management', icon: ShieldCheck, perm: 'admins:manage' },
  { to: '/settings', label: 'Website Settings', icon: Settings, perm: 'settings:manage' },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3, perm: 'reports:view' },
];

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const renderInner = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#155B35] text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-white/15 px-4 py-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/assets/hasumitra-logo-dark.jpg"
            alt="HasuMitra"
            className={`${collapsed && !isMobile ? 'h-9 w-9' : 'h-11 w-11'} shrink-0 rounded-xl border border-white/15 object-cover shadow-sm`}
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <div className="truncate text-sm font-extrabold tracking-tight text-white">
                HasuMitra <span className="font-semibold text-[#F2C45B]">ಹಸುಮಿತ್ರ</span>
              </div>
              <div className="truncate text-[10px] text-[#e7f0e3]">
                Your trusted dairy farming companion.
              </div>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            onClick={onCloseMobile}
            className="rounded-lg p-1 text-white/80 hover:bg-white/10"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5" aria-label="Admin navigation">
        {MENU_ITEMS.map((item) => {
          const allowed = hasPermission(user?.role, item.perm);
          if (!allowed) return null;
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => isMobile && onCloseMobile()}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#F2C45B] text-[#26332A] shadow-xs'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                } ${collapsed && !isMobile ? 'justify-center' : ''}`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Logout Button */}
      <div className="border-t border-white/15 p-2.5">
        <button
          onClick={handleLogout}
          title={collapsed && !isMobile ? 'Logout' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#ffe8d6] hover:bg-white/10 hover:text-white ${
            collapsed && !isMobile ? 'justify-center' : ''
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block lg:sticky lg:top-0 lg:h-screen shrink-0 transition-[width] duration-200 shadow-lg ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        {renderInner(false)}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#26332A]/45 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
        >
          <div className="h-full w-64 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {renderInner(true)}
          </div>
        </div>
      )}
    </>
  );
}
