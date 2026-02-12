import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, VolumeX, Maximize, Minimize, Video as VideoIcon, Loader } from 'lucide-react';
import { Video } from '../../types';
import '../../styles/video-controls.css';

interface VideoPreviewModalProps {
  video: Video | null;
  isOpen: boolean;
  onClose: () => void;
}

const VideoPreviewModal: React.FC<VideoPreviewModalProps> = ({ video, isOpen, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSeeking, setIsSeeking] = useState(false);
  const [dragTarget, setDragTarget] = useState<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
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

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMuteToggle = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && !isSeeking) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleFullscreen = () => {
    if (!isFullscreen && videoRef.current) {
      videoRef.current.requestFullscreen?.();
    } else if (document.fullscreenElement) {
      document.exitFullscreen?.();
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const mockVideoUrl = 'https://vjs.zencdn.net/v/oceans.mp4';

  const progressPercent = (currentTime / (videoRef.current?.duration || duration || video?.durationSeconds || 0)) * 100;

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (progressRef.current && !isDragging) {
      const rect = progressRef.current.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percent = Math.max(0, Math.min(1, clickX / rect.width));
      const time = percent * (videoRef.current?.duration || duration || video?.durationSeconds || 0);
      if (videoRef.current) {
        videoRef.current.currentTime = time;
      }
      setCurrentTime(time);
    }
  };

  const handleThumbDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragTarget(e.currentTarget);
    setIsDragging(true);
    setIsSeeking(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging && progressRef.current) {
        const rect = progressRef.current.getBoundingClientRect();
        const moveX = e.clientX - rect.left;
        const percent = Math.max(0, Math.min(1, moveX / rect.width));
        const time = percent * (videoRef.current?.duration || duration || video?.durationSeconds || 0);
        if (videoRef.current) {
          videoRef.current.currentTime = time;
        }
        setCurrentTime(time);
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (dragTarget) {
        dragTarget.releasePointerCapture(e.pointerId);
      }
      setDragTarget(null);
      setIsDragging(false);
      setIsSeeking(false);
    };

    if (isDragging) {
      document.addEventListener('pointermove', handlePointerMove);
      document.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, duration, video?.durationSeconds, dragTarget]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && video && (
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
            className="bg-white dark:bg-navy-800 w-full max-w-sm sm:max-w-xl rounded-[1.5rem] overflow-hidden shadow-2xl border border-gray-200 dark:border-navy-700"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-3.5 sm:p-4 border-b border-gray-100 dark:border-navy-700 bg-gray-50/20 dark:bg-navy-900/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10 shrink-0">
                  <VideoIcon size={16} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14px] sm:text-[15px] font-black text-gray-900 dark:text-white tracking-tight line-clamp-1">{video.name}</h3>
                  <p className="text-[8px] sm:text-[9px] font-bold text-gray-400 dark:text-muted uppercase tracking-widest mt-0.5">Video Preview</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-white dark:hover:bg-navy-700 rounded-xl transition-all shadow-sm active:scale-95 hover:scale-[1.02]"
                aria-label="Close video preview"
              >
                <X size={16} />
              </button>
            </div>

            {/* Video Container */}
            <div className="relative">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                src={video.url || mockVideoUrl}
                playsInline={true}
                preload="auto"
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onWaiting={() => setIsBuffering(true)}
                onPlaying={() => setIsBuffering(false)}
                onClick={handlePlayPause}
              />
              
              {/* Play Overlay */}
              {!isPlaying && (
                <div 
                  className="absolute inset-0 flex items-center justify-center bg-black/30 cursor-pointer"
                  onClick={handlePlayPause}
                >
                  <div className="w-14 h-14 bg-white/90 rounded-full flex items-center justify-center hover:scale-110 transition-transform">
                    <div className="w-0 h-0 border-l-[18px] border-l-gray-800 border-y-[11px] border-y-transparent ml-1"></div>
                  </div>
                </div>
              )}
              
              {/* Buffering Overlay */}
              {isBuffering && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <Loader className="animate-spin w-8 h-8 text-white" />
                </div>
              )}
            </div>

            {/* Video Info */}
            <div className="p-3 sm:p-4 bg-gray-50 dark:bg-navy-900/50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 text-[12px] sm:text-sm">
                <div>
                  <span className="text-gray-500 dark:text-muted">Duration:</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {Math.floor(video.durationSeconds / 60)}:{String(video.durationSeconds % 60).padStart(2, '0')}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-muted">Status:</span>
                  <p className={`font-medium ${video.status === 'completed' ? 'text-green-600' : 'text-blue-600'}`}>
                    {video.status}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-muted">Created:</span>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(video.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-muted">Resolution:</span>
                  <p className="font-medium text-gray-900 dark:text-white">{video.metadata.resolution}</p>
                </div>
              </div>
            </div>

            {/* Video Controls */}
            <div className="p-3 sm:p-4 bg-white dark:bg-navy-800 border-t border-gray-100 dark:border-navy-700">
              <div className="flex items-center gap-3">
                {/* Play/Pause Button */}
                <button
                  onClick={handlePlayPause}
                  className="p-1.5 sm:p-2 text-gray-700 dark:text-gray-300 hover:text-primary rounded-lg hover:bg-gray-100 dark:hover:bg-navy-700 transition-colors hover:scale-[1.02]"
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                >
                  {isPlaying ? (
                    <div className="w-0 h-0 border-y-[8px] border-y-transparent border-l-[12px] border-l-current"></div>
                  ) : (
                    <div className="w-0 h-0 border-l-[12px] border-l-current border-y-[8px] border-y-transparent ml-1"></div>
                  )}
                </button>

                {/* Mute Button */}
                <button
                  onClick={handleMuteToggle}
                  className="p-1.5 sm:p-2 text-gray-700 dark:text-gray-300 hover:text-primary rounded-lg hover:bg-gray-100 dark:hover:bg-navy-700 transition-colors hover:scale-[1.02]"
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                >
                  {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>

                {/* Time Display */}
                <span className="text-[12px] sm:text-sm text-gray-600 dark:text-gray-400 min-w-[92px]">
                  {formatTime(currentTime)} / {formatTime(duration || video.durationSeconds)}
                </span>

                {/* Progress Bar */}
                <div
                  ref={progressRef}
                  className="flex-1 h-3 bg-gray-200 dark:bg-navy-700 rounded-lg cursor-pointer relative"
                  onClick={handleSeekClick}
                >
                  {/* Unfilled track */}
                  <div className="absolute inset-0 bg-gray-300 dark:bg-gray-600 rounded-lg"></div>
                  {/* Filled progress */}
                  <div
                    className="absolute left-0 top-0 h-full bg-gray-500 dark:bg-gray-400 rounded-l-lg transition-all duration-100"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                  {/* Thumb */}
                  <div
                    className="absolute top-1/2 w-3 h-3 bg-primary rounded-full transform -translate-y-1/2 -translate-x-1/2 cursor-pointer transition-all duration-100 hover:scale-110"
                    style={{ left: `${progressPercent}%` }}
                    onPointerDown={handleThumbDown}
                  ></div>
                </div>

                {/* Fullscreen Button */}
                <button
                  onClick={handleFullscreen}
                  className="p-1.5 sm:p-2 text-gray-700 dark:text-gray-300 hover:text-primary rounded-lg hover:bg-gray-100 dark:hover:bg-navy-700 transition-colors hover:scale-[1.02]"
                  aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                >
                  {isFullscreen ? <Minimize size={16} /> : <Maximize size={16} />}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default VideoPreviewModal;
