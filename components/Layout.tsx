
import React, { useState, useEffect, useCallback } from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Toast, { ToastType } from './ui/Toast';

// Modals
import ProfileModal from './modals/ProfileModal';
import LogoutModal from './modals/LogoutModal';
import NotificationsModal from './modals/NotificationsModal';
import ShortcutsModal from './modals/ShortcutsModal';
import ImpersonateModal from './modals/ImpersonateModal';
import SupportModal from './modals/SupportModal';
import ActivityLogModal from './modals/ActivityLogModal';
import AccountSettingsModal from './modals/AccountSettingsModal';
import { Bell, Zap, Shield, CheckCircle2, UserPlus } from 'lucide-react';

interface ToastData {
  id: string;
  message: string;
  type: ToastType;
  onUndo?: () => void;
}

export interface Notification {
  id: number;
  title: string;
  desc: string;
  time: string;
  icon: any;
  color: string;
  bg: string;
  read: boolean;
  target?: {
    path: string;
    highlightKey?: string;
  };
}

export interface UserData {
  name: string;
  email: string;
  timezone: string;
  language: string;
  profileImage: string | null;
}

const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Shared Application State
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: 'New User Registration',
      desc: 'Alex Smith (alex.smith@example.com) has joined the platform.',
      time: '5m ago',
      icon: UserPlus,
      color: 'text-success',
      bg: 'bg-success/10',
      read: false,
      target: { path: '/users', highlightKey: 'alex.smith@example.com' },
    },
    {
      id: 2,
      title: 'New User Registration',
      desc: 'Sarah Jones (sarah.jones@example.com) has joined the platform.',
      time: '12m ago',
      icon: UserPlus,
      color: 'text-success',
      bg: 'bg-success/10',
      read: false,
      target: { path: '/users', highlightKey: 'sarah.jones@example.com' },
    },
    {
      id: 3,
      title: 'New User Registration',
      desc: 'Emma Watson (emma.watson@cinema.co) has joined the platform.',
      time: '25m ago',
      icon: UserPlus,
      color: 'text-success',
      bg: 'bg-success/10',
      read: false,
      target: { path: '/users', highlightKey: 'emma.watson@cinema.co' },
    },
  ]);

  const [accountSettings, setAccountSettings] = useState({
    highContrast: false,
    strictMonitoring: true,
    healthAlerts: true
  });

  const [userData, setUserData] = useState<UserData>({
    name: 'Admin User',
    email: 'admin@sora.com',
    timezone: 'UTC-5 (Eastern Time)',
    language: 'English (US)',
    profileImage: null
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  // Active Modal State
  const [activeModal, setActiveModal] = useState<'profile' | 'logout' | 'notifications' | 'shortcuts' | 'impersonate' | 'support' | 'activity' | 'settings' | null>(null);

  useEffect(() => {
    const authStatus = localStorage.getItem('isAdminLoggedIn') === 'true';
    setIsLoggedIn(authStatus);
    
    const savedCollapsed = localStorage.getItem('sora_sidebar_collapsed') === 'true';
    setCollapsed(savedCollapsed);
  }, [location.pathname]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const toggleSidebar = (val: boolean) => {
    setCollapsed(val);
    localStorage.setItem('sora_sidebar_collapsed', String(val));
  };

  const addToast = useCallback((message: string, type: ToastType = 'success', onUndo?: () => void) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, message, type, onUndo }]);
  }, []);

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleAction = (actionId: string) => {
    setActiveModal(actionId as any);
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('All notifications marked as read', 'info');
  };

  const updateAccountSettings = (newSettings: typeof accountSettings) => {
    setAccountSettings(newSettings);
    if (newSettings.highContrast) {
      document.documentElement.classList.add('high-contrast-mode');
    } else {
      document.documentElement.classList.remove('high-contrast-mode');
    }
  };

  if (isLoggedIn === null) return null;
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  const getPageTitle = () => {
    const path = location.pathname.substring(1);
    if (!path) return 'Dashboard';
    const segment = path.split('/')[0];
    return segment.charAt(0).toUpperCase() + segment.slice(1);
  };

  return (
    <div className={`flex min-h-screen bg-gray-50 dark:bg-navy-900 transition-colors duration-300`}>
      <style>{`
        .high-contrast-mode {
          filter: contrast(1.15) saturate(1.1);
        }
        /* Ensure that contrast filter doesn't affect fixed elements incorrectly or cause jitter */
        .high-contrast-mode body {
          -webkit-font-smoothing: antialiased;
        }
        /* Stable modal centering styles */
        .modal-container-fixed {
          display: flex;
          align-items: center;
          justify-content: center;
          position: fixed;
          inset: 0;
          z-index: 200;
        }
      `}</style>
      
      {/* Sidebar for Desktop */}
      <div className="hidden lg:block">
        <Sidebar collapsed={collapsed} setCollapsed={toggleSidebar} />
      </div>

      {/* Sidebar for Mobile */}
      {isMobileMenuOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-[90] backdrop-blur-sm lg:hidden" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          <Sidebar 
            collapsed={false} 
            setCollapsed={() => {}} 
            isMobile 
            onClose={() => setIsMobileMenuOpen(false)} 
          />
        </>
      )}

      <div 
        className={`flex-1 flex flex-col transition-all duration-300 w-full ${
          collapsed ? 'lg:ml-20' : 'lg:ml-64'
        }`}
      >
        <Navbar 
          title={getPageTitle()} 
          onMenuClick={() => setIsMobileMenuOpen(true)} 
          onAction={handleAction}
          notificationCount={unreadCount}
          userName={userData.name}
          userEmail={userData.email}
          profileImage={userData.profileImage}
          notifications={notifications}
          onMarkAsRead={(id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))}
          onDismiss={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
          onNavigate={(href, state) => navigate(href, { state })}
        />
        <main className="flex-1 p-4 md:p-8 w-full max-w-[100vw] overflow-x-hidden">
          <Outlet context={{ addToast }} />
        </main>
      </div>

      {/* Modals are rendered here - they use fixed positioning to stay centered */}
      <ProfileModal 
        isOpen={activeModal === 'profile'} 
        onClose={() => setActiveModal(null)} 
        userData={userData}
        setUserData={setUserData}
        addToast={addToast}
      />
      <AccountSettingsModal 
        isOpen={activeModal === 'settings'} 
        onClose={() => setActiveModal(null)} 
        settings={accountSettings}
        setSettings={updateAccountSettings}
        addToast={addToast}
      />
      <ActivityLogModal isOpen={activeModal === 'activity'} onClose={() => setActiveModal(null)} addToast={addToast} />
      <ImpersonateModal isOpen={activeModal === 'impersonate'} onClose={() => setActiveModal(null)} addToast={addToast} />
      <ShortcutsModal isOpen={activeModal === 'shortcuts'} onClose={() => setActiveModal(null)} />
      <SupportModal isOpen={activeModal === 'support'} onClose={() => setActiveModal(null)} addToast={addToast} />
      <LogoutModal isOpen={activeModal === 'logout'} onClose={() => setActiveModal(null)} />

      {/* Global Toast Container */}
      <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[300] flex flex-col gap-3 max-w-[calc(100vw-32px)]">
        {toasts.map(toast => (
          <Toast 
            key={toast.id} 
            {...toast} 
            onClose={removeToast} 
          />
        ))}
      </div>
    </div>
  );
};

export default Layout;
