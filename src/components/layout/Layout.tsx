import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { clsx } from 'clsx';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/accidents': 'Accidents',
  '/report': 'Report Incident',
  '/emergency-services': 'Emergency Services',
  '/dispatch': 'Dispatch Center',
  '/users': 'User Management',
  '/profile': 'My Profile',
};

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const title = pageTitles[location.pathname] ?? '';

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      <Sidebar collapsed={collapsed} />

      <div
        className={clsx(
          'flex flex-col flex-1 min-w-0 transition-all duration-300',
          collapsed ? 'ml-16' : 'ml-64'
        )}
      >
        <Header onToggleSidebar={() => setCollapsed(!collapsed)} title={title} />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
