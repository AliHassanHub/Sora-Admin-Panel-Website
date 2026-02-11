import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MoreVertical, Play, Eye, Trash2 } from 'lucide-react';

interface ActionMenuProps {
  onPlay: () => void;
  onViewDetails: () => void;
  onDelete: () => void;
  disabled?: boolean;
}

const ActionMenu: React.FC<ActionMenuProps> = ({ onPlay, onViewDetails, onDelete, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const handleAction = (action: () => void) => {
    action();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled}
        className="p-2.5 text-gray-400 dark:text-muted hover:text-primary hover:bg-primary/10 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="More actions"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <MoreVertical size={16} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute top-full right-0 mt-2 w-44 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-xl shadow-lg z-50 overflow-hidden"
          >
            <div className="py-1">
              <button
                onClick={() => handleAction(onPlay)}
                className="w-full px-3 py-2 text-left text-[13px] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-navy-700 transition-colors flex items-center gap-2.5"
              >
                <Play size={15} className="text-gray-400" />
                Play Video
              </button>
              <button
                onClick={() => handleAction(onViewDetails)}
                className="w-full px-3 py-2 text-left text-[13px] text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-navy-700 transition-colors flex items-center gap-2.5"
              >
                <Eye size={15} className="text-gray-400" />
                View Details
              </button>
              <hr className="border-gray-200 dark:border-navy-700 my-1" />
              <button
                onClick={() => handleAction(onDelete)}
                className="w-full px-3 py-2 text-left text-[13px] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors flex items-center gap-2.5"
              >
                <Trash2 size={15} />
                Delete
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ActionMenu;
