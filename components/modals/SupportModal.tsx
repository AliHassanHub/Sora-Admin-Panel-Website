
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ExternalLink, LifeBuoy, Send, Book, Code, Slack, MessageSquare, CheckCircle2 } from 'lucide-react';

interface SupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  addToast: (m: string, t?: any) => void;
}

const SupportModal: React.FC<SupportModalProps> = ({ isOpen, onClose, addToast }) => {
  const [showContactForm, setShowContactForm] = useState(false);
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const resources = [
    { title: 'Knowledge Base', desc: 'Detailed documentation for system ops.', icon: Book, url: 'https://docs.sora.com/kb' },
    { title: 'API Reference', desc: 'In-depth guide for the Sora Synthesis API.', icon: Code, url: 'https://docs.sora.com/api' },
    { title: 'Slack Community', desc: 'Chat with other grid administrators.', icon: Slack, url: 'https://sora-admin.slack.com' },
  ];

  const handleResourceClick = (url: string) => {
    addToast(`Accessing external documentation...`, 'info');
    setTimeout(() => window.open(url, '_blank'), 600);
  };

  const handleContactSupport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) {
      addToast('Please fill in all fields', 'error');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      addToast('Support ticket #SR-1029 successfully created', 'success');
      setIsSubmitting(false);
      setShowContactForm(false);
      setTicketSubject('');
      setTicketMessage('');
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-navy-950/70 backdrop-blur-md" 
          onClick={onClose} 
        />
        
        {/* Modal */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-md bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[2.25rem] shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="p-5 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between bg-gray-50/30 dark:bg-navy-900/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10 shadow-sm">
                <LifeBuoy size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-gray-900 dark:text-white tracking-tight leading-none">Help & Support</h2>
                <p className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest mt-1">Sora Synthesis Service</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm">
              <X size={20} />
            </button>
          </div>

          <div className="p-5 space-y-5 max-h-[70vh] overflow-y-auto scrollbar-hide">
            {!showContactForm ? (
              <>
                <div className="space-y-3">
                  <h3 className="text-[10px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-[0.2em] ml-1 mb-2">Common Resources</h3>
                  {resources.map((r, i) => (
                    <motion.button 
                      key={i} 
                      whileHover={{ x: 4 }}
                      onClick={() => handleResourceClick(r.url)}
                      className="w-full flex items-center justify-between p-3.5 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700 hover:border-primary/40 transition-all group text-left"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-9 h-9 rounded-xl bg-white dark:bg-navy-800 flex items-center justify-center text-primary border border-gray-100 dark:border-navy-700 group-hover:bg-primary group-hover:text-white transition-all">
                          <r.icon size={18} />
                        </div>
                        <div>
                          <p className="text-[13px] font-bold text-gray-900 dark:text-white">{r.title}</p>
                          <p className="text-[10px] text-gray-500 dark:text-muted font-medium">{r.desc}</p>
                        </div>
                      </div>
                      <ExternalLink size={16} className="text-gray-300 group-hover:text-primary transition-colors" />
                    </motion.button>
                  ))}
                </div>

                <div className="p-5 bg-primary/[0.03] dark:bg-primary/[0.02] rounded-3xl border border-primary/10 space-y-4">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="text-primary" size={20} />
                    <p className="text-[13px] font-bold text-gray-900 dark:text-white">Direct Assistance</p>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-muted leading-relaxed font-medium">
                    Encountering technical barriers or deployment anomalies? Connect with our dedicated engineering support team.
                  </p>
                  <button 
                    onClick={() => setShowContactForm(true)}
                    className="w-full py-3 bg-primary hover:bg-primary-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                  >
                    <Send size={14} /> Open Support Ticket
                  </button>
                </div>
              </>
            ) : (
              <motion.form 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                onSubmit={handleContactSupport} 
                className="space-y-6"
              >
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest ml-1">Ticket Subject</label>
                    <input 
                      autoFocus
                      type="text" 
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="e.g. Synthesis error on Node-04"
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest ml-1">Anomalous Context</label>
                    <textarea 
                      rows={4}
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                      placeholder="Describe the issue in detail..."
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl text-sm font-medium focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowContactForm(false)}
                    className="flex-1 py-3.5 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 text-gray-600 dark:text-muted text-xs font-bold rounded-2xl transition-all"
                  >
                    Back
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-[2] py-3.5 bg-primary hover:bg-primary-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
                  >
                    {isSubmitting ? 'Transmitting...' : 'Submit Intelligence'}
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SupportModal;
