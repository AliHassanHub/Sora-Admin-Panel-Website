import React, {
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  forwardRef,
} from 'react';
import { Search, User, Video, CreditCard, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { groupByCategory, routeForResult, searchAll, type CategorizedResult, type SearchCategory } from '../data/searchData';

interface GlobalSearchProps {
  onNavigate: ({ href, state }: { href: string; state: any }) => void;
};

export type GlobalSearchHandle = {
  focus: () => void;
};

const CATEGORY_ORDER: SearchCategory[] = ['Users', 'Videos', 'Payments', 'Generations'];

const iconFor = (r: CategorizedResult) => {
  if (r.icon === 'user') return User;
  if (r.icon === 'video') return Video;
  if (r.icon === 'payment') return CreditCard;
  return Sparkles;
};

const GlobalSearch = forwardRef<GlobalSearchHandle, GlobalSearchProps>(function GlobalSearch({ onNavigate }, ref) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const debouncedRef = useRef<number | null>(null);

  useImperativeHandle(ref, () => ({
    focus: () => {
      inputRef.current?.focus();
      setIsOpen(true);
    }
  }), []);

  const results = useMemo(() => searchAll(query, 12), [query]);
  const grouped = useMemo(() => groupByCategory(results), [results]);

  const flattened = useMemo(() => {
    const out: CategorizedResult[] = [];
    for (const cat of CATEGORY_ORDER) {
      const items = grouped[cat];
      if (items.length) out.push(...items);
    }
    return out;
  }, [grouped]);

  useEffect(() => {
    if (!query.trim()) {
      setIsLoading(false);
      setActiveIndex(0);
      return;
    }

    if (debouncedRef.current) window.clearTimeout(debouncedRef.current);
    setIsLoading(true);

    debouncedRef.current = window.setTimeout(() => {
      setIsLoading(false);
      setActiveIndex(0);
    }, 250);

    return () => {
      if (debouncedRef.current) window.clearTimeout(debouncedRef.current);
    };
  }, [query]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }

      if (e.key === 'Escape') {
        setIsOpen(false);
      }

      if (!isOpen) return;
      if (!flattened.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(flattened.length - 1, i + 1));
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }

      if (e.key === 'Enter') {
        const selected = flattened[activeIndex];
        if (selected) {
          const href = routeForResult(selected);
          onNavigate({ href, state: { highlightKey: selected.id } });
          setIsOpen(false);
          inputRef.current?.blur();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, flattened, isOpen, onNavigate]);

  const handleSelect = useCallback((r: CategorizedResult) => {
    const href = routeForResult(r);
    onNavigate({ href, state: { highlightKey: r.id } });
    setIsOpen(false);
    inputRef.current?.blur();
  }, [onNavigate]);

  const showDropdown = isOpen && (query.trim().length > 0);
  const noResults = showDropdown && !isLoading && results.length === 0;

  return (
    <div className="relative w-full transition-all duration-200">
      <div className="flex items-center gap-3 bg-gray-50/50 dark:bg-navy-800/50 border border-gray-200 dark:border-navy-700 rounded-2xl px-5 py-2.5 hover:border-primary/30 dark:hover:border-primary/20 transition-all cursor-text w-full shadow-sm group">
        <Search size={18} className="text-gray-400 dark:text-muted group-hover:text-primary transition-colors" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search identifying resources..."
          className="bg-transparent border-none outline-none text-sm font-medium text-gray-700 dark:text-white w-full placeholder-gray-400"
          aria-label="Global search"
        />

        <div className="ml-auto flex items-center gap-2">
          {isLoading && (
            <div className="w-4 h-4 rounded-full border-2 border-gray-200 dark:border-navy-600 border-t-primary animate-spin" aria-label="Searching" />
          )}
          <div className="flex items-center gap-1.5 bg-white dark:bg-navy-700 px-2 py-1 rounded-xl border border-gray-200 dark:border-navy-600 shadow-sm">
            <span className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-tighter">Ctrl</span>
            <span className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-tighter">K</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.16 }}
            className="absolute left-0 right-0 mt-2 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl overflow-hidden z-[120]"
            role="listbox"
          >
            <div className="max-h-[360px] overflow-y-auto scrollbar-hide py-2">
              {noResults ? (
                <div className="px-4 py-3 text-sm font-bold text-gray-400 dark:text-muted">No results found</div>
              ) : (
                CATEGORY_ORDER.map((cat) => {
                  const items = grouped[cat];
                  if (!items.length) return null;
                  return (
                    <div key={cat}>
                      <div className="px-4 py-2 text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-[0.2em]">
                        {cat}
                      </div>
                      <div className="px-2">
                        {items.map((r) => {
                          const idx = flattened.findIndex((x) => x.category === r.category && x.id === r.id);
                          const active = idx === activeIndex;
                          const Icon = iconFor(r);

                          return (
                            <button
                              key={`${r.type}:${r.id}`}
                              onMouseEnter={() => setActiveIndex(Math.max(0, idx))}
                              onClick={() => handleSelect(r)}
                              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left ${
                                active
                                  ? 'bg-gray-50 dark:bg-navy-900 text-gray-900 dark:text-white'
                                  : 'hover:bg-gray-50 dark:hover:bg-navy-900'
                              }`}
                              role="option"
                              aria-selected={active}
                            >
                              <div className="w-8 h-8 rounded-2xl bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 flex items-center justify-center text-primary">
                                <Icon size={16} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-bold text-gray-900 dark:text-white truncate">{r.title}</div>
                                <div className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest truncate">{r.subtitle}</div>
                              </div>
                              <div className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest">{cat}</div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default memo(GlobalSearch);
