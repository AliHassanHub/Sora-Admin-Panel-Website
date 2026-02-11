
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface LogoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LogoutModal: React.FC<LogoutModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isAdminLoggedIn');
    navigate('/login');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" 
          onClick={onClose} 
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2rem] shadow-2xl p-8 text-center"
        >
          <button onClick={onClose} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
            <X size={20} />
          </button>
          
          <div className="w-20 h-20 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-100 dark:border-red-900/30">
            <LogOut size={40} />
          </div>
          
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Sign Out</h2>
          <p className="text-gray-500 dark:text-muted mb-8 text-sm leading-relaxed">
            Are you sure you want to sign out? Any unsaved changes will be lost.
          </p>
          
          <div className="flex gap-4">
            <button onClick={onClose} className="flex-1 py-3 bg-gray-100 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 text-gray-700 dark:text-white text-sm font-bold rounded-2xl transition-all hover:bg-gray-200 dark:hover:bg-navy-700">Cancel</button>
            <button onClick={handleLogout} className="flex-1 py-3 bg-red-600 text-white text-sm font-bold rounded-2xl shadow-xl shadow-red-600/20 hover:bg-red-700 transition-all active:scale-95">Sign Out</button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default LogoutModal;
