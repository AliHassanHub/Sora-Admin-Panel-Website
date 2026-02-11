
import React, { useEffect, useState } from 'react';
import { X, Undo2, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastProps {
  id: string;
  message: string;
  type?: ToastType;
  onClose: (id: string) => void;
  onUndo?: () => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ id, message, type = 'success', onClose, onUndo, duration = 6000 }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onClose(id), 300);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="text-success" size={20} />,
    error: <AlertCircle className="text-danger" size={20} />,
    info: <Info className="text-primary" size={20} />,
    warning: <AlertCircle className="text-warning" size={20} />
  };

  const closeToast = () => {
    setVisible(false);
    setTimeout(() => onClose(id), 300);
  };

  return (
    <motion.div 
      initial={{ x: 20, opacity: 0, scale: 0.95 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      exit={{ x: 20, opacity: 0, scale: 0.95 }}
      className="bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl p-4 shadow-2xl flex items-center gap-4 min-w-[320px] max-w-sm transition-colors"
    >
      <div className="shrink-0">{icons[type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">{message}</p>
      </div>
      {onUndo && (
        <button 
          onClick={() => { onUndo(); closeToast(); }}
          className="shrink-0 flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-600 transition-colors uppercase tracking-widest"
        >
          <Undo2 size={14} />
          Undo
        </button>
      )}
      <button 
        onClick={closeToast} 
        className="shrink-0 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors active:scale-90"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
};

export default Toast;
