
import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, subtitle, actions }) => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <div className="mb-6 sm:mb-8 space-y-3 sm:space-y-4">
      <nav className="flex items-center gap-2 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-400 dark:text-muted">
        <Link to="/dashboard" className="hover:text-primary transition-colors flex items-center gap-1">
          <Home size={12} />
        </Link>
        {pathnames.map((value, index) => {
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          const isLast = index === pathnames.length - 1;
          return (
            <React.Fragment key={to}>
              <ChevronRight size={10} />
              <Link
                to={to}
                className={`${isLast ? 'text-primary' : 'hover:text-primary transition-colors'}`}
              >
                {value}
              </Link>
            </React.Fragment>
          );
        })}
      </nav>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">{title}</h2>
          {subtitle && <p className="text-[13px] sm:text-sm text-gray-500 dark:text-muted mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 sm:gap-3">{actions}</div>}
      </div>
    </div>
  );
};

export default PageHeader;
