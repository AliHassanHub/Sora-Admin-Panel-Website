
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UserCheck, Search, ShieldAlert, ArrowRight, RotateCcw } from 'lucide-react';

interface ImpersonateModalProps {
  isOpen: boolean;
  onClose: () => void;
  addToast: (m: string, t?: any) => void;
}

const ImpersonateModal: React.FC<ImpersonateModalProps> = ({ isOpen, onClose, addToast }) => {
  const [email, setEmail] = useState('');
  const [isPending, setIsPending] = useState(false);

  if (!isOpen) return null;

  const handleImpersonate = () => {
    if (!email.includes('@') && email.length < 5) {
      addToast('Please enter a valid email or ID', 'error');
      return;
    }

    setIsPending(true);
    setTimeout(() => {
      addToast(`Session shifted to: ${email}`, 'warning');
      setIsPending(false);
      onClose();
      // In a real app, this would refresh the data context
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
          className="relative w-full max-w-sm bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2.25rem] shadow-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                <UserCheck size={18} />
              </div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Impersonate</h2>
            </div>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="space-y-5">
            <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-900/30 rounded-2xl flex gap-3">
              <ShieldAlert className="text-amber-500 shrink-0" size={18} />
              <p className="text-[10px] text-amber-700 dark:text-amber-400 leading-relaxed font-bold uppercase tracking-wide">
                Warning: You will have full access to the target user's data and assets. All actions will be logged.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest ml-1">Identity Identifier</label>
              <div className="relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email or User ID..."
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl text-[13px] font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                />
              </div>
            </div>

            <button 
              disabled={!email || isPending}
              onClick={handleImpersonate}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary text-white text-[13px] font-bold rounded-2xl shadow-xl shadow-primary/20 hover:bg-primary-600 transition-all disabled:opacity-50 disabled:shadow-none active:scale-[0.98]"
            >
              {isPending ? (
                <>Shifting Context... <RotateCcw size={16} className="animate-spin" /></>
              ) : (
                <>Begin Impersonation <ArrowRight size={16} /></>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ImpersonateModal;
