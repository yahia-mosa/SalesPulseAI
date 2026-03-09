import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Briefcase, CheckSquare, Megaphone, LogOut, PieChart, ClipboardList, Settings } from 'lucide-react';
import { useAuth } from '../../services/authService';

// This component acts as the Top Navigation Bar
export const Sidebar: React.FC = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/customers', label: 'Customers', icon: Users },
    { path: '/sales', label: 'Sales', icon: Briefcase },
    { path: '/tasks', label: 'Tasks', icon: CheckSquare },
    { path: '/marketing', label: 'Marketing', icon: Megaphone },
    { path: '/surveys', label: 'Surveys', icon: ClipboardList },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white border-b border-slate-200 shadow-sm transition-all">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-100">
            <PieChart size={20} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-slate-900 leading-none">SalesPulse</span>
            <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase">Enterprise</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 mx-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-100 text-indigo-700'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon 
                    size={18} 
                    className={`transition-colors ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} 
                  />
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Actions */}
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 border-r border-slate-200 pr-4 mr-1">
            <div className="flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-900">{user?.firstName} {user?.lastName}</span>
              <span className="text-xs font-medium text-slate-500">{user?.role}</span>
            </div>
            <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm overflow-hidden">
                {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" className="h-full w-full object-cover" />
                ) : (
                    <span>{user?.firstName?.[0] || 'U'}</span>
                )}
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-50 hover:text-red-600 transition-colors"
            title="Sign Out"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>
    </header>
  );
};