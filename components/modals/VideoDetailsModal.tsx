import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, User, FileText, HardDrive, Zap, Video as VideoIcon } from 'lucide-react';
import { Video } from '../../types';

interface VideoDetailsModalProps {
  video: Video | null;
  isOpen: boolean;
  onClose: () => void;
}

const VideoDetailsModal: React.FC<VideoDetailsModalProps> = ({ video, isOpen, onClose }) => {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node) && isOpen) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!video) return null;

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-navy-950/70 backdrop-blur-md"
        >
          <motion.div
            ref={modalRef}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="bg-white dark:bg-navy-800 w-full max-w-sm sm:max-w-lg rounded-[1.5rem] overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-navy-700"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-gray-100 dark:border-navy-700 bg-gray-50/20 dark:bg-navy-900/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10 shrink-0">
                  <VideoIcon size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14px] sm:text-[15px] font-black text-gray-900 dark:text-white tracking-tight">Video Details</h3>
                  <p className="text-[8px] sm:text-[9px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest mt-0.5">Asset metadata & processing</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm active:scale-95 hover:scale-[1.02]"
                aria-label="Close details"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-3.5 sm:p-4">
              {/* Video Thumbnail Preview */}
              <div className="mb-5 sm:mb-6">
                <div className="relative aspect-video rounded-xl overflow-hidden border border-gray-200 dark:border-navy-600 bg-gray-100 dark:bg-navy-900">
                  <img 
                    src={video.thumbnail} 
                    alt={video.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[12px] border-l-gray-800 border-y-[8px] border-y-transparent ml-1"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Basic Information */}
              <div className="mb-5 sm:mb-6">
                <h4 className="text-[13px] sm:text-base font-semibold text-gray-900 dark:text-white mb-2.5 sm:mb-3 flex items-center gap-2">
                  <FileText size={18} className="text-primary" />
                  Basic Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Video Name</label>
                      <p className="text-gray-900 dark:text-white text-[13px] sm:text-base font-medium mt-1 break-words">{video.name}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Video ID</label>
                      <p className="text-gray-900 dark:text-white font-mono text-[12px] sm:text-sm mt-1 break-all">{video.id}</p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">User Email</label>
                      <p className="text-gray-900 dark:text-white text-[13px] sm:text-base font-medium mt-1 break-words">{video.createdBy}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Duration</label>
                      <p className="text-gray-900 dark:text-white font-medium mt-1 flex items-center gap-2">
                        <Clock size={14} className="text-gray-400" />
                        {Math.floor(video.durationSeconds / 60)}:{String(video.durationSeconds % 60).padStart(2, '0')}
                      </p>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Status</label>
                      <div className="mt-1">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          video.status === 'completed' 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' 
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
                        }`}>
                          {video.status}
                        </span>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Created Date</label>
                      <p className="text-gray-900 dark:text-white font-medium mt-1 flex items-center gap-2">
                        <Calendar size={14} className="text-gray-400" />
                        {new Date(video.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="mb-6 sm:mb-8">
                <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                  <HardDrive size={18} className="text-primary" />
                  Technical Specifications
                </h4>
                <div className="bg-gray-50 dark:bg-navy-900/50 rounded-xl p-4 sm:p-6 border border-gray-200 dark:border-navy-700">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">Resolution</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{video.metadata.resolution}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">Frame Rate</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{video.metadata.fps} FPS</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">Bitrate</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{video.metadata.bitrate}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">File Size</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {formatFileSize(Math.floor(video.durationSeconds * 1500000 / 8))} {/* Estimated */}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">Codec</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">H.264</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500 dark:text-muted">Container</span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">MP4</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Processing Information */}
              <div>
                <h4 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                  <Zap size={18} className="text-primary" />
                  Processing Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Last Updated</label>
                    <p className="text-gray-900 dark:text-white font-medium mt-1">
                      {new Date(video.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 dark:text-muted uppercase tracking-wider">Processing Progress</label>
                    <div className="mt-2">
                      {video.status === 'completed' ? (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-green-100 dark:bg-green-900/20 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full w-full"></div>
                          </div>
                          <span className="text-xs text-green-600 dark:text-green-400 font-medium">100%</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-blue-100 dark:bg-blue-900/20 rounded-full h-2">
                            <div className="bg-blue-500 h-2 rounded-full w-3/4 animate-pulse"></div>
                          </div>
                          <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">75%</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 sm:p-5 bg-gray-50/50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700">
              <div className="flex justify-end">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-primary hover:bg-primary-600 text-white text-[11px] sm:text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
                >
                  Close Details
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VideoDetailsModal;
