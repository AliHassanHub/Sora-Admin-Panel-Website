
import React, { useState, useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { 
  Search, Calendar, Download, CreditCard, ExternalLink, 
  Filter, RefreshCcw, XCircle, ArrowRight, Banknote,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import { mockApi } from '../lib/mockApi';
import { Payment } from '../types';
import AnimatedPageWrapper from '../components/layout/AnimatedPageWrapper';
import PageHeader from '../components/layout/PageHeader';
import { motion, AnimatePresence } from 'framer-motion';
import Skeleton from '../components/ui/Skeleton';
import ResponsiveTable from '../components/ui/ResponsiveTable';
import MobileTableCard, { MobileTableCardSkeleton } from '../components/ui/MobileTableCard';

import PaymentDetailsModal from '../components/modals/PaymentDetailsModal';
const Payments: React.FC = () => {
  const { addToast } = useOutletContext<{ addToast: (m: string, t?: any) => void }>();
  const location = useLocation();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalPayments, setTotalPayments] = useState(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  useEffect(() => {
    const key = (location.state as any)?.highlightKey as string | undefined;
    if (!key) return;
    setHighlightKey(String(key));
  }, [location.state]);

  useEffect(() => {
    if (!highlightKey) return;
    const el = document.querySelector(`[data-highlight-key="${CSS.escape(highlightKey)}"]`) as HTMLElement | null;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = window.setTimeout(() => setHighlightKey(null), 2400);
    return () => window.clearTimeout(t);
  }, [highlightKey]);

  const fetchPayments = async (page: number = currentPage, search: string = searchTerm, status: string = statusFilter, dateRangeParam: { start: string; end: string } = dateRange) => {
    setIsLoading(true);
    const result = await mockApi.payments.getPaginated({ page, pageSize, search, statusFilter: status, dateRange: dateRangeParam });
    setPayments(result.data);
    setTotalPayments(result.total);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPayments(currentPage, searchTerm, statusFilter, dateRange);
  }, [currentPage, searchTerm, statusFilter, dateRange]);

  const totalPages = Math.ceil(totalPayments / pageSize);

  const handleExport = () => {
    addToast('Generating export file...', 'info');
    setTimeout(() => {
      addToast('Download started', 'success');
    }, 1500);
  };

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setDateRange({ start: '', end: '' });
    setCurrentPage(1);
    addToast('Filters reset', 'info');
  };

  return (
    <AnimatedPageWrapper>
      <PageHeader 
        title="Payments" 
        subtitle="Manage billing, transactions, and revenue history."
        actions={
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary hover:bg-primary-600 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-primary/20 active:scale-95"
          >
            <Download size={16} /> Export CSV
          </button>
        }
      />

      <div className="space-y-6 pb-20">
        <div className="bg-white dark:bg-navy-800 p-4 sm:p-8 rounded-[2rem] border border-gray-200 dark:border-navy-700 shadow-sm transition-all">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-end">
            
            <div className="lg:col-span-4 space-y-2">
              <label className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-[0.15em] ml-1">Lookup Customer</label>
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl px-5 py-3 hover:border-primary/30 dark:hover:border-primary/20 focus-within:ring-2 ring-primary/20 transition-all group shadow-inner">
                <Search size={18} className="text-gray-400 dark:text-muted group-focus-within:text-primary transition-colors shrink-0" />
                <input 
                  type="text" 
                  placeholder="Enter email address..." 
                  className="bg-transparent border-none outline-none text-sm w-full text-gray-900 dark:text-white placeholder-gray-400"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <label className="text-[10px] font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-[0.15em] ml-1">Accounting Period</label>
              <div className="relative">
                <div className="flex items-center bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl px-5 py-2 shadow-inner hover:shadow-md transition-all duration-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/30 overflow-hidden">
                  <Calendar size={14} className="text-gray-400 dark:text-gray-500 mr-3 shrink-0" />
                  <div className="flex items-center gap-1 flex-1">
                    <input 
                      type="date" 
                      className="flex-1 bg-transparent border-none outline-none text-xs font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-white dark:hover:bg-navy-800 focus:bg-white dark:focus:bg-navy-800 rounded-md px-2 py-1.5 transition-colors duration-150 [&::-webkit-datetime-edit-text]:text-gray-900 [&::-webkit-datetime-edit-text]:dark:text-white [&::-webkit-datetime-edit-month-field]:text-gray-900 [&::-webkit-datetime-edit-month-field]:dark:text-white [&::-webkit-datetime-edit-day-field]:text-gray-900 [&::-webkit-datetime-edit-day-field]:dark:text-white [&::-webkit-datetime-edit-year-field]:text-gray-900 [&::-webkit-datetime-edit-year-field]:dark:text-white [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                    />
                    <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 flex-shrink-0 mx-2"></div>
                    <input 
                      type="date" 
                      className="flex-1 bg-transparent border-none outline-none text-xs font-semibold text-gray-900 dark:text-white cursor-pointer hover:bg-white dark:hover:bg-navy-800 focus:bg-white dark:focus:bg-navy-800 rounded-md px-2 py-1.5 transition-colors duration-150 [&::-webkit-datetime-edit-text]:text-gray-900 [&::-webkit-datetime-edit-text]:dark:text-white [&::-webkit-datetime-edit-month-field]:text-gray-900 [&::-webkit-datetime-edit-month-field]:dark:text-white [&::-webkit-datetime-edit-day-field]:text-gray-900 [&::-webkit-datetime-edit-day-field]:dark:text-white [&::-webkit-datetime-edit-year-field]:text-gray-900 [&::-webkit-datetime-edit-year-field]:dark:text-white [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-2">
              <label className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-[0.15em] ml-1">Settlement Status</label>
              <div className="relative group">
                <select 
                  className="w-full bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl px-5 py-3 text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 ring-primary/20 cursor-pointer shadow-inner appearance-none transition-all"
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                >
                  <option value="All">All Transactions</option>
                  <option value="Paid">Fulfilled (Paid)</option>
                  <option value="Pending">In Process (Pending)</option>
                  <option value="Failed">Declined (Failed)</option>
                </select>
                <Filter size={14} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 dark:text-muted pointer-events-none" />
              </div>
            </div>
            
            <div className="lg:col-span-1">
              <button 
                onClick={handleReset}
                className="w-full h-[48px] sm:h-[52px] flex items-center justify-center bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 text-gray-400 hover:text-red-500 rounded-2xl transition-all shadow-inner active:scale-95 group"
                title="Reset Filters"
              >
                <RefreshCcw size={20} className="group-hover:rotate-180 transition-transform duration-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-navy-800 rounded-[2rem] border border-gray-200 dark:border-navy-700 overflow-hidden shadow-sm transition-colors">
          <div className="p-4 sm:p-0">
            <ResponsiveTable<Payment>
              items={payments}
              isLoading={isLoading}
              emptyMessage={payments.length === 0 ? 'No records identified' : 'No data available'}
              skeletonCount={5}
              getRowKey={(p) => p.id}
              renderMobileSkeletonCard={(i) => (
                <MobileTableCardSkeleton type="payments" />
              )}
              renderMobileCard={(p: Payment) => (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0 }}
                  className={`${highlightKey === p.id ? 'rounded-2xl ring-2 ring-primary/30 bg-primary/5 shadow-[0_0_0_4px_rgba(99,102,241,0.10)] transition-all' : ''} hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-all`}
                >
                  <MobileTableCard
                    type="payments"
                    item={p}
                    actions={[
                      { label: 'Open Details', onClick: () => { setSelectedPayment(p); setIsModalOpen(true); }, icon: ExternalLink },
                    ]}
                  />
                </motion.div>
              )}
              renderTable={() => (
                <table className="w-full text-left min-w-[900px]">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-navy-900/50 text-gray-400 dark:text-muted text-[10px] uppercase tracking-widest font-bold border-y border-gray-100 dark:border-navy-700 sticky top-0 z-10">
                      <th className="px-8 py-5">Transaction Token</th>
                      <th className="px-8 py-5">Customer Email</th>
                      <th className="px-8 py-5">Amount</th>
                      <th className="px-8 py-5">Date</th>
                      <th className="px-8 py-5">Status</th>
                      <th className="px-8 py-5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-navy-700">
                    <AnimatePresence mode='popLayout'>
                      {isLoading ? (
                        [...Array(5)].map((_, i) => (
                          <tr key={i}><td colSpan={6} className="px-8 py-6"><div className="h-12 w-full shimmer rounded"></div></td></tr>
                        ))
                      ) : payments.length > 0 ? (
                        payments.map((p, idx) => (
                          <motion.tr 
                            key={p.id} 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: idx * 0.05 }}
                            data-highlight-key={p.id}
                            className={`hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-colors group hover:scale-[1.005] ${highlightKey === p.id ? 'bg-primary/5 shadow-[inset_0_0_0_2px_rgba(99,102,241,0.25)]' : ''}`}
                          >
                            <td className="px-8 py-6">
                              <div className="flex items-center gap-3 text-xs font-mono text-gray-400 dark:text-muted uppercase">
                                <Banknote size={14} className="text-primary/60" />
                                {p.id}
                              </div>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-sm font-bold text-gray-900 dark:text-white break-words">{p.userEmail}</span>
                            </td>
                            <td className="px-8 py-6">
                              <span className="text-base font-extrabold text-gray-900 dark:text-white tracking-tight">€{p.amount.toFixed(2)}</span>
                            </td>
                            <td className="px-8 py-6 text-xs font-bold text-gray-500 dark:text-muted uppercase">
                              {new Date(p.date).toLocaleString(undefined, { dateStyle: 'medium' })}
                            </td>
                            <td className="px-8 py-6">
                              <span className={`text-[9px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full transition-all ${
                                p.status === 'paid' ? 'bg-success/10 text-success' : 
                                p.status === 'pending' ? 'bg-primary/10 text-primary' : 
                                'bg-danger/10 text-danger'
                              }`}>
                                {p.status}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <button 
                                onClick={() => { setSelectedPayment(p); setIsModalOpen(true); }}
                                className="p-2.5 text-gray-400 dark:text-muted hover:text-primary hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm active:scale-95"
                              >
                                <ExternalLink size={18} />
                              </button>
                            </td>
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={6} className="px-8 py-24 text-center text-gray-400 italic">No records identified</td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              )}
            />
          </div>

          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50/50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 flex flex-col sm:flex-row items-center justify-between gap-4">
              <span className="text-xs text-gray-500 dark:text-muted font-medium">
                Page <span className="text-gray-900 dark:text-white font-bold">{currentPage}</span> of <span className="text-gray-900 dark:text-white font-bold">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  className="p-2 text-gray-400 dark:text-muted hover:text-gray-900 dark:hover:text-white disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-navy-700 rounded-lg transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  className="p-2 text-gray-400 dark:text-muted hover:text-gray-900 dark:hover:text-white disabled:opacity-30 hover:bg-gray-100 dark:hover:bg-navy-700 rounded-lg transition-colors"
                >
                  <ChevronRight size={20} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <PaymentDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        payment={selectedPayment}
      />
    </AnimatedPageWrapper>
  );
};

export default Payments;
