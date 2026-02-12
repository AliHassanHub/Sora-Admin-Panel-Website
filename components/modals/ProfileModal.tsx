
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Shield, User, Lock, Mail, UserCheck, 
  MapPin, Globe, Edit3, Check, Save, Clock, Languages, Upload
} from 'lucide-react';
import { UserData } from '../Layout';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
  setUserData: (u: UserData) => void;
  addToast: (m: string, t?: any) => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, userData, setUserData, addToast }) => {
  const [activeTab, setActiveTab] = useState<'details' | 'security' | 'prefs'>('details');
  const [isEditing, setIsEditing] = useState(false);
  
  // Form State
  const [editName, setEditName] = useState(userData.name);
  const [editEmail, setEditEmail] = useState(userData.email);
  const [editTimezone, setEditTimezone] = useState(userData.timezone);
  const [editLanguage, setEditLanguage] = useState(userData.language);
  const [editImage, setEditImage] = useState(userData.profileImage);

  // Security State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  // Preferences State
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Avatar interaction state
  const [isAvatarHovered, setIsAvatarHovered] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync state when modal opens
  useEffect(() => {
    if (isOpen) {
      setEditName(userData.name);
      setEditEmail(userData.email);
      setEditTimezone(userData.timezone);
      setEditLanguage(userData.language);
      setEditImage(userData.profileImage);
      setIsEditing(false);
      // Load theme from localStorage
      const savedTheme = (localStorage.getItem('sora_theme') as 'light' | 'dark') || 'dark';
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    }
  }, [isOpen, userData]);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmPassword) {
      addToast('All fields are required', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('Password must be at least 6 characters', 'error');
      return;
    }
    // Mock password change
    addToast('Password changed successfully', 'success');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleThemeChange = (newTheme: 'light' | 'dark') => {
    setTheme(newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    localStorage.setItem('sora_theme', newTheme);
    addToast(`Theme changed to ${newTheme}`, 'success');
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        setUserData(prev => ({ ...prev, profileImage: dataUrl }));
        addToast('Profile image updated', 'success');
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  const tabs = [
    { id: 'details', label: 'Profile details', icon: User },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'prefs', label: 'Preferences', icon: UserCheck }
  ];

  const handleSave = () => {
    if (!editName || !editEmail) {
      addToast('Name and Email are required', 'error');
      return;
    }
    setUserData({ 
      name: editName, 
      email: editEmail,
      timezone: editTimezone,
      language: editLanguage,
      profileImage: editImage
    });
    setIsEditing(false);
    addToast('Identity updated successfully', 'success');
  };

  const initials = userData.name.split(' ').map(n => n[0]).join('').toUpperCase();

  const timezoneOptions = [
    'UTC-8 (Pacific Time)',
    'UTC-7 (Mountain Time)',
    'UTC-6 (Central Time)',
    'UTC-5 (Eastern Time)',
    'UTC+0 (London)',
    'UTC+1 (Paris)',
    'UTC+8 (Singapore)',
    'UTC+9 (Tokyo)'
  ];

  const languageOptions = [
    'English (US)',
    'English (UK)',
    'Spanish (ES)',
    'French (FR)',
    'German (DE)',
    'Chinese (Simplified)',
    'Japanese (JP)'
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div 
          initial={{ opacity: 0 }} 
          animate={{ opacity: 1 }} 
          exit={{ opacity: 0 }} 
          className="absolute inset-0 bg-navy-950/75 backdrop-blur-md modal-overlay" 
          onClick={onClose} 
        />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.98, y: 5 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 5 }}
          className="relative w-full max-w-lg max-h-[calc(100vh-2rem)] md:max-h-none bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-[1.75rem] shadow-2xl overflow-hidden flex flex-col z-[120]"
        >
          {/* Header */}
          <div className="px-5 py-3 border-b border-gray-100 dark:border-navy-700 flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-[16px] font-extrabold text-gray-900 dark:text-white tracking-tight">Account</h2>
              <p className="text-[10px] font-medium text-gray-400 dark:text-muted">Manage your identity and security settings</p>
            </div>
            <button 
              onClick={onClose} 
              className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-navy-700 rounded-lg transition-all"
            >
              <X size={16} />
            </button>
          </div>
          
          <div className="flex flex-col md:flex-row h-[calc(100vh-10rem)] md:h-[380px]">
            {/* Sidebar */}
            <div className="w-full md:w-44 border-r border-gray-100 dark:border-navy-700 p-2.5 space-y-1 bg-gray-50/20 dark:bg-navy-900/10 flex flex-col">
              <div className="flex-1 space-y-0.5">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 text-[10px] font-bold rounded-lg transition-all ${
                      activeTab === tab.id 
                        ? 'bg-primary text-white shadow-md shadow-primary/10' 
                        : 'text-gray-500 dark:text-muted hover:bg-white dark:hover:bg-navy-700 hover:text-gray-900 dark:hover:text-white'
                    }`}
                  >
                    <tab.icon size={13} />
                    {tab.label}
                  </button>
                ))}
              </div>
              
              <div className="pt-3 border-t border-gray-100 dark:border-navy-700">
                 <div className="p-2.5 bg-primary/5 rounded-xl border border-primary/10">
                    <p className="text-[8px] font-extrabold text-primary uppercase tracking-[0.2em] mb-0.5">Status</p>
                    <p className="text-[10px] font-bold text-gray-700 dark:text-white">Professional Tier</p>
                 </div>
              </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 p-5 md:p-5 overflow-y-auto scrollbar-hide">
              {activeTab === 'details' ? (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div className="flex items-center gap-4">
                    <div 
                      className="relative cursor-pointer"
                      onMouseEnter={() => setIsAvatarHovered(true)}
                      onMouseLeave={() => setIsAvatarHovered(false)}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      {userData.profileImage ? (
                        <img 
                          src={userData.profileImage} 
                          alt="Profile" 
                          className="w-12 h-12 rounded-xl border border-primary/20 shadow-md object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary text-base font-extrabold border border-primary/20 shadow-md">
                          {initials}
                        </div>
                      )}
                      <div className="absolute -bottom-1 -right-1 p-1 bg-success rounded-md border-2 border-white dark:border-navy-800 shadow-sm">
                        <Shield size={9} className="text-white" />
                      </div>
                      {isAvatarHovered && (
                        <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                          <Edit3 size={16} className="text-white" />
                        </div>
                      )}
                    </div>
                    <div className="space-y-0.5">
                      <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white leading-tight">{userData.name}</h3>
                      <div className="flex items-center gap-2 text-[9px] font-extrabold text-success uppercase tracking-[0.1em]">
                         Verified Admin
                      </div>
                      <p className="text-[9px] text-gray-400 dark:text-muted font-bold pt-0.5">Admin ID: <span className="font-mono text-primary/80">SYS-94021-X</span></p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                    <div className="space-y-1">
                      <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Profile Image</label>
                      {isEditing ? (
                        <div className="space-y-2">
                          <input 
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (e) => {
                                  const dataUrl = e.target?.result as string;
                                  setEditImage(dataUrl);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-primary/30 dark:border-primary/20 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all file:mr-2 file:py-1 file:px-2 file:rounded-md file:border-0 file:text-[9px] file:font-semibold file:bg-primary file:text-white hover:file:bg-primary/80"
                          />
                          {editImage && (
                            <div className="flex items-center gap-2">
                              <img src={editImage} alt="Preview" className="w-8 h-8 rounded-lg object-cover border border-gray-200 dark:border-navy-700" />
                              <span className="text-[9px] text-gray-500 dark:text-muted">Preview</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Upload size={12} className="text-muted" />
                          {userData.profileImage ? 'Image uploaded' : 'No image'}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Full Name</label>
                      {isEditing ? (
                        <input 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-primary/30 dark:border-primary/20 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all"
                        />
                      ) : (
                        <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white">
                          {userData.name}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Email Address</label>
                      {isEditing ? (
                        <input 
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-primary/30 dark:border-primary/20 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all"
                        />
                      ) : (
                        <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white truncate">
                          {userData.email}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Timezone</label>
                      {isEditing ? (
                        <select 
                          value={editTimezone}
                          onChange={(e) => setEditTimezone(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-primary/30 dark:border-primary/20 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all cursor-pointer"
                        >
                          {timezoneOptions.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                        </select>
                      ) : (
                        <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Clock size={12} className="text-muted" />
                          {userData.timezone}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Language</label>
                      {isEditing ? (
                        <select 
                          value={editLanguage}
                          onChange={(e) => setEditLanguage(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-primary/30 dark:border-primary/20 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all cursor-pointer"
                        >
                          {languageOptions.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                        </select>
                      ) : (
                        <div className="px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white flex items-center gap-2">
                          <Globe size={12} className="text-muted" />
                          {userData.language}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : activeTab === 'security' ? (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div>
                    <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white mb-3">Change Password</h3>
                    <form onSubmit={handlePasswordChange} className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Current Password</label>
                        <input 
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all"
                          placeholder="Enter current password"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">New Password</label>
                        <input 
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all"
                          placeholder="Enter new password"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] font-extrabold text-gray-400 dark:text-muted uppercase tracking-widest ml-0.5">Confirm New Password</label>
                        <input 
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2 rounded-lg bg-gray-50 dark:bg-navy-900 border border-gray-100 dark:border-navy-700 text-[10px] font-bold text-gray-900 dark:text-white outline-none focus:ring-1 ring-primary/50 transition-all"
                          placeholder="Confirm new password"
                        />
                      </div>
                      <button type="submit" className="w-full py-2 bg-primary hover:bg-primary-600 text-white text-[10px] font-bold rounded-lg transition-all active:scale-95">Change Password</button>
                    </form>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white mb-3">Two-Factor Authentication</h3>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-navy-900 rounded-lg border border-gray-100 dark:border-navy-700">
                      <div>
                        <p className="text-[10px] font-bold text-gray-900 dark:text-white">Enable 2FA</p>
                        <p className="text-[8px] text-gray-400 dark:text-muted">Add an extra layer of security</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={twoFAEnabled} onChange={(e) => { setTwoFAEnabled(e.target.checked); addToast(`2FA ${e.target.checked ? 'enabled' : 'disabled'}`, 'success'); }} />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-navy-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                      </label>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white mb-3">Login History</h3>
                    <div className="space-y-2">
                      <div className="p-3 bg-gray-50 dark:bg-navy-900 rounded-lg border border-gray-100 dark:border-navy-700">
                        <p className="text-[10px] font-bold text-gray-900 dark:text-white">Last Login</p>
                        <p className="text-[8px] text-gray-400 dark:text-muted">2 hours ago from IP 192.168.1.1</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : activeTab === 'prefs' ? (
                <div className="space-y-6 animate-in fade-in duration-300">
                  <div>
                    <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white mb-3">Theme</h3>
                    <div className="space-y-2">
                      <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-navy-900 rounded-lg border border-primary/30 dark:border-primary/20 cursor-pointer hover:border-primary/50 transition-all">
                        <input type="radio" name="theme" value="light" checked={theme === 'light'} onChange={() => handleThemeChange('light')} className="text-primary focus:ring-primary/20" />
                        <div>
                          <p className="text-[10px] font-bold text-gray-900 dark:text-white">Light</p>
                          <p className="text-[8px] text-gray-400 dark:text-muted">Clean and bright interface</p>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-navy-900 rounded-lg border border-primary/30 dark:border-primary/20 cursor-pointer hover:border-primary/50 transition-all">
                        <input type="radio" name="theme" value="dark" checked={theme === 'dark'} onChange={() => handleThemeChange('dark')} className="text-primary focus:ring-primary/20" />
                        <div>
                          <p className="text-[10px] font-bold text-gray-900 dark:text-white">Dark</p>
                          <p className="text-[8px] text-gray-400 dark:text-muted">Easy on the eyes</p>
                        </div>
                      </label>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-[14px] font-extrabold text-gray-900 dark:text-white mb-3">Notifications</h3>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-navy-900 rounded-lg border border-gray-100 dark:border-navy-700">
                      <div>
                        <p className="text-[10px] font-bold text-gray-900 dark:text-white">Enable Notifications</p>
                        <p className="text-[8px] text-gray-400 dark:text-muted">Receive notifications for important updates</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" checked={notificationsEnabled} onChange={(e) => { setNotificationsEnabled(e.target.checked); addToast(`Notifications ${e.target.checked ? 'enabled' : 'disabled'}`, 'success'); }} />
                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary/20 dark:peer-focus:ring-primary/20 rounded-full peer dark:bg-navy-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
                      </label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-30">
                  <div className="w-8 h-8 bg-gray-100 dark:bg-navy-700 rounded-full flex items-center justify-center">
                    <Lock size={14} className="text-gray-400" />
                  </div>
                  <p className="text-[9px] font-bold text-gray-500 dark:text-muted uppercase tracking-widest">Policy Restriction</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-5 py-3 bg-gray-50 dark:bg-navy-900/50 border-t border-gray-100 dark:border-navy-700 flex justify-end gap-2">
            <button 
              onClick={isEditing ? () => setIsEditing(false) : onClose} 
              className="px-4 py-2 text-[10px] font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {isEditing ? 'Cancel' : 'Dismiss'}
            </button>
            <button 
              onClick={isEditing ? handleSave : () => setIsEditing(true)}
              className="px-4 py-2 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 text-gray-900 dark:text-white text-[10px] font-extrabold rounded-lg shadow-sm hover:border-primary/50 transition-all active:scale-95 flex items-center gap-1.5"
            >
              {isEditing ? <Save size={12} /> : <Edit3 size={12} />}
              {isEditing ? 'Save Changes' : 'Edit Identity'}
            </button>
          </div>
        </motion.div>
        
        {/* Hidden file input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          accept="image/*" 
          onChange={handleAvatarFileChange} 
          className="hidden" 
        />
      </div>
    </AnimatePresence>
  );
};

export default ProfileModal;
