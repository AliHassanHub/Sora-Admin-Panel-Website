
import React, { useState, useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { 
  Search, 
  Play, 
  Eye, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  X,
  Clock,
  Maximize
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { mockApi } from '../lib/mockApi';
import { Video } from '../types';
import VideoPreviewModal from '../components/modals/VideoPreviewModal';
import VideoDetailsModal from '../components/modals/VideoDetailsModal';
import DeleteConfirmationModal from '../components/modals/DeleteConfirmationModal';
import ToastContainer from '../components/ui/ToastContainer';
import ResponsiveTable from '../components/ui/ResponsiveTable';
import RowActionMenu from '../components/ui/RowActionMenu';
import MobileTableCard, { MobileTableCardSkeleton } from '../components/ui/MobileTableCard';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  onUndo?: () => void;
}

const Videos: React.FC = () => {
  const { addToast } = useOutletContext<{ addToast: (m: string, t?: any, u?: any) => void }>();
  const location = useLocation();
  const [videos, setVideos] = useState<Video[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [previewVideo, setPreviewVideo] = useState<Video | null>(null);
  const [detailsVideo, setDetailsVideo] = useState<Video | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const pageSize = 10;
  const [totalVideos, setTotalVideos] = useState(0);

  useEffect(() => {
    const key = (location.state as any)?.highlightKey as string | undefined;
    if (!key) return;
    setHighlightKey(String(key));
  }, [location.state]);

  useEffect(() => {
    if (!highlightKey) return;
    const k = CSS.escape(highlightKey);
    const el = document.querySelector(`[data-highlight-key="${k}"], [data-highlight-name="${k}"]`) as HTMLElement | null;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = window.setTimeout(() => setHighlightKey(null), 2400);
    return () => window.clearTimeout(t);
  }, [highlightKey]);

  const fetchVideos = async (page: number, search: string, status: string) => {
    setIsLoading(true);
    const result = await mockApi.videos.getPaginated({ page, pageSize, search, statusFilter: status });
    setVideos(result.data);
    setTotalVideos(result.total);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchVideos(currentPage, searchTerm, statusFilter);
  }, [currentPage, searchTerm, statusFilter]);

  const totalPages = Math.ceil(totalVideos / pageSize);

  const showToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success', onUndo?: () => void) => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type, onUndo }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleDelete = async () => {
    if (deleteId) {
      setIsDeleting(true);
      const videoToDelete = videos.find(v => v.id === deleteId);
      
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        await mockApi.videos.delete(deleteId);
        setDeleteId(null);
        
        await fetchVideos(currentPage, searchTerm, statusFilter);
        
        showToast(`Video "${videoToDelete?.name}" deleted successfully`, 'success', async () => {
          if (videoToDelete) {
            await mockApi.videos.restore(videoToDelete);
            await fetchVideos(currentPage, searchTerm, statusFilter);
            showToast(`Video "${videoToDelete.name}" restored`, 'info');
          }
        });
      } catch (error) {
        showToast('Failed to delete video', 'error');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const handlePlayVideo = (video: Video) => {
    setPreviewVideo(video);
  };

  const handleViewDetails = (video: Video) => {
    setDetailsVideo(video);
  };

  const handleDeleteClick = (videoId: string) => {
    setDeleteId(videoId);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <>
      <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500 pb-20">
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3 bg-gray-50 dark:bg-navy-900 border border-gray-200 dark:border-navy-700 rounded-2xl px-5 py-3 hover:border-primary/30 dark:hover:border-primary/20 focus-within:ring-2 ring-primary/20 transition-all group md:w-96 transition-all shadow-sm">
            <Search size={20} className="text-gray-400 dark:text-muted" />
            <input 
              type="text" 
              placeholder="Search assets..." 
              className="bg-transparent border-none outline-none text-sm w-full text-gray-900 dark:text-white placeholder-gray-400"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex items-center bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl p-1 shrink-0 shadow-sm">
              {['All', 'Completed', 'Processing'].map(status => (
                <button
                  key={status}
                  onClick={() => { setStatusFilter(status); setCurrentPage(1); }}
                  className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all ${
                    statusFilter === status 
                      ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                      : 'text-gray-500 dark:text-muted hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 overflow-hidden shadow-sm">
          <div className="p-4 sm:p-0">
            <ResponsiveTable<Video>
              items={videos}
              isLoading={isLoading}
              emptyMessage={videos.length === 0 ? 'No records matching your criteria.' : 'No data available'}
              skeletonCount={5}
              getRowKey={(v) => v.id}
              renderMobileSkeletonCard={(i) => (
                <MobileTableCardSkeleton type="videos" />
              )}
              renderMobileCard={(video: Video) => (
                <div
                  data-highlight-key={video.id}
                  data-highlight-name={video.name}
                  className={`${highlightKey === video.id || highlightKey === video.name ? 'rounded-2xl ring-2 ring-primary/30 bg-primary/5 shadow-[0_0_0_4px_rgba(99,102,241,0.10)] transition-all' : ''} hover:scale-[1.02] hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-all`}
                >
                  <MobileTableCard
                    type="videos"
                    item={video}
                    actionsDisabled={isDeleting}
                    actions={[
                      { label: 'Play Video', onClick: () => handlePlayVideo(video), icon: Play },
                      { label: 'View Details', onClick: () => handleViewDetails(video), icon: Eye },
                      { label: 'Delete', onClick: () => handleDeleteClick(video.id), icon: Trash2, danger: true },
                    ]}
                  />
                </div>
              )}
              renderTable={() => (
                <table className="w-full text-left min-w-[800px]">
                  <thead>
                    <tr className="bg-gray-50/50 dark:bg-navy-900/50 text-gray-400 dark:text-muted text-[10px] uppercase tracking-wider font-bold border-y border-gray-100 dark:border-navy-700 sticky top-0 z-10">
                      <th className="px-6 py-4">Asset</th>
                      <th className="px-6 py-4">Filename</th>
                      <th className="px-6 py-4">Duration</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-navy-700">
                    {isLoading ? (
                      [...Array(5)].map((_, i) => (
                        <tr key={i}>
                          <td colSpan={6} className="px-6 py-4"><div className="h-12 shimmer rounded-xl w-full"></div></td>
                        </tr>
                      ))
                    ) : videos.length > 0 ? (
                      videos.map((video, idx) => (
                        <motion.tr
                          key={video.id}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.02 }}
                          data-highlight-key={video.id}
                          data-highlight-name={video.name}
                          className={`hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-colors group hover:scale-[1.005] ${highlightKey === video.id || highlightKey === video.name ? 'bg-primary/5 shadow-[inset_0_0_0_2px_rgba(99,102,241,0.25)]' : ''}`}
                        >
                          <td className="px-6 py-4">
                            <div className="relative w-24 h-14 rounded-xl overflow-hidden border border-gray-200 dark:border-navy-600 bg-gray-100 dark:bg-navy-900">
                              <img src={video.thumbnail} alt="" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Play size={16} className="text-white fill-white" />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{video.name}</p>
                            <p className="text-[10px] text-gray-400 dark:text-muted font-mono uppercase">ID: {video.id}</p>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-muted font-medium">
                              <Clock size={14} />
                              {Math.floor(video.durationSeconds / 60)}:{String(video.durationSeconds % 60).padStart(2, '0')}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-full ${
                              video.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'
                            }`}>
                              {video.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-xs text-gray-500 dark:text-muted font-medium">
                            {new Date(video.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-2">
                              {/* Desktop: Show individual buttons */}
                              <div className="hidden sm:flex items-center gap-2">
                                <button 
                                  onClick={() => handlePlayVideo(video)}
                                  className="p-2.5 text-gray-400 dark:text-muted hover:text-primary hover:bg-primary/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                                  aria-label={`Play video ${video.name}`}
                                >
                                  <Play size={18} />
                                </button>
                                <button 
                                  onClick={() => handleViewDetails(video)}
                                  className="p-2.5 text-gray-400 dark:text-muted hover:text-primary hover:bg-primary/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                                  aria-label={`View details for ${video.name}`}
                                >
                                  <Eye size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteClick(video.id)}
                                  disabled={isDeleting}
                                  className="p-2.5 text-gray-400 dark:text-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                  aria-label={`Delete video ${video.name}`}
                                >
                                  {isDeleting && deleteId === video.id ? (
                                    <div className="w-4 h-4 border-2 border-red-600/30 border-t-red-600 rounded-full animate-spin"></div>
                                  ) : (
                                    <Trash2 size={18} />
                                  )}
                                </button>
                              </div>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-20 text-center">
                          <p className="text-gray-400 dark:text-muted italic">No records matching your criteria.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            />
          </div>

          {/* Pagination */}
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

      {/* Video Preview Modal */}
      <VideoPreviewModal
        video={previewVideo}
        isOpen={!!previewVideo}
        onClose={() => setPreviewVideo(null)}
      />

      {/* Video Details Modal */}
      <VideoDetailsModal
        video={detailsVideo}
        isOpen={!!detailsVideo}
        onClose={() => setDetailsVideo(null)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        itemName={videos.find(v => v.id === deleteId)?.name || ''}
        isLoading={isDeleting}
      />

      {/* Toast Container */}
      <ToastContainer
        toasts={toasts}
        onClose={removeToast}
      />
    </>
  );
};

export default Videos;
