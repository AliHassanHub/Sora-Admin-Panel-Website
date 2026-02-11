import React, { useEffect, useRef, useState, memo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';

type Action = {
  label: string;
  onClick: () => void;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  danger?: boolean;
};

type Props = {
  actions: Action[];
  disabled?: boolean;
};

const RowActionMenu: React.FC<Props> = ({ actions, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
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

  const handleAction = (fn: () => void) => {
    fn();
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen((v) => !v)}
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
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-full right-0 mt-2 w-44 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-xl shadow-lg z-50 overflow-hidden"
          >
            <div className="py-1">
              {actions.map((a) => {
                const Icon = a.icon;
                return (
                  <button
                    key={a.label}
                    onClick={() => handleAction(a.onClick)}
                    className={`w-full px-3 py-2 text-left text-[13px] hover:bg-gray-50 dark:hover:bg-navy-700 transition-colors flex items-center gap-2.5 ${
                      a.danger
                        ? 'text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {Icon ? <Icon size={15} className={a.danger ? '' : 'text-gray-400'} /> : <span className="w-4" />}
                    {a.label}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default memo(RowActionMenu);
