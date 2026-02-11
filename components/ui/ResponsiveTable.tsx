import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

type Props<T> = {
  items: T[];
  isLoading: boolean;
  emptyMessage: string;
  tableMinWidthClassName?: string;
  skeletonCount?: number;
  renderTable: () => React.ReactNode;
  renderMobileCard: (item: T) => React.ReactNode;
  renderMobileSkeletonCard: (idx: number) => React.ReactNode;
  getRowKey: (item: T) => string;
};

const ResponsiveTable = function ResponsiveTable<T>({
  items,
  isLoading,
  emptyMessage,
  skeletonCount = 5,
  renderTable,
  renderMobileCard,
  renderMobileSkeletonCard,
  getRowKey,
}: Props<T>) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateShadows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    const maxScrollLeft = Math.max(0, scrollWidth - clientWidth);
    setCanScrollLeft(scrollLeft > 2);
    setCanScrollRight(scrollLeft < maxScrollLeft - 2);
  }, []);

  useEffect(() => {
    updateShadows();
  }, [items.length, isLoading, updateShadows]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onScroll = () => updateShadows();
    el.addEventListener('scroll', onScroll, { passive: true });

    const ro = new ResizeObserver(() => updateShadows());
    ro.observe(el);

    return () => {
      el.removeEventListener('scroll', onScroll);
      ro.disconnect();
    };
  }, [updateShadows]);

  const showEmpty = !isLoading && items.length === 0;

  const skeletons = useMemo(() => {
    return Array.from({ length: skeletonCount }, (_, i) => i);
  }, [skeletonCount]);

  return (
    <>
      {/* Mobile (<640px): card layout */}
      <div className="sm:hidden space-y-4">
        {isLoading ? (
          skeletons.map((i) => (
            <div key={i}>{renderMobileSkeletonCard(i)}</div>
          ))
        ) : showEmpty ? (
          <div className="px-6 py-16 text-center text-gray-400 italic">{emptyMessage}</div>
        ) : (
          items.map((item) => (
            <div key={getRowKey(item)}>{renderMobileCard(item)}</div>
          ))
        )}
      </div>

      {/* Tablet/Desktop (>=640px): horizontal scroll wrapper, keep original table */}
      <div className="hidden sm:block relative">
        {canScrollLeft && (
          <div className="pointer-events-none absolute left-0 top-0 h-full w-8 bg-gradient-to-r from-white dark:from-navy-800 to-transparent z-10" />
        )}
        {canScrollRight && (
          <div className="pointer-events-none absolute right-0 top-0 h-full w-8 bg-gradient-to-l from-white dark:from-navy-800 to-transparent z-10" />
        )}

        <div ref={scrollRef} className="overflow-x-auto w-full scrollbar-hide scroll-smooth">
          {isLoading || !showEmpty ? (
            renderTable()
          ) : (
            <div className="px-8 py-24 text-center text-gray-400 italic">{emptyMessage}</div>
          )}
        </div>
      </div>
    </>
  );
} as <T>(props: Props<T>) => React.ReactElement;

export default memo(ResponsiveTable) as typeof ResponsiveTable;
