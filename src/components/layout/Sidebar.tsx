import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  AlertTriangle,
  Siren,
  Radio,
  Users,
  FileText,
  Zap,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard', roles: ['admin', 'officer', 'emergency_responder', 'user'] },
  { to: '/accidents', icon: <AlertTriangle className="w-5 h-5" />, label: 'Accidents', roles: ['admin', 'officer', 'emergency_responder'] },
  { to: '/report', icon: <FileText className="w-5 h-5" />, label: 'Report Incident', roles: ['admin', 'officer', 'emergency_responder', 'user'] },
  { to: '/emergency-services', icon: <Siren className="w-5 h-5" />, label: 'Emergency Services', roles: ['admin', 'officer', 'emergency_responder'] },
  { to: '/dispatch', icon: <Radio className="w-5 h-5" />, label: 'Dispatch', roles: ['admin', 'officer', 'emergency_responder'] },
  { to: '/users', icon: <Users className="w-5 h-5" />, label: 'User Management', roles: ['admin', 'officer'] },
];

export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const { user } = useAuth();
  const userRole = user?.role ?? 'user';

  const visibleItems = navItems.filter((item) => item.roles.includes(userRole));

  return (
    <aside
      className={clsx(
        'fixed left-0 top-0 h-full z-40 flex flex-col bg-slate-900 border-r border-slate-700/50 transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-700/50">
        <div className="w-8 h-8 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold text-slate-100 leading-tight">SmartResponse</p>
            <p className="text-xs text-slate-500">Emergency System</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className={clsx('space-y-0.5', collapsed ? 'px-2' : 'px-3')}>
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl py-2.5 transition-all duration-150 group relative',
                  collapsed ? 'px-2.5 justify-center' : 'px-3',
                  isActive
                    ? 'sidebar-item-active text-rose-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={clsx('flex-shrink-0', isActive ? 'text-rose-400' : '')}>
                    {item.icon}
                  </span>
                  {!collapsed && (
                    <span className="text-sm font-medium">{item.label}</span>
                  )}
                  {!collapsed && isActive && (
                    <ChevronRight className="w-3 h-3 ml-auto opacity-60" />
                  )}
                  {/* Tooltip when collapsed */}
                  {collapsed && (
                    <div className="absolute left-full ml-2 px-2 py-1 bg-slate-700 text-slate-200 text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
                      {item.label}
                    </div>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* User role chip */}
      {!collapsed && user && (
        <div className="px-4 py-4 border-t border-slate-700/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{user.fullName}</p>
              <p className="text-xs text-slate-500 capitalize">{user.role.replace('_', ' ')}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
