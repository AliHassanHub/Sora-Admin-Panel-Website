
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isUp: boolean;
  };
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend }) => {
  return (
    <motion.div 
      /* Fixed: Changed 'shadow' to 'boxShadow' as it's the correct framer-motion property for CSS box-shadow */
      whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
      whileTap={{ scale: 0.98 }}
      className="bg-white dark:bg-navy-800 p-4 sm:p-5 rounded-[1.5rem] border border-gray-200 dark:border-navy-700 shadow-sm transition-colors group relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-3 relative z-10">
        <div className="p-2 sm:p-2.5 bg-gray-50 dark:bg-navy-900 rounded-2xl text-primary border border-gray-100 dark:border-navy-700 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
          <Icon size={20} />
        </div>
        {trend && (
          <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-xl uppercase tracking-widest ${
            trend.isUp ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
          }`}>
            {trend.isUp ? '↑' : '↓'} {trend.value}%
          </span>
        )}
      </div>
      <div className="relative z-10">
        <p className="text-gray-400 dark:text-muted text-[9px] font-extrabold uppercase tracking-[0.22em]">{title}</p>
        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white mt-1 tracking-tight">{value}</h3>
      </div>
      
      {/* Subtle background decoration */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-primary/5 rounded-full blur-2xl group-hover:bg-primary/10 transition-colors" />
    </motion.div>
  );
};

export default StatsCard;
