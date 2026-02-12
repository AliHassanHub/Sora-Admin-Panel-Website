import React, { useState, useEffect } from 'react';
import { useLocation, useOutletContext } from 'react-router-dom';
import { 
  Search, 
  Ban, 
  UserCheck, 
  ArrowUpDown,
  Calendar,
  Video,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  User as UserIcon
} from 'lucide-react';
import { mockApi } from '../lib/mockApi';
import { User } from '../types';
import AnimatedPageWrapper from '../components/layout/AnimatedPageWrapper';
import PageHeader from '../components/layout/PageHeader';
import { motion, AnimatePresence } from 'framer-motion';
import Skeleton from '../components/ui/Skeleton';
import ResponsiveTable from '../components/ui/ResponsiveTable';
import MobileTableCard, { MobileTableCardSkeleton } from '../components/ui/MobileTableCard';

const Users: React.FC = () => {
  const { addToast } = useOutletContext<{ addToast: (m: string, t?: any) => void }>();
  const location = useLocation();
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [isLoading, setIsLoading] = useState(true);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const [totalUsers, setTotalUsers] = useState(0);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const key = (location.state as any)?.highlightKey as string | undefined;
    if (!key) return;
    setHighlightKey(String(key));
    setCurrentPage(1); // Ensure we're on page 1 to show the highlighted user
  }, [location.state]);

  useEffect(() => {
    if (!highlightKey) return;
    const k = CSS.escape(highlightKey);
    const el = document.querySelector(`[data-highlight-key="${k}"], [data-highlight-email="${k}"]`) as HTMLElement | null;
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = window.setTimeout(() => setHighlightKey(null), 5000); // Extended to 5 seconds
    return () => window.clearTimeout(t);
  }, [highlightKey]);

  const fetchUsers = async (page: number = currentPage, search: string = searchTerm) => {
    setIsLoading(true);
    const result = await mockApi.users.getPaginated({ page, pageSize, search });
    setUsers(result.data);
    setTotalUsers(result.total);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers(currentPage, searchTerm);
  }, [currentPage, searchTerm]);

  const totalPages = Math.ceil(totalUsers / pageSize);

  const filteredUsers = users.sort((a, b) => sortOrder === 'asc' ? a.totalVideos - b.totalVideos : b.totalVideos - a.totalVideos);

  const toggleStatus = async (id: string) => {
    const user = users.find(u => u.id === id);
    if (!user) return;

    const updatedUser = await mockApi.users.toggleBlock(id);
    setUsers(prev => prev.map(u => u.id === id ? updatedUser : u));
    
    addToast(
      `User ${user.email} is now ${updatedUser.status}`, 
      updatedUser.status === 'active' ? 'success' : 'warning'
    );
  };

  return (
    <>
      <AnimatedPageWrapper>
        <PageHeader 
          title="Users" 
          subtitle="Manage user accounts, status, and activity levels."
        />

        <div className="space-y-6 pb-20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 focus-within:ring-2 ring-primary/20 hover:border-primary/30 dark:hover:border-primary/20 transition-all w-full md:w-96 shadow-sm">
              <Search size={20} className="text-gray-400 dark:text-muted" />
              <input 
                type="text" 
                placeholder="Search by email..." 
                className="bg-transparent border-none outline-none text-sm w-full text-gray-900 dark:text-white placeholder-gray-400 font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <button 
              onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
              className="flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-2xl text-xs font-bold text-gray-700 dark:text-white hover:bg-gray-50 dark:hover:bg-navy-700 transition-all shadow-sm active:scale-95"
            >
              <ArrowUpDown size={16} className="text-primary" />
              Sort by: {sortOrder === 'asc' ? 'Lowest Volume' : 'Highest Volume'}
            </button>
          </div>

          <div className="bg-white dark:bg-navy-800 rounded-[2rem] border border-gray-200 dark:border-navy-700 overflow-hidden shadow-sm transition-colors">
            <div className="p-4 sm:p-0">
              <ResponsiveTable<User>
                items={filteredUsers}
                isLoading={isLoading}
                emptyMessage={filteredUsers.length === 0 ? 'No users matching your search.' : 'No data available'}
                skeletonCount={5}
                getRowKey={(u) => u.id}
                renderMobileSkeletonCard={(i) => (
                  <MobileTableCardSkeleton type="users" />
                )}
                renderMobileCard={(user: User) => (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      scale: highlightKey === user.id || highlightKey === user.email ? 1.02 : 1
                    }}
                    transition={{ delay: 0, scale: { duration: 0.3 } }}
                    data-highlight-key={user.id}
                    data-highlight-email={user.email}
                    className={`${highlightKey === user.id || highlightKey === user.email ? 'bg-primary/10 border-2 border-primary/30 rounded-2xl' : ''} hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-all`}
                  >
                    <MobileTableCard
                      type="users"
                      item={user}
                      actions={[
                        {
                          label: 'View Details',
                          onClick: () => { setSelectedUser(user); setIsDetailsModalOpen(true); },
                          icon: Eye,
                        },
                        {
                          label: 'Toggle Access',
                          onClick: () => toggleStatus(user.id),
                          icon: user.status === 'active' ? UserCheck : Ban,
                        },
                      ]}
                    />
                  </motion.div>
                )}
                renderTable={() => (
                  <table className="w-full text-left min-w-[800px]">
                    <thead>
                      <tr className="bg-gray-50/50 dark:bg-navy-900/50 text-gray-400 dark:text-muted text-[10px] uppercase tracking-widest font-bold border-y border-gray-100 dark:border-navy-700 sticky top-0 z-10">
                        <th className="px-8 py-5">User</th>
                        <th className="px-8 py-5">Status</th>
                        <th className="px-8 py-5">Joined</th>
                        <th className="px-8 py-5">Videos</th>
                        <th className="px-8 py-5 text-right">Access</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-navy-700">
                      <AnimatePresence mode='popLayout'>
                        {isLoading ? (
                          [...Array(5)].map((_, i) => (
                            <tr key={i}><td colSpan={5} className="px-8 py-6"><div className="h-12 w-full shimmer rounded"></div></td></tr>
                          ))
                        ) : filteredUsers.length > 0 ? (
                          filteredUsers.map((user, idx) => (
                            <motion.tr 
                              key={user.id} 
                              initial={{ opacity: 0 }}
                              animate={{ 
                                opacity: 1,
                                scale: highlightKey === user.id || highlightKey === user.email ? 1.01 : 1
                              }}
                              transition={{ delay: idx * 0.05, scale: { duration: 0.3 } }}
                              data-highlight-key={user.id}
                              data-highlight-email={user.email}
                              className={`hover:bg-gray-50/80 dark:hover:bg-navy-900/50 transition-colors group hover:scale-[1.005] ${highlightKey === user.id || highlightKey === user.email ? 'bg-primary/10 border-l-4 border-primary' : ''}`}
                            >
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-bold border border-primary/10 group-hover:scale-105 transition-transform">
                                    {user.email.charAt(0).toUpperCase()}
                                  </div>
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white break-words">{user.email}</span>
                                    <span className="text-[10px] text-gray-400 dark:text-muted font-mono uppercase tracking-tighter">ID: {user.id}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <span className={`text-[10px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-xl transition-all ${
                                  user.status === 'active' ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'
                                }`}>
                                  {user.status}
                                </span>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-muted font-bold uppercase">
                                  <Calendar size={14} className="text-gray-400" />
                                  {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-2 text-xs text-gray-900 dark:text-white font-extrabold tracking-tight">
                                  <Video size={14} className="text-primary" />
                                  {user.totalVideos} Videos
                                </div>
                              </td>
                              <td className="px-8 py-6 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    onClick={() => { setSelectedUser(user); setIsDetailsModalOpen(true); }}
                                    className="p-2.5 text-gray-500 dark:text-muted hover:text-primary hover:bg-primary/10 hover:scale-[1.05] rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                                    title="View Details"
                                  >
                                    <Eye size={20} />
                                  </button>
                                  <button 
                                    onClick={() => toggleStatus(user.id)}
                                    className={`p-3 rounded-2xl transition-all shadow-sm active:scale-90 ${
                                      user.status === 'active' 
                                        ? 'text-gray-400 dark:text-muted hover:text-red-500 hover:bg-white dark:hover:bg-navy-700' 
                                        : 'text-gray-400 dark:text-muted hover:text-success hover:bg-white dark:hover:bg-navy-700'
                                    }`}
                                    title={user.status === 'active' ? 'Restrict' : 'Allow'}
                                  >
                                    {user.status === 'active' ? <Ban size={20} /> : <UserCheck size={20} />}
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="px-8 py-24 text-center text-gray-400 italic">No users matching your search.</td>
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
      </AnimatedPageWrapper>

      <AnimatePresence>
        {isDetailsModalOpen && selectedUser && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-navy-950/60 backdrop-blur-sm"
              onClick={() => setIsDetailsModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[210] flex items-center justify-center p-4"
            >
              <div className="bg-white dark:bg-navy-800 rounded-3xl border border-gray-200 dark:border-navy-700 shadow-2xl max-w-md w-full overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">User Details</h2>
                    <button
                      onClick={() => setIsDetailsModalOpen(false)}
                      className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-navy-700 rounded-xl transition-all"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                        <UserIcon size={24} className="text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{selectedUser.email}</p>
                        <p className="text-sm text-gray-500 dark:text-muted">User ID: {selectedUser.id}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Status</label>
                        <p className={`text-sm font-medium ${selectedUser.status === 'active' ? 'text-green-600' : 'text-red-600'}`}>
                          {selectedUser.status}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Total Videos</label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.totalVideos}</p>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Premium Status</label>
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            selectedUser.isPremium 
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' 
                              : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
                          }`}>
                            {selectedUser.isPremium ? 'Premium' : 'Free'}
                          </span>
                        </div>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Role</label>
                        <p className={`text-sm font-medium ${selectedUser.role === 'admin' ? 'text-purple-600' : 'text-gray-900 dark:text-white'}`}>
                          {selectedUser.role}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Last Login</label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never'}
                        </p>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Storage Used</label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{selectedUser.storageUsed} GB</p>
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs font-bold text-gray-500 dark:text-muted uppercase tracking-wider">Joined Date</label>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {new Date(selectedUser.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Users;
