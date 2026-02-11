
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ListChecks, Terminal, Clock, Shield, Database, Download } from 'lucide-react';

interface ActivityLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  addToast: (m: string, t?: any) => void;
}

const ActivityLogModal: React.FC<ActivityLogModalProps> = ({ isOpen, onClose, addToast }) => {
  if (!isOpen) return null;

  const logs = [
    { id: 1, action: 'Platform Config Updated', user: 'admin@sora.com', time: '12m ago', type: 'system', icon: Database },
    { id: 2, action: 'Member Blocked: ID-4029', user: 'admin@sora.com', time: '1h ago', type: 'security', icon: Shield },
    { id: 3, action: 'Inference Queue Purged', user: 'system_root', time: '3h ago', type: 'ops', icon: Terminal },
    { id: 4, action: 'New API Key Generated', user: 'admin@sora.com', time: '5h ago', type: 'security', icon: Shield },
    { id: 5, action: 'Billing Tier Modified', user: 'admin@sora.com', time: 'Yesterday', type: 'system', icon: Database },
  ];

  const handleDownload = () => {
    addToast('Preparing encrypted audit package...', 'info');
    setTimeout(() => {
      // Mock CSV generation
      const content = logs.map(l => `${l.time},${l.user},${l.action}`).join('\n');
      const blob = new Blob([content], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sora_audit_log_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      addToast('Audit log downloaded successfully', 'success');
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-sm sm:max-w-lg bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2rem] shadow-2xl overflow-hidden"
        >
          <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <ListChecks size={16} />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">Audit Trail</h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
          
          <div className="p-3 sm:p-4 max-h-[420px] overflow-y-auto scrollbar-hide space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex items-center gap-3 p-3 sm:p-3.5 bg-gray-50/50 dark:bg-navy-900/50 border border-gray-100 dark:border-navy-700 rounded-2xl transition-all hover:border-primary/20">
                <div className="w-9 h-9 rounded-xl bg-white dark:bg-navy-800 flex items-center justify-center text-gray-400 shadow-sm">
                  <log.icon size={15} />
                </div>
                <div className="flex-1">
                  <p className="text-[13px] font-bold text-gray-900 dark:text-white">{log.action}</p>
                  <p className="text-[9px] text-gray-500 dark:text-muted font-bold uppercase tracking-wider">{log.user}</p>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-gray-400 font-bold uppercase">
                  <Clock size={11} />
                  {log.time}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 sm:p-5 bg-gray-50/50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 text-center">
             <button 
              onClick={handleDownload}
              className="text-[11px] font-bold text-primary hover:underline uppercase tracking-widest flex items-center gap-2 mx-auto"
            >
              <Download size={13} /> Download Full Audit Log
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ActivityLogModal;
