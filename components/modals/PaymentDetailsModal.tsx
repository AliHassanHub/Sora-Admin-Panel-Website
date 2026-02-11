import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Mail, Calendar, Banknote, CheckCircle, Clock, XCircle, Hash, Shield, CreditCardIcon } from 'lucide-react';
import { Payment } from '../../types';

interface PaymentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: Payment | null;
}

const PaymentDetailsModal: React.FC<PaymentDetailsModalProps> = ({ isOpen, onClose, payment }) => {
  if (!isOpen || !payment) return null;

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle size={20} className="text-green-500" />;
      case 'pending':
        return <Clock size={20} className="text-blue-500" />;
      case 'failed':
      case 'refunded':
        return <XCircle size={20} className="text-red-500" />;
      default:
        return <Clock size={20} className="text-blue-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const baseClasses = "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wide";
    switch (status) {
      case 'paid':
        return `${baseClasses} bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800`;
      case 'pending':
        return `${baseClasses} bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800`;
      case 'failed':
      case 'refunded':
        return `${baseClasses} bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800`;
      default:
        return `${baseClasses} bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800`;
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative w-full max-w-lg sm:max-w-md md:max-w-lg bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-primary text-white p-3 relative">
            <button
              onClick={onClose}
              className="absolute top-2 right-2 p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={16} />
            </button>
            <div className="flex items-center gap-2">
              <Shield size={18} className="text-primary-100" />
              <div>
                <h2 className="text-base font-bold tracking-tight">Payment Details</h2>
                <p className="text-primary-100 text-[10px]">Transaction Information</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-3">
            {/* Amount Section */}
            <div className="text-center mb-4">
              <div className="bg-gray-50 dark:bg-navy-900/50 rounded-lg p-3 border border-gray-200 dark:border-navy-700">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CreditCard size={24} className="text-primary" />
                  <div>
                    <p className="text-[10px] text-gray-500 dark:text-muted uppercase tracking-wide">Total Amount</p>
                    <p className="text-xl font-black text-gray-900 dark:text-white">€{payment.amount.toFixed(2)}</p>
                  </div>
                </div>
                <div className={getStatusBadge(payment.status)}>
                  {getStatusIcon(payment.status)}
                  <span>{payment.status}</span>
                </div>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Left Column */}
              <div className="flex flex-col gap-2">
                <div className="bg-gray-50 dark:bg-navy-900/50 rounded-md p-2 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Hash size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Transaction ID</span>
                  </div>
                  <p className="text-[10px] font-mono text-gray-900 dark:text-white break-all">{payment.id}</p>
                </div>

                <div className="bg-gray-50 dark:bg-navy-900/50 rounded-md p-2 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Mail size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Customer</span>
                  </div>
                  <p className="text-[10px] text-gray-900 dark:text-white">{payment.userEmail}</p>
                </div>
              </div>

              {/* Right Column */}
              <div className="flex flex-col gap-2">
                <div className="bg-gray-50 dark:bg-navy-900/50 rounded-md p-2 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Calendar size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Date & Time</span>
                  </div>
                  <p className="text-[10px] text-gray-900 dark:text-white">
                    {new Date(payment.date).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <p className="text-[9px] text-gray-500 dark:text-muted mt-0.5">
                    {new Date(payment.date).toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </p>
                </div>

                <div className="bg-gray-50 dark:bg-navy-900/50 rounded-md p-2 flex-1">
                  <div className="flex items-center gap-1.5 mb-1">
                    <CreditCardIcon size={14} className="text-primary" />
                    <span className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Payment Method</span>
                  </div>
                  <p className="text-[10px] text-gray-900 dark:text-white">Credit Card **** 4242</p>
                </div>
              </div>
            </div>

            {/* Additional Info */}
            <div className="mt-3 bg-gray-50 dark:bg-navy-900/50 rounded-md p-2">
              <h3 className="text-[10px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wide mb-1.5">Transaction Summary</h3>
              <div className="space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span className="text-gray-900 dark:text-white font-medium">€{(payment.amount * 0.9).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Processing Fee</span>
                  <span className="text-gray-900 dark:text-white font-medium">€{(payment.amount * 0.1).toFixed(2)}</span>
                </div>
                <div className="border-t border-gray-200 dark:border-navy-700 pt-1 flex justify-between font-bold">
                  <span className="text-gray-900 dark:text-white">Total</span>
                  <span className="text-gray-900 dark:text-white">€{payment.amount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 dark:bg-navy-900/50 border-t border-gray-200 dark:border-navy-700 text-center">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Banknote size={12} className="text-primary" />
              <span className="text-[10px] font-medium text-gray-700 dark:text-gray-300">Secure Transaction</span>
            </div>
            <p className="text-[9px] text-gray-500 dark:text-muted">
              Processed by Sora Admin Panel • For support: admin@sora.com
            </p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PaymentDetailsModal;
