
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Video, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut, 
  ChevronLeft,
  ChevronRight,
  MonitorPlay,
  X
} from 'lucide-react';

interface SidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  isMobile?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ collapsed, setCollapsed, isMobile, onClose }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    navigate('/login');
    if (onClose) onClose();
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Videos', path: '/videos', icon: Video },
    { name: 'Users', path: '/users', icon: Users },
    { name: 'Payments', path: '/payments', icon: CreditCard },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const sidebarClasses = isMobile 
    ? "fixed inset-y-0 left-0 w-64 sm:w-72 bg-white dark:bg-navy-800 border-r border-gray-200 dark:border-navy-700 z-[100] flex flex-col transform transition-transform duration-300 ease-in-out"
    : `fixed left-0 top-0 h-full bg-white dark:bg-navy-800 border-r border-gray-200 dark:border-navy-700 transition-all duration-300 z-50 flex flex-col ${
        collapsed ? 'w-20' : 'w-64'
      }`;

  return (
    <div className={sidebarClasses}>
      {/* Logo */}
      <div className="p-4 sm:p-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <MonitorPlay size={20} className="text-white" />
          </div>
          {(!collapsed || isMobile) && (
            <span className="font-bold text-xl tracking-tight text-gray-900 dark:text-white">SORA Panel</span>
          )}
        </div>
        {isMobile && (
          <button onClick={onClose}          className="p-2 text-gray-600 dark:text-muted hover:bg-gray-100 dark:hover:bg-navy-700 rounded-lg hover:scale-[1.02] transition-all">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 mt-3 sm:mt-4">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={isMobile ? onClose : undefined}
            className={({ isActive }) =>
              `flex items-center gap-4 px-3 py-3 rounded-xl transition-all group hover:scale-[1.02] ${
                isActive 
                  ? 'bg-primary/10 text-primary' 
                  : 'text-gray-700 dark:text-muted hover:bg-gray-50 dark:hover:bg-navy-700 hover:text-gray-900 dark:hover:text-white'
              }`
            }
          >
            <item.icon size={22} className="flex-shrink-0" />
            {(!collapsed || isMobile) && <span className="font-semibold">{item.name}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Logout & Collapse Toggle */}
      <div className="p-3 border-t border-gray-200 dark:border-navy-700 space-y-1">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-3 py-3 rounded-xl text-gray-500 dark:text-muted hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors group hover:scale-[1.02]"
        >
          <LogOut size={22} className="flex-shrink-0" />
          {(!collapsed || isMobile) && <span className="font-semibold">Logout</span>}
        </button>
        
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-full flex items-center gap-4 px-3 py-3 rounded-xl text-gray-500 dark:text-muted hover:bg-gray-50 dark:hover:bg-navy-700 hover:text-gray-900 dark:hover:text-white transition-colors group hover:scale-[1.02]"
          >
            {collapsed ? <ChevronRight size={22} /> : <ChevronLeft size={22} />}
            {!collapsed && <span className="font-semibold">Collapse Sidebar</span>}
          </button>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
