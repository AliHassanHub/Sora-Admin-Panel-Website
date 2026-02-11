
import React from 'react';

const Sparkle: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <style>{`
        @keyframes sparkle-pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.85; }
        }
        .sparkle-animate {
          animation: sparkle-pulse 3s ease-in-out infinite;
        }
        .sparkle-hover:hover {
          transform: scale(1.2) rotate(5deg);
          transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        }
      `}</style>
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
        className="sparkle-animate sparkle-hover text-primary cursor-help"
        aria-hidden="true"
      >
        <path 
          d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" 
          fill="currentColor"
        />
        <path 
          d="M19 4L20 7L23 8L20 9L19 12L18 9L15 8L18 7L19 4Z" 
          fill="currentColor" 
          opacity="0.6"
        />
        <path 
          d="M5 16L6 19L9 20L6 21L5 24L4 21L1 20L4 19L5 16Z" 
          fill="currentColor" 
          opacity="0.4"
        />
      </svg>
    </div>
  );
};

export default Sparkle;
