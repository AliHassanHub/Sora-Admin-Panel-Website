
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Settings as SettingsIcon, Monitor, Shield, Lock, Bell, Check } from 'lucide-react';

interface AccountSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: {
    highContrast: boolean;
    strictMonitoring: boolean;
    healthAlerts: boolean;
  };
  setSettings: (settings: any) => void;
  addToast: (m: string, t?: any) => void;
}

const AccountSettingsModal: React.FC<AccountSettingsModalProps> = ({ isOpen, onClose, settings, setSettings, addToast }) => {
  if (!isOpen) return null;

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  const handleSync = () => {
    addToast('Preferences synchronized with secure cloud', 'success');
    onClose();
  };

  const handleReset = () => {
    setSettings({
      highContrast: false,
      strictMonitoring: true,
      healthAlerts: true
    });
    addToast('Local preferences reset to defaults', 'info');
  };

  // Pixel-perfect toggle switch component
  const ToggleSwitch = ({ active, onClick }: { active: boolean, onClick: () => void }) => (
    <div 
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`w-11 h-[24px] rounded-full relative transition-colors duration-400 cursor-pointer shadow-inner border border-transparent ${
        active ? 'bg-primary border-primary/20' : 'bg-gray-200 dark:bg-navy-700 border-gray-300 dark:border-navy-600'
      }`}
    >
      <motion.div 
        initial={false}
        animate={{ x: active ? 22 : 2 }}
        transition={{ type: "spring", stiffness: 600, damping: 35 }}
        className="absolute top-[2px] w-4 h-4 bg-white rounded-full shadow-md flex items-center justify-center" 
      >
        <div className={`w-1 h-1 rounded-full transition-colors ${active ? 'bg-primary/40' : 'bg-gray-200'}`} />
      </motion.div>
    </div>
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" 
          onClick={onClose} 
        />
        
        {/* Modal */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-xs sm:max-w-md bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[1.75rem] shadow-2xl overflow-hidden"
        >
          <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between bg-gray-50/20 dark:bg-navy-900/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10">
                <SettingsIcon size={18} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black text-gray-900 dark:text-white tracking-tight">Account Settings</h2>
                <p className="text-[9px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest mt-0.5">Control Panel Preferences</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm">
              <X size={18} />
            </button>
          </div>
          
          <div className="p-4 sm:p-6 space-y-3 sm:space-y-5">
            <div className="space-y-3">
              {/* High Contrast */}
              <div 
                onClick={() => toggleSetting('highContrast')}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700 cursor-pointer hover:border-primary/40 transition-all group shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl transition-colors ${settings.highContrast ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-navy-800 text-gray-400'}`}>
                    <Monitor size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-black text-gray-700 dark:text-white">High Contrast UI</span>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Enhanced visibility for menus</span>
                  </div>
                </div>
                <ToggleSwitch active={settings.highContrast} onClick={() => toggleSetting('highContrast')} />
              </div>

              {/* Strict Monitoring */}
              <div 
                onClick={() => toggleSetting('strictMonitoring')}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700 cursor-pointer hover:border-primary/40 transition-all group shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl transition-colors ${settings.strictMonitoring ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-navy-800 text-gray-400'}`}>
                    <Shield size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-black text-gray-700 dark:text-white">Strict Monitoring</span>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Session-level security enforcement</span>
                  </div>
                </div>
                <ToggleSwitch active={settings.strictMonitoring} onClick={() => toggleSetting('strictMonitoring')} />
              </div>

              {/* Health Alerts */}
              <div 
                onClick={() => toggleSetting('healthAlerts')}
                className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700 cursor-pointer hover:border-primary/40 transition-all group shadow-sm hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-xl transition-colors ${settings.healthAlerts ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-navy-800 text-gray-400'}`}>
                    <Bell size={16} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[13px] font-black text-gray-700 dark:text-white">System Health Alerts</span>
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Notify on infrastructure changes</span>
                  </div>
                </div>
                <ToggleSwitch active={settings.healthAlerts} onClick={() => toggleSetting('healthAlerts')} />
              </div>
            </div>

            <button 
              onClick={handleReset}
              className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-gray-100 dark:border-navy-700 rounded-2xl text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-primary hover:border-primary/50 transition-all active:scale-[0.98] group"
            >
               <Lock size={13} className="group-hover:rotate-12 transition-transform" /> Reset Local Preferences
            </button>
          </div>

          <div className="p-4 sm:p-6 bg-gray-50/50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 flex justify-end gap-2.5">
             <button onClick={onClose} className="px-5 py-2.5 text-[11px] font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors">Dismiss</button>
             <button onClick={handleSync} className="px-6 py-2.5 bg-primary text-white text-[11px] font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95 flex items-center gap-2 hover:bg-primary-600">
               <Check size={13} /> Synchronize
             </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AccountSettingsModal;
