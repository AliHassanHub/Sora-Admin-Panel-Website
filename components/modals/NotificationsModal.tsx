
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Bell, Zap, Video, Shield, CheckCircle2 } from 'lucide-react';
import { Notification } from '../Layout';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  markAllRead: () => void;
  setNotifications: (n: any) => void;
  onNavigate: (href: string, state?: any) => void;
  addToast: (message: string, type?: any) => void;
}

const CLOSE_ANIMATION_MS = 180;

const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  markAllRead,
  setNotifications,
  onNavigate,
  addToast,
}) => {

  const toggleRead = (id: number) => {
    setNotifications((prev: Notification[]) => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications((prev: Notification[]) => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const handleDismiss = (id: number) => {
    setNotifications((prev: Notification[]) => 
      prev.filter(n => n.id !== id)
    );
  };

  const resolveTarget = (n: Notification) => {
    if (n.target?.path) return n.target;
    const t = (n.title || '').toLowerCase();
    let highlightKey: string | undefined;

    // Parse asset ID from description if present
    const assetMatch = n.desc.match(/Asset #([A-Z0-9-]+)/);
    if (assetMatch) {
      highlightKey = assetMatch[1];
    }

    if (t.includes('user')) return { path: '/users', highlightKey };
    if (t.includes('payment') || t.includes('billing')) return { path: '/payments', highlightKey };
    if (t.includes('video') || t.includes('inference') || t.includes('generation')) return { path: '/videos', highlightKey };
    if (t.includes('security') || t.includes('alert')) return { path: '/settings', highlightKey };
    return { path: '/dashboard', highlightKey };
  };

  const handleNotificationClick = (n: Notification) => {
    toggleRead(n.id);
    onClose();
    const target = resolveTarget(n);
    addToast(`Viewing ${n.title.toLowerCase()}`, 'info');
    window.setTimeout(() => {
      onNavigate(target.path, {
        highlightKey: target.highlightKey,
        highlightFrom: 'notification',
        highlightAt: Date.now(),
      });
    }, CLOSE_ANIMATION_MS);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: CLOSE_ANIMATION_MS / 1000, ease: 'easeOut' }}
            className="relative w-full max-w-md bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2rem] shadow-2xl overflow-hidden"
          >
          <div className="p-6 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Bell size={18} />
              </div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Notifications</h2>
            </div>
            <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="p-2 overflow-y-auto max-h-[500px]">
            {notifications.length > 0 ? (
              notifications.map((n, idx) => (
                <motion.div 
                  key={n.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleNotificationClick(n)}
                  className={`flex items-start justify-between p-3 hover:bg-gray-50 dark:hover:bg-navy-900/50 rounded-2xl transition-all cursor-pointer group relative active:bg-gray-50 dark:active:bg-navy-900/60 ${!n.read ? 'bg-primary/[0.02]' : 'opacity-60'}`}
                >
                  {!n.read && <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-primary rounded-full" />}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className={`w-8 h-8 ${n.bg} ${n.color} rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                      <n.icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`text-sm font-bold text-gray-900 dark:text-white ${!n.read ? 'font-black' : ''}`}>{n.title}</h3>
                        <span className="text-[10px] text-gray-400 dark:text-muted font-bold uppercase tracking-tighter">{n.time}</span>
                      </div>
                      <p className="text-xs text-gray-500 dark:text-muted line-clamp-2 leading-relaxed">{n.desc}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {!n.read && (
                      <button onClick={(e) => { e.stopPropagation(); handleMarkAsRead(n.id); }} className="p-1 text-gray-400 hover:text-primary hover:bg-gray-100 dark:hover:bg-navy-900/50 rounded-lg transition-colors" title="Mark as read">
                        <CheckCircle2 size={14} />
                      </button>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); handleDismiss(n.id); }} className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Dismiss notification">
                      <X size={14} />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center">
                <Bell size={40} className="mx-auto text-gray-200 mb-4" />
                <p className="text-gray-400 italic">No new notifications</p>
              </div>
            )}
          </div>

          <div className="p-4 bg-gray-50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 text-center">
            <button 
              onClick={markAllRead}
              className="text-xs font-bold text-primary hover:underline"
            >
              Mark all as read
            </button>
          </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NotificationsModal;
