
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Keyboard, Command } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ShortcutsModal: React.FC<ShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const shortcuts = [
    { keys: ['G', 'D'], desc: 'Go to Dashboard' },
    { keys: ['G', 'V'], desc: 'Go to Videos' },
    { keys: ['G', 'U'], desc: 'Go to Users' },
    { keys: ['Ctrl', 'K'], desc: 'Global Search' },
    { keys: ['/'], desc: 'Focus Search Bar' },
    { keys: ['Esc'], desc: 'Close Modals / Menus' },
    { keys: ['Shift', 'L'], desc: 'Quick Logout' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2.25rem] shadow-2xl p-6 overflow-hidden"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <Keyboard size={18} />
              </div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Keyboard Shortcuts</h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>
          
          <div className="space-y-3">
            {shortcuts.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700 transition-colors hover:border-primary/30">
                <span className="text-[11px] font-bold text-gray-600 dark:text-muted">{s.desc}</span>
                <div className="flex gap-1.5">
                  {s.keys.map(k => (
                    <kbd key={k} className="px-2 py-1 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-lg text-[9px] font-extrabold text-gray-900 dark:text-white shadow-sm">{k}</kbd>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ShortcutsModal;
