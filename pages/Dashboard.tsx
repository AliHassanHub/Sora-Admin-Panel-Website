import React, { useState, useEffect, useRef } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { 
  Users, Video, Zap, DollarSign, RefreshCcw, MoreVertical, 
  Play, ArrowRight, Activity, X, Globe, Cpu, Server, Wifi, 
  CheckCircle2, AlertTriangle, ExternalLink, Download, Shield, Eye, Trash2,
  Euro
} from 'lucide-react';
import AnalyticsGraph, { type AnalyticsGraphHandle } from '../components/dashboard/AnalyticsGraph';
import StatAnalyticsDrawer from '../components/dashboard/StatAnalyticsDrawer';
import StatsCard from '../components/StatsCard';
import { mockApi } from '../lib/mockApi';
import { Video as VideoType, User as UserType, Payment as PaymentType } from '../types';
import AnimatedPageWrapper from '../components/layout/AnimatedPageWrapper';
import PageHeader from '../components/layout/PageHeader';
import Skeleton from '../components/ui/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import type { StatKey } from '../data/statDrawerData';
import ResponsiveTable from '../components/ui/ResponsiveTable';
import MobileTableCard, { MobileTableCardSkeleton } from '../components/ui/MobileTableCard';
import VideoPreviewModal from '../components/modals/VideoPreviewModal';
import VideoDetailsModal from '../components/modals/VideoDetailsModal';
import DeleteConfirmationModal from '../components/modals/DeleteConfirmationModal';
 

const Dashboard: React.FC = () => {
  const { addToast } = useOutletContext<{ addToast: (m: string, t?: any, u?: any) => void }>();
  const navigate = useNavigate();
  const [videos, setVideos] = useState<VideoType[]>([]);
  const [users, setUsers] = useState<UserType[]>([]);
  const [payments, setPayments] = useState<PaymentType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activePanel, setActivePanel] = useState<StatKey | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const analyticsRef = useRef<AnalyticsGraphHandle>(null);

  const [previewVideo, setPreviewVideo] = useState<VideoType | null>(null);
  const [detailsVideo, setDetailsVideo] = useState<VideoType | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [v, u, p] = await Promise.all([
        mockApi.videos.getAll(), 
        mockApi.users.getAll(),
        mockApi.payments.getAll()
      ]);
      setVideos(v);
      setUsers(u);
      setPayments(p);
      setIsLoading(false);
    };
    fetchData();

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const refreshChart = () => {
    analyticsRef.current?.refresh();
  };

  const systemMetrics = [
    { label: 'Uptime', value: '99.98%', icon: Server, color: 'text-success', status: 'Optimal' },
    { label: 'Latency', value: '42ms', icon: Wifi, color: 'text-primary', status: 'Stable' },
    { label: 'System Load', value: '24%', icon: Cpu, color: 'text-warning', status: 'Normal' },
    { label: 'Nodes', value: '128', icon: Globe, color: 'text-primary', status: 'Online' },
  ];

  const handleAction = async (action: string, video: VideoType) => {
    switch (action) {
      case 'Play':
        setPreviewVideo(video);
        break;
      case 'View Details':
        setDetailsVideo(video);
        break;
      case 'Delete':
        setDeleteId(video.id);
        break;
      default:
        addToast(`${action} initiated`, 'info');
    }
    setActiveMenu(null);
  };

  const handleDelete = async () => {
    if (deleteId) {
      setIsDeleting(true);
      const videoToDelete = videos.find(v => v.id === deleteId);
      
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setVideos(prev => prev.filter(v => v.id !== deleteId));
        setDeleteId(null);
        
        await mockApi.videos.delete(deleteId);
        
        addToast(`Video "${videoToDelete?.name}" deleted successfully`, 'success', async () => {
          if (videoToDelete) {
            await mockApi.videos.restore(videoToDelete);
            const restored = await mockApi.videos.getAll();
            setVideos(restored);
            addToast(`Video "${videoToDelete.name}" restored`, 'info');
          }
        });
      } catch (error) {
        addToast('Failed to delete video', 'error');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const recentVideos = videos.slice(0, 5);

  return (
    <>
      <AnimatedPageWrapper>
        <PageHeader 
          title="System Overview" 
          subtitle="Monitor user growth, asset volume, and service performance."
          actions={
            <button 
              onClick={refreshChart}
              className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-xs font-bold rounded-2xl text-gray-700 dark:text-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all active:scale-[0.98]"
            >
              <RefreshCcw size={14} className="text-primary" /> Refresh Data
            </button>
          }
        />

        <div className="space-y-6 sm:space-y-8 pb-20">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {isLoading ? (
              [...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-3xl" />)
            ) : (
              <>
                <div onClick={() => setActivePanel('users')} className="cursor-pointer transition-all duration-200 rounded-3xl p-4" title="Total registered users and growth analytics">
                  <StatsCard title="Total Users" value={users.length} icon={Users} trend={{ value: 12, isUp: true }} />
                </div>
                <div onClick={() => setActivePanel('videos')} className="cursor-pointer transition-all duration-200 rounded-3xl p-4" title="Video volume and processing health">
                  <StatsCard title="Total Videos" value={videos.length} icon={Video} trend={{ value: 8, isUp: true }} />
                </div>
                <div onClick={() => setActivePanel('generations')} className="cursor-pointer transition-all duration-200 rounded-3xl p-4" title="Generation activity volume and usage patterns">
                  <StatsCard title="Generations" value="45.9k" icon={Zap} trend={{ value: 15, isUp: true }} />
                </div>
                <div onClick={() => setActivePanel('revenue')} className="cursor-pointer transition-all duration-200 rounded-3xl p-4" title="Revenue totals and billing trends">
                  <StatsCard title="Revenue" value="€12.8k" icon={Euro} trend={{ value: 2, isUp: false }} />
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
            <div className="lg:col-span-2 bg-white dark:bg-navy-800 p-4 sm:p-8 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-sm transition-colors overflow-hidden">
              <AnalyticsGraph ref={analyticsRef} onToast={addToast} />
            </div>

            <div className="bg-white dark:bg-navy-800 p-4 sm:p-8 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-sm transition-colors flex flex-col h-full">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5 sm:mb-8 flex items-center gap-2">
                <Activity size={18} className="text-primary" /> Service Health
              </h2>
              <div className="space-y-5 sm:space-y-6 flex-1">
                {systemMetrics.map((m) => (
                  <div key={m.label} className="flex items-center gap-4 group/metric hover:bg-gray-100 dark:hover:bg-navy-700 rounded-xl p-2 transition-colors">
                    <div className={`w-12 h-12 rounded-2xl bg-gray-50 dark:bg-navy-900 flex items-center justify-center border border-gray-100 dark:border-navy-700 group-hover/metric:border-primary/40 transition-all ${m.color}`}>
                      <m.icon size={22} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-xs font-bold text-gray-600 dark:text-muted uppercase tracking-wider">{m.label}</span>
                        <span className="text-[10px] font-extrabold text-success uppercase">{m.status}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="text-xl font-extrabold text-gray-900 dark:text-white tracking-tight">{m.value}</p>
                        <div className="w-16 h-1 bg-gray-100 dark:bg-navy-700 rounded-full overflow-hidden">
                          <div className="h-full bg-primary w-[75%]" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 sm:mt-8 p-4 bg-gray-50 dark:bg-navy-900/50 rounded-2xl border border-gray-100 dark:border-navy-700">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={14} className="text-success" />
                  <span className="text-[10px] font-bold text-gray-900 dark:text-white uppercase tracking-widest">Live Updates</span>
                </div>
                <p className="text-[11px] text-gray-600 dark:text-muted leading-relaxed italic">
                  Infrastructure is currently optimal. All generation nodes are responsive.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 overflow-hidden shadow-sm transition-colors">
            <div className="p-4 sm:p-8 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Videos</h2>
              <button 
                onClick={() => navigate('/payments')}
                className="text-xs font-bold text-primary hover:text-primary-600 flex items-center gap-1.5 group transition-all"
              >
                View Ledger <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <div className="p-4 sm:p-0">
              <ResponsiveTable<VideoType>
                items={recentVideos}
                isLoading={isLoading}
                emptyMessage={recentVideos.length === 0 ? 'No data available' : 'No data available'}
                skeletonCount={3}
                getRowKey={(v) => v.id}
                renderMobileSkeletonCard={(i) => <MobileTableCardSkeleton type="videos" />}
                renderMobileCard={(v: VideoType) => (
                  <MobileTableCard
                    type="videos"
                    item={v}
                    actionsDisabled={false}
                    actions={[
                      { label: 'Play Video', onClick: () => handleAction('Play', v), icon: Play },
                      { label: 'View Details', onClick: () => handleAction('View Details', v), icon: Eye },
                      { label: 'Delete', onClick: () => handleAction('Delete', v), icon: X, danger: true },
                    ]}
                  />
                )}
                renderTable={() => (
                  <table className="w-full text-left min-w-[700px]">
                    <thead className="bg-gray-50 dark:bg-navy-900/50 border-b border-gray-100 dark:border-navy-700">
                      <tr className="text-[10px] uppercase font-bold text-gray-600 dark:text-muted tracking-widest">
                        <th className="px-8 py-4">Video Asset</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="pl-8 pr-4 py-4">Duration</th>
                        <th className="pl-4 pr-8 py-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-navy-700">
                      {isLoading ? (
                        [...Array(3)].map((_, i) => (
                          <tr key={i}><td colSpan={4} className="px-8 py-5"><Skeleton className="h-10 w-full" /></td></tr>
                        ))
                      ) : (
                        recentVideos.map((v, i) => (
                          <motion.tr 
                            key={v.id} 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.05 }}
                            className="hover:bg-gray-50 dark:hover:bg-navy-900/50 transition-colors group hover:scale-[1.005]"
                          >
                            <td className="px-8 py-5">
                              <div className="flex items-center gap-4">
                                <img src={v.thumbnail} className="w-12 h-8 rounded-lg object-cover border border-gray-200 dark:border-navy-600 shadow-sm" alt="" />
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-gray-700 dark:text-white line-clamp-1">{v.name}</span>
                                  <span className="text-[10px] text-gray-400 dark:text-muted font-mono uppercase tracking-tighter">ID: {v.id.substring(0, 8)}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-8 py-5">
                              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-widest ${v.status === 'completed' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'}`}>
                                {v.status}
                              </span>
                            </td>
                            <td className="pl-8 pr-4 py-5 text-xs font-bold text-gray-600 dark:text-muted">
                              {Math.floor(v.durationSeconds / 60)}m {v.durationSeconds % 60}s
                            </td>
                            <td className="pl-4 pr-8 py-5 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleAction('Play', v)}
                                  className="p-2.5 text-gray-500 dark:text-muted hover:text-primary hover:bg-primary/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                                  aria-label={`Play video ${v.name}`}
                                >
                                  <Play size={18} />
                                </button>
                                <button 
                                  onClick={() => handleAction('View Details', v)}
                                  className="p-2.5 text-gray-500 dark:text-muted hover:text-primary hover:bg-primary/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                                  aria-label={`View details for ${v.name}`}
                                >
                                  <Eye size={18} />
                                </button>
                                <button 
                                  onClick={() => handleAction('Delete', v)}
                                  className="p-2.5 text-gray-500 dark:text-muted hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-red-500/20"
                                  aria-label={`Delete video ${v.name}`}
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </motion.tr>
                      ))
                    )}
                  </tbody>
                </table>
              )}
            />
          </div>
        </div>

        </div>

      </AnimatedPageWrapper>

      <StatAnalyticsDrawer
        open={!!activePanel}
        statKey={activePanel}
        users={users}
        videos={videos}
        payments={payments}
        onClose={() => setActivePanel(null)}
        onNavigate={(href) => { navigate(href); setActivePanel(null); }}
        onToast={addToast}
      />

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
    </>
  );
};

export default Dashboard;
