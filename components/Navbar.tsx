
import React, { useState, useEffect, useRef } from 'react';
import { 
  Moon, Sun, Menu,
  User, Settings, Bell, ListChecks, UserCheck, 
  Keyboard, HelpCircle, LogOut, ChevronRight, CheckCircle2, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import GlobalSearch, { type GlobalSearchHandle } from './GlobalSearch';

interface Notification {
  id: number;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  icon: any;
  bg: string;
  color: string;
}

interface NavbarProps {
  title: string;
  onMenuClick: () => void;
  onAction: (actionId: string) => void;
  notificationCount?: number;
  userName?: string;
  userEmail?: string;
  profileImage?: string | null;
  notifications?: Notification[];
  onMarkAsRead?: (id: number) => void;
  onDismiss?: (id: number) => void;
  onNavigate?: (href: string, state?: any) => void;
}

const Navbar: React.FC<NavbarProps> = ({ title, onMenuClick, onAction, notificationCount = 0, userName = 'Admin User', userEmail = 'admin@sora.com', profileImage = null, notifications = [], onMarkAsRead, onDismiss, onNavigate }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<GlobalSearchHandle>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const savedTheme = localStorage.getItem('sora_theme') || 'dark';
    const isDarkMode = savedTheme === 'dark';
    setIsDark(isDarkMode);
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    if (newTheme) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('sora_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('sora_theme', 'light');
    }
  };

  const handleDropdownItemClick = (id: string) => {
    setIsDropdownOpen(false);
    onAction(id);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase();

  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User, desc: 'Manage your personal identity' },
    { id: 'settings', label: 'Account Settings', icon: Settings, desc: 'System preferences and toggles' },
    { id: 'activity', label: 'Activity Log', icon: ListChecks, desc: 'Audit trails and history' },
    { divider: true },
    { id: 'impersonate', label: 'Impersonate', icon: UserCheck, desc: 'Switch to a user context' },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard, desc: 'Global keyboard commands' },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, desc: 'Knowledge base and tickets' },
    { divider: true },
    { id: 'logout', label: 'Sign Out', icon: LogOut, danger: true, desc: 'Terminate current session' },
  ];

  return (
    <header className="h-16 sm:h-20 bg-white dark:bg-navy-900/60 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-6 flex items-center justify-between border-b border-gray-200/50 dark:border-navy-700 transition-all">
      <div className="flex items-center gap-3 sm:gap-4">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2.5 text-gray-600 dark:text-muted hover:bg-gray-100 dark:hover:bg-navy-800 rounded-2xl transition-all active:scale-95"
          aria-label="Open Menu"
        >
          <Menu size={20} />
        </button>
        <div className="flex flex-col">
          <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 dark:text-white tracking-tight truncate max-w-[180px] sm:max-w-[240px] md:max-w-none">{title}</h1>
          <p className="hidden md:block text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-[0.2em] -mt-0.5">Admin Workspace</p>
        </div>
      </div>
      
      <div className="hidden lg:flex flex-1 justify-center max-w-2xl px-8">
        <GlobalSearch
          ref={searchRef}
          onNavigate={({ href, state }) => {
            navigate(href, { state });
          }}
        />
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative" ref={notificationsRef}>
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2.5 sm:p-3 text-gray-500 dark:text-muted hover:text-primary hover:bg-gray-50 dark:hover:bg-navy-800 hover:ring-2 hover:ring-primary/20 rounded-2xl transition-all active:scale-95"
            title="Notifications"
            aria-label="Notifications"
          >
            <Bell size={20} strokeWidth={2.5} />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full font-extrabold uppercase shadow-sm">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          <AnimatePresence>
            {isNotificationsOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-[-100px] md:right-[-140px] mt-2 w-56 md:w-80 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl overflow-hidden z-[100]"
              >
                <div className="p-3 md:p-4 border-b border-gray-100 dark:border-navy-700">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 md:w-8 md:h-8 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                      <Bell size={14} className="md:w-[18px] md:h-[18px]" />
                    </div>
                    <div>
                      <h2 className="text-base md:text-lg font-bold text-gray-900 dark:text-white">Notifications</h2>
                      <p className="text-xs md:text-sm text-gray-500 dark:text-muted">Stay updated with latest activity</p>
                    </div>
                  </div>
                </div>
                <div className="max-h-60 md:max-h-80 overflow-y-auto scrollbar-hide scroll-smooth">
                  {notifications.length === 0 ? (
                    <div className="p-4 md:p-6 text-center">
                      <Bell size={24} className="md:w-[32px] md:h-[32px] text-gray-300 dark:text-navy-600 mx-auto mb-2" />
                      <p className="text-xs md:text-sm text-gray-500 dark:text-muted">No new notifications</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-navy-700">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2 md:p-3 hover:bg-gray-50 dark:hover:bg-navy-900/50 transition-colors cursor-pointer group relative ${!n.read ? 'bg-primary/[0.02]' : ''}`}
                          onClick={() => {
                            onMarkAsRead?.(n.id);
                            setIsNotificationsOpen(false);
                            if (n.target?.path) {
                              onNavigate?.(n.target.path, { highlightKey: n.target.highlightKey, highlightFrom: 'notification' });
                            }
                          }}
                        >
                          {!n.read && <div className="absolute left-2 md:left-3 top-3 md:top-4 w-1.5 h-1.5 bg-primary rounded-full" />}
                          <div className="flex items-start gap-3 ml-2">
                            <div className={`w-6 h-6 md:w-8 md:h-8 ${n.bg} ${n.color} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                              <n.icon size={14} className="md:w-[16px] md:h-[16px]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className={`text-xs md:text-sm font-bold text-gray-900 dark:text-white mb-1 ${!n.read ? 'font-black' : ''}`}>{n.title}</h3>
                              <p className="text-[10px] md:text-xs text-gray-500 dark:text-muted leading-relaxed">{n.desc}</p>
                              <span className="text-[9px] md:text-[10px] text-gray-400 dark:text-muted font-bold uppercase tracking-tighter mt-1 block">{n.time}</span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              {!n.read && (
                                <button 
                                  onClick={(e) => { e.stopPropagation(); onMarkAsRead?.(n.id); }} 
                                  className="p-1 text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-navy-900/50 rounded-lg transition-colors" 
                                  title="Mark as read"
                                >
                                  <CheckCircle2 size={12} className="md:w-[14px] md:h-[14px]" />
                                </button>
                              )}
                              <button 
                                onClick={(e) => { e.stopPropagation(); onDismiss?.(n.id); }} 
                                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" 
                                title="Dismiss"
                              >
                                <X size={12} className="md:w-[14px] md:h-[14px]" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {notifications.length > 0 && (
                  <div className="p-2 md:p-3 bg-gray-50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 text-center">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        notifications.forEach(n => onMarkAsRead?.(n.id));
                      }}
                      className="text-[10px] md:text-xs font-bold text-primary hover:underline"
                    >
                      Mark all as read
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <button 
          onClick={toggleTheme}
          className="p-2.5 sm:p-3 text-gray-500 dark:text-muted hover:text-primary hover:bg-gray-50 dark:hover:bg-navy-800 hover:ring-2 hover:ring-primary/20 rounded-2xl transition-all active:scale-95"
          title={isDark ? "Enable Light Mode" : "Enable Dark Mode"}
        >
          {isDark ? <Sun size={20} strokeWidth={2.5} /> : <Moon size={20} strokeWidth={2.5} />}
        </button>
        
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className={`flex items-center justify-start md:justify-center gap-2 p-1 pr-0 md:pr-3 w-10 h-10 md:w-auto md:h-auto md:ml-0 border rounded-full transition-all active:scale-95 group shadow-sm ${
              isDropdownOpen 
                ? 'bg-primary/5 border-primary' 
                : 'bg-gray-50/50 dark:bg-navy-800 border-gray-200 dark:border-navy-700 hover:border-primary'
            }`}
          >
            <div className="relative -ml-[0.06rem] md:ml-0">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className={`w-8 h-8 rounded-full border shadow-sm object-cover transition-all ${
                    isDropdownOpen 
                      ? 'border-primary' 
                      : 'border-primary/20 group-hover:border-primary'
                  }`}
                />
              ) : (
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border shadow-sm font-bold text-xs transition-all ${
                  isDropdownOpen 
                    ? 'bg-primary text-white border-primary' 
                    : 'bg-primary/10 text-primary border-primary/20 group-hover:bg-primary group-hover:text-white'
                }`}>
                  {initials}
                </div>
              )}
              <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-success border-2 border-white dark:border-navy-800 rounded-full shadow-sm" />
            </div>
            <div className="hidden md:flex flex-col items-start text-left">
              <span className={`text-[11px] font-bold leading-none ${isDropdownOpen ? 'text-primary' : 'text-gray-900 dark:text-white'}`}>{userName}</span>
            </div>
          </button>

          {/* Ultra Compact Dropdown Menu */}
          <AnimatePresence>
            {isDropdownOpen && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-56 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl overflow-hidden py-1 z-[100]"
              >
                <div className="px-3.5 py-2 border-b border-gray-100 dark:border-navy-700 mb-1">
                   <p className="text-[9px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-[0.2em] mb-0.5">Admin Hub</p>
                   <p className="text-[10px] font-bold text-gray-900 dark:text-white truncate">{userEmail}</p>
                </div>
                <div className="max-h-[340px] overflow-y-auto scrollbar-hide px-1">
                  {menuItems.map((item, idx) => {
                    if (item.divider) return <div key={idx} className="h-px bg-gray-100 dark:bg-navy-700 my-1 mx-2" />;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleDropdownItemClick(item.id!)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition-all text-left group ${
                          item.danger 
                            ? 'hover:bg-red-50 dark:hover:bg-red-950/20' 
                            : 'hover:bg-gray-50 dark:hover:bg-navy-900'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                          item.danger 
                            ? 'bg-red-100 dark:bg-red-900/20 text-red-500' 
                            : 'bg-gray-50 dark:bg-navy-900 text-primary group-hover:bg-primary group-hover:text-white'
                        }`}>
                          <item.icon size={12} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                             <span className={`text-[11px] font-bold ${item.danger ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>{item.label}</span>
                          </div>
                        </div>
                        <ChevronRight size={10} className="text-gray-300 dark:text-navy-600 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
