import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  Save, 
  RotateCcw, 
  DollarSign, 
  Clock, 
  ShieldCheck, 
  MonitorPlay, 
  ChevronDown, 
  Check, 
  Coins, 
  Timer 
} from 'lucide-react';
import { mockApi } from '../lib/mockApi';
import { Settings as SettingsType } from '../types';
import AnimatedPageWrapper from '../components/layout/AnimatedPageWrapper';
import PageHeader from '../components/layout/PageHeader';
import NumberInputWithButtons from '../components/ui/NumberInputWithButtons';

// Currency options constant
const CURRENCY_OPTIONS = [
  { value: 'EUR', label: 'EUR - Euro' },
  { value: 'USD', label: 'USD - US Dollar' },
  { value: 'GBP', label: 'GBP - British Pound' },
  { value: 'PKR', label: 'PKR - Pakistani Rupee' },
] as const;

// Default settings - single source of truth
const DEFAULT_SETTINGS: SettingsType = {
  currency: 'EUR',
  pricePerSecond: 0.05,
  maxVideoLength: 300,
  theme: 'dark'
};

const Settings: React.FC = () => {
  const { addToast } = useOutletContext<{ addToast: (m: string, t?: any) => void }>();
  
  // ============================================================================
  // STATE MANAGEMENT
  // ============================================================================
  
  // Main settings state - this is the primary source of truth
  const [settings, setSettings] = useState<SettingsType>(DEFAULT_SETTINGS);
  
  // Commercial and Technical durations are separate independent values
  const [commercialMaxDuration, setCommercialMaxDuration] = useState<number>(300);
  const [technicalMaxDuration, setTechnicalMaxDuration] = useState<number>(300);
  
  // UI interaction states
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isResetting, setIsResetting] = useState<boolean>(false);
  
  // Currency dropdown states
  const [currencyOpen, setCurrencyOpen] = useState<boolean>(false);
  const [dropdownReady, setDropdownReady] = useState<boolean>(false);
  const currencyRef = useRef<HTMLDivElement>(null);
  const dropdownBoundsRef = useRef<DOMRect | null>(null);
  
  // Aside sticky detection state
  const asideCardRef = useRef<HTMLDivElement>(null);
  const [isAsideStuck, setIsAsideStuck] = useState<boolean>(false);

  // ============================================================================
  // INITIAL DATA LOADING
  // ============================================================================
  
  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      try {
        setIsLoading(true);
        
        const loadedSettings = await mockApi.settings.get();
        
        if (!isMounted) return;
        
        // Use loaded settings as-is (they come validated from API)
        setSettings(loadedSettings);
        setCommercialMaxDuration(loadedSettings.maxVideoLength);
        setTechnicalMaxDuration(loadedSettings.maxVideoLength);
        
      } catch (error) {
        console.error('Failed to load settings:', error);
        
        if (!isMounted) return;
        
        // Fallback to defaults on error
        setSettings(DEFAULT_SETTINGS);
        setCommercialMaxDuration(DEFAULT_SETTINGS.maxVideoLength);
        setTechnicalMaxDuration(DEFAULT_SETTINGS.maxVideoLength);
        
        addToast('Failed to load settings. Using defaults.', 'error');
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, [addToast]);

  // ============================================================================
  // CURRENCY DROPDOWN MANAGEMENT
  // ============================================================================
  
  // Close dropdown on outside click, escape key, or scroll
  useEffect(() => {
    if (!currencyOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (currencyRef.current && !currencyRef.current.contains(event.target as Node)) {
        setCurrencyOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCurrencyOpen(false);
      }
    };

    const handleScroll = () => {
      setCurrencyOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscapeKey);
    document.addEventListener('scroll', handleScroll, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscapeKey);
      document.removeEventListener('scroll', handleScroll, true);
    };
  }, [currencyOpen]);

  // Update dropdown position when opened and on scroll/resize
  useEffect(() => {
    if (!currencyOpen) {
      setDropdownReady(false);
      return;
    }

    const updateDropdownPosition = () => {
      if (currencyRef.current) {
        dropdownBoundsRef.current = currencyRef.current.getBoundingClientRect();
        setDropdownReady(true);
      }
    };

    // Initial position update with small delay for DOM rendering
    const timeoutId = setTimeout(updateDropdownPosition, 0);
    
    // Update position on scroll and resize
    window.addEventListener('scroll', updateDropdownPosition, true);
    window.addEventListener('resize', updateDropdownPosition);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('scroll', updateDropdownPosition, true);
      window.removeEventListener('resize', updateDropdownPosition);
    };
  }, [currencyOpen]);

  // ============================================================================
  // ASIDE STICKY DETECTION
  // ============================================================================
  
  useEffect(() => {
    let rafId = 0;
    const STICKY_OFFSET = 96; // 24 * 4 = 96px (top-24 in Tailwind)

    const checkStickyState = () => {
      cancelAnimationFrame(rafId);
      
      rafId = window.requestAnimationFrame(() => {
        const element = asideCardRef.current;
        if (!element) return;
        
        const rect = element.getBoundingClientRect();
        setIsAsideStuck(rect.top <= STICKY_OFFSET + 1);
      });
    };

    // Initial check
    checkStickyState();
    
    // Listen to scroll and resize events
    window.addEventListener('scroll', checkStickyState, { passive: true });
    window.addEventListener('resize', checkStickyState);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', checkStickyState);
      window.removeEventListener('resize', checkStickyState);
    };
  }, []);

  // ============================================================================
  // EVENT HANDLERS
  // ============================================================================
  
  /**
   * Handle currency selection from dropdown
   */
  const handleCurrencyChange = useCallback(async (newCurrency: string) => {
    // Close dropdown immediately for responsiveness
    setCurrencyOpen(false);
    setDropdownReady(false);
    
    try {
      // Save to localStorage
      const updatedSettings = {
        ...settings,
        currency: newCurrency
      };
      await mockApi.settings.save(updatedSettings);
      
      // Update local state after successful save
      setSettings(prevSettings => ({ ...prevSettings, currency: newCurrency }));
      
    } catch (error) {
      console.error('Failed to save currency change:', error);
      addToast('Failed to update currency', 'error');
    }
  }, [settings, addToast]);

  /**
   * Handle price per second change
   */
  const handlePriceChange = useCallback((newPrice: number) => {
    setSettings(prevSettings => ({
      ...prevSettings,
      pricePerSecond: newPrice
    }));
  }, []);

  /**
   * Reset all settings to defaults
   */
  const handleReset = useCallback(async () => {
    if (isResetting) return;
    
    try {
      setIsResetting(true);
      
      // Reset all local state to defaults
      setSettings(DEFAULT_SETTINGS);
      setCommercialMaxDuration(DEFAULT_SETTINGS.maxVideoLength);
      setTechnicalMaxDuration(DEFAULT_SETTINGS.maxVideoLength);
      
      // Save defaults to API/localStorage
      await mockApi.settings.save(DEFAULT_SETTINGS);
      
      addToast('Settings reset to defaults', 'success');
      
    } catch (error) {
      console.error('Failed to reset settings:', error);
      addToast('Failed to reset settings', 'error');
    } finally {
      setIsResetting(false);
    }
  }, [addToast, isResetting]);

  /**
   * Save current settings
   */
  const handleSave = useCallback(async (event: React.FormEvent) => {
    event.preventDefault();
    
    if (isSaving) return;

    try {
      setIsSaving(true);
      
      // Prepare settings object to save
      // Use commercial max duration as the primary maxVideoLength
      const settingsToSave: SettingsType = {
        currency: settings.currency,
        pricePerSecond: settings.pricePerSecond,
        maxVideoLength: commercialMaxDuration,
        theme: settings.theme
      };
      
      // Save to API/localStorage
      await mockApi.settings.save(settingsToSave);
      
      // Update local state to match what was saved
      setSettings(settingsToSave);
      
      addToast('Platform configuration synchronized', 'success');
      
    } catch (error) {
      console.error('Failed to save settings:', error);
      addToast('Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  }, [settings.currency, settings.pricePerSecond, settings.theme, commercialMaxDuration, addToast, isSaving]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================
  
  /**
   * Get currency symbol based on selected currency
   */
  const getCurrencySymbol = useCallback((currency: string): string => {
    const symbolMap: Record<string, string> = {
      'USD': '$',
      'EUR': '€',
      'GBP': '£',
      'PKR': 'Rs '
    };
    return symbolMap[currency] || currency + ' ';
  }, []);

  /**
   * Calculate preview values for sidebar
   */
  const previewValues = useMemo(() => {
    const symbol = getCurrencySymbol(settings.currency);
    const renderCost60s = (settings.pricePerSecond * 60).toFixed(2);
    const maxCapacityCost = (settings.pricePerSecond * commercialMaxDuration).toFixed(2);

    return {
      symbol,
      renderCost60s,
      maxCapacityCost
    };
  }, [settings.currency, settings.pricePerSecond, commercialMaxDuration, getCurrencySymbol]);

  /**
   * Get display label for currently selected currency
   */
  const currentCurrencyLabel = useMemo(() => {
    const option = CURRENCY_OPTIONS.find(opt => opt.value === settings.currency);
    return option?.label || settings.currency;
  }, [settings.currency]);

  // ============================================================================
  // CURRENCY DROPDOWN COMPONENT
  // ============================================================================
  
  const CurrencyDropdown = useCallback(() => {
    if (!currencyOpen || !dropdownReady || !dropdownBoundsRef.current) {
      return null;
    }

    const { left, top, height, width } = dropdownBoundsRef.current;
    
    const dropdownStyle: React.CSSProperties = {
      position: 'fixed',
      left: `${left}px`,
      top: `${top + height + 8}px`,
      width: `${width}px`,
      zIndex: 60,
    };

    return createPortal(
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -8 }}
          transition={{ duration: 0.18 }}
          style={dropdownStyle}
          className="bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl py-2 overflow-hidden"
          role="listbox"
          aria-label="Currency options"
        >
          {CURRENCY_OPTIONS.map((option) => {
            const isSelected = option.value === settings.currency;
            
            return (
              <button
                type="button"
                key={option.value}
                onClick={() => handleCurrencyChange(option.value)}
                className={`w-full px-4 py-2.5 text-left text-xs font-bold transition-colors flex items-center justify-between gap-3 hover:scale-[1.02] ${
                  isSelected
                    ? 'bg-gray-50 dark:bg-navy-900/40 text-gray-900 dark:text-white'
                    : 'text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-navy-900'
                }`}
                role="option"
                aria-selected={isSelected}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check size={16} className="text-primary shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>,
      document.body
    );
  }, [currencyOpen, dropdownReady, settings.currency, handleCurrencyChange]);

  // ============================================================================
  // LOADING STATE
  // ============================================================================
  
  if (isLoading) {
    return (
      <AnimatedPageWrapper>
        <PageHeader 
          title="Settings" 
          subtitle="Manage global system thresholds, monetization policies, and technical constraints."
        />
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <RotateCcw size={48} className="animate-spin text-primary mx-auto mb-4" />
            <p className="text-gray-500 dark:text-muted text-sm">Loading settings...</p>
          </div>
        </div>
      </AnimatedPageWrapper>
    );
  }

  // ============================================================================
  // MAIN RENDER
  // ============================================================================
  
  return (
    <AnimatedPageWrapper>
      <PageHeader 
        title="Settings" 
        subtitle="Manage global system thresholds, monetization policies, and technical constraints."
      />

      <div className="flex flex-col lg:flex-row gap-5 sm:gap-8 pb-20">
        {/* ====================================================================
            MAIN SETTINGS FORM
            ==================================================================== */}
        <form onSubmit={handleSave} className="flex-1 lg:max-w-[66.666667%] space-y-6">
          
          {/* Commercial Policy Section */}
          <section className="bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-sm overflow-hidden transition-colors">
            <div className="p-5 border-b border-gray-100 dark:border-navy-700 bg-gray-50/50 dark:bg-navy-900/30 flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <DollarSign size={18} />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Commercial Policy</h3>
            </div>
            
            <div className="p-4 sm:p-6 md:p-8 space-y-6 sm:space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                
                {/* Currency Selector */}
                <div className="space-y-2">
                  <label 
                    htmlFor="currency-selector"
                    className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-widest ml-1"
                  >
                    Default Currency
                  </label>
                  <div className="relative" ref={currencyRef}>
                    <button
                      type="button"
                      id="currency-selector"
                      onClick={() => setCurrencyOpen(prev => !prev)}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all cursor-pointer shadow-inner hover:bg-gray-50 dark:hover:bg-navy-900/70 hover:scale-[1.02]"
                      aria-haspopup="listbox"
                      aria-expanded={currencyOpen}
                      aria-label="Select currency"
                    >
                      <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {currentCurrencyLabel}
                      </span>
                      <ChevronDown 
                        size={16} 
                        className={`text-gray-400 transition-transform ${currencyOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <CurrencyDropdown />
                </div>

                {/* Render Rate Input */}
                <NumberInputWithButtons
                  value={settings.pricePerSecond}
                  onChange={handlePriceChange}
                  min={0}
                  max={999999.99}
                  step={0.01}
                  label="Render Rate"
                  icon={Coins}
                />

                {/* Commercial Max Duration Input */}
                <NumberInputWithButtons
                  value={commercialMaxDuration}
                  onChange={setCommercialMaxDuration}
                  min={1}
                  max={99999}
                  step={1}
                  label="Max Duration (s)"
                  icon={Timer}
                />
              </div>
            </div>
          </section>

          {/* Technical Constraints Section */}
          <section className="bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-sm overflow-hidden transition-colors">
            <div className="p-5 border-b border-gray-100 dark:border-navy-700 bg-gray-50/50 dark:bg-navy-900/30 flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                <Clock size={18} />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white">Technical Constraints</h3>
            </div>
            
            <div className="p-4 sm:p-6 md:p-8">
              <NumberInputWithButtons
                value={technicalMaxDuration}
                onChange={setTechnicalMaxDuration}
                min={1}
                max={99999}
                step={1}
                label="Max Duration (s)"
                icon={Clock}
              />
            </div>
          </section>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 pt-4">
            <button 
              type="button" 
              onClick={handleReset}
              disabled={isResetting}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-gray-700 dark:text-white font-bold rounded-2xl hover:bg-gray-200 dark:hover:bg-navy-700 hover:scale-[1.02] transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Reset settings to defaults"
            >
              <RotateCcw 
                size={18} 
                className={isResetting ? 'animate-spin' : ''} 
                aria-hidden="true"
              />
              {isResetting ? 'Resetting...' : 'Reset Defaults'}
            </button>
            
            <button 
              type="submit" 
              disabled={isSaving}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-10 py-3 bg-primary hover:bg-primary-600 hover:scale-[1.02] text-white font-bold rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Save configuration"
            >
              {isSaving ? (
                <RotateCcw size={18} className="animate-spin" aria-hidden="true" />
              ) : (
                <Save size={18} aria-hidden="true" />
              )}
              {isSaving ? 'Synchronizing...' : 'Save Configuration'}
            </button>
          </div>
        </form>

        {/* ====================================================================
            SIDEBAR - CALCULATED RATE PREVIEW
            ==================================================================== */}
        <aside className="lg:w-[33.333333%] lg:flex-shrink-0">
          <div
            ref={asideCardRef}
            className={`bg-white dark:bg-navy-800 p-4 sm:p-8 rounded-3xl border border-gray-200 dark:border-navy-700 sticky top-24 transition-all duration-200 will-change-transform ${
              isAsideStuck
                ? 'shadow-lg ring-1 ring-primary/10 translate-y-[1px]'
                : 'shadow-sm'
            }`}
          >
            <h4 className="text-gray-900 dark:text-white font-bold flex items-center gap-2 uppercase tracking-widest text-[10px] mb-6">
              <MonitorPlay size={16} className="text-primary" aria-hidden="true" />
              Calculated Rate
            </h4>
            
            <div className="space-y-4">
              {/* 60 Second Render Cost */}
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-gray-500 dark:text-muted">60s Render</span>
                <span className="text-gray-900 dark:text-white">
                  {previewValues.symbol}{previewValues.renderCost60s}
                </span>
              </div>
              
              {/* Max Capacity Cost */}
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-gray-500 dark:text-muted">Max Capacity</span>
                <span className="text-gray-900 dark:text-white">
                  {previewValues.symbol}{previewValues.maxCapacityCost}
                </span>
              </div>
              
              {/* Divider */}
              <div className="h-px bg-gray-100 dark:bg-navy-700 w-full" />
              
              {/* Active Guard Section */}
              <div className="pt-2">
                <div className="flex items-center gap-3 mb-3">
                  <ShieldCheck className="text-success" size={18} aria-hidden="true" />
                  <h4 className="text-gray-900 dark:text-white font-bold text-[10px] uppercase tracking-widest">
                    Active Guard
                  </h4>
                </div>
                <p className="text-[10px] text-gray-400 dark:text-muted leading-relaxed">
                  Real-time toxicity screening and DRM validation are active for all transactions in {settings.currency}.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </AnimatedPageWrapper>
  );
};

export default Settings;