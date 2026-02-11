import React from 'react';

interface NumberInputWithButtonsProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  icon?: React.ComponentType<{ size?: number }>;
  disabled?: boolean;
}

const NumberInputWithButtons: React.FC<NumberInputWithButtonsProps> = ({
  value,
  onChange,
  min = 0,
  max = 999999,
  step = 1,
  label,
  icon: Icon,
  disabled = false,
}) => {
  const handleIncrement = () => {
    const newValue = Math.min(value + step, max);
    onChange(newValue);
  };

  const handleDecrement = () => {
    const newValue = Math.max(value - step, min);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const numValue = parseFloat(e.target.value);
    if (!isNaN(numValue) && numValue >= min && numValue <= max) {
      onChange(numValue);
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative group">
        {Icon && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted z-10">
            <Icon size={18} />
          </span>
        )}
        <div className="relative">
          <input
            type="number"
            step={step}
            min={min}
            max={max}
            className={`block w-full ${Icon ? 'pl-12' : 'pl-4'} pr-10 py-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [-moz-appearance:textfield]`}
            value={value}
            onChange={handleInputChange}
            disabled={disabled}
          />
          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex flex-col">
            <button
              type="button"
              onClick={handleIncrement}
              disabled={disabled || value >= max}
              className="w-6 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-navy-800/70 rounded-tr-lg hover:scale-[1.05] disabled:opacity-50"
              aria-label="Increase value"
            >
              <svg
                width="10"
                height="6"
                viewBox="0 0 10 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 5L5 1L9 5"/>
              </svg>
            </button>
            <button
              type="button"
              onClick={handleDecrement}
              disabled={disabled || value <= min}
              className="w-6 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-150 hover:bg-gray-100 dark:hover:bg-navy-800/70 rounded-br-lg hover:scale-[1.05] disabled:opacity-50"
              aria-label="Decrease value"
            >
              <svg
                width="10"
                height="6"
                viewBox="0 0 10 6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M1 1L5 5L9 1"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NumberInputWithButtons;
