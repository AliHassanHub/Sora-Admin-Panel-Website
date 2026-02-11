
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, User, Settings, Bell, ListChecks, UserCheck, 
  Keyboard, HelpCircle, LogOut, ChevronRight, Shield, Mail
} from 'lucide-react';

interface AccountHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAction: (actionId: string) => void;
}

const AccountHubModal: React.FC<AccountHubModalProps> = ({ isOpen, onClose, onAction }) => {
  if (!isOpen) return null;

  const menuItems = [
    { id: 'profile', label: 'Profile', icon: User, desc: 'Manage your personal identity' },
    { id: 'settings', label: 'Account Settings', icon: Settings, desc: 'System preferences and toggles' },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: 3, desc: 'Recent system alerts' },
    { id: 'activity', label: 'Activity Log', icon: ListChecks, desc: 'Audit trails and history' },
    { divider: true },
    { id: 'impersonate', label: 'Impersonate', icon: UserCheck, desc: 'Switch to a user context' },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard, desc: 'Global keyboard commands' },
    { id: 'support', label: 'Help & Support', icon: HelpCircle, desc: 'Knowledge base and tickets' },
    { divider: true },
    { id: 'logout', label: 'Sign Out', icon: LogOut, danger: true, desc: 'Terminate current session' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-navy-950/70 backdrop-blur-md" 
          onClick={onClose} 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg md:max-w-xl bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2.25rem] shadow-2xl overflow-hidden"
        >
          {/* Header Section - Pixel Perfect AU identifier */}
          <div className="p-5 md:p-6 border-b border-gray-100 dark:border-navy-700 flex flex-col md:flex-row items-center gap-4 md:gap-5 bg-gray-50/50 dark:bg-navy-900/30">
            <div className="relative shrink-0">
              <div className="w-16 h-16 md:w-20 md:h-20 bg-primary text-white rounded-[2rem] flex items-center justify-center text-2xl md:text-3xl font-black border-4 border-white dark:border-navy-800 shadow-2xl shadow-primary/30">
                AU
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-success border-4 border-white dark:border-navy-800 rounded-full shadow-lg" />
            </div>
            
            <div className="flex-1 text-center md:text-left space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 rounded-full mb-1">
                <Shield size={12} className="text-primary" />
                <span className="text-[10px] font-black text-primary uppercase tracking-widest">Master Admin</span>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-gray-900 dark:text-white tracking-tighter leading-tight">Admin User</h2>
              <div className="flex items-center justify-center md:justify-start gap-2 text-xs md:text-sm text-gray-500 dark:text-muted font-bold">
                <Mail size={14} className="text-gray-400" /> admin@sora.com
              </div>
            </div>

            <button onClick={onClose} className="absolute top-5 right-5 p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-2xl transition-all shadow-sm active:scale-90">
              <X size={20} />
            </button>
          </div>

          {/* Actions List */}
          <div className="p-3.5 md:p-5 max-h-[50vh] overflow-y-auto scrollbar-hide bg-white dark:bg-navy-800">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 md:gap-3">
              {menuItems.map((item, idx) => {
                if (item.divider) return <div key={`div-${idx}`} className="hidden md:block col-span-2 h-px bg-gray-100 dark:bg-navy-700 my-2 mx-4" />;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => onAction(item.id!)}
                    className={`flex items-center gap-3 p-3 md:p-3.5 rounded-[1.25rem] transition-all text-left group relative border border-transparent ${
                      item.danger 
                        ? 'hover:bg-red-50 dark:hover:bg-red-950/20 hover:border-red-100 dark:hover:border-red-900/30' 
                        : 'hover:bg-gray-50 dark:hover:bg-navy-900 hover:border-gray-200 dark:hover:border-navy-700 shadow-none hover:shadow-sm'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border transition-all group-hover:scale-110 ${
                      item.danger 
                        ? 'bg-red-100 dark:bg-red-900/20 text-red-500 border-red-200 dark:border-red-800/30' 
                        : 'bg-white dark:bg-navy-800 text-primary border-gray-100 dark:border-navy-700 shadow-sm group-hover:bg-primary group-hover:text-white group-hover:border-primary'
                    }`}>
                      <item.icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`text-[13px] font-black ${item.danger ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                          {item.label}
                        </span>
                        {item.badge && (
                          <span className="bg-primary text-white text-[8px] px-1.5 py-0.5 rounded-full font-black uppercase shadow-lg shadow-primary/20 animate-pulse">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-[9px] text-gray-400 dark:text-muted font-bold uppercase tracking-wide line-clamp-1">{item.desc}</p>
                    </div>
                    <ChevronRight size={16} className="text-gray-300 dark:text-navy-600 group-hover:translate-x-1 transition-transform" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Branding */}
          <div className="p-4 md:p-5 bg-gray-50/50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 flex items-center justify-center gap-2">
            <Shield size={12} className="text-success" />
            <span className="text-[9px] font-black text-gray-400 dark:text-muted uppercase tracking-[0.3em]">Sora Secure Node v4.2.1-PRO</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AccountHubModal;
