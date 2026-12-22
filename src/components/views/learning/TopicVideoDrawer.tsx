import React, { useState } from 'react';
import { Play, Pause, Volume2, Maximize, Lock, CheckCircle2, AlertCircle, Clock, GraduationCap, Sparkles, Video } from 'lucide-react';
import { TopicItem } from '../../../types/learningSpace';
import { TopicResourceEmptyState } from './TopicResourceEmptyState';

interface TopicVideoDrawerProps {
  topic: TopicItem;
  subjectName: string;
  isWatched?: boolean;
  onMarkWatched?: (progressPct?: number) => void;
}

export const TopicVideoDrawer: React.FC<TopicVideoDrawerProps> = ({
  topic,
  isWatched = false,
  onMarkWatched,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [activeChapterIndex, setActiveChapterIndex] = useState<number>(0);

  const rawVideo = topic.video as any;
  const hasVideoUrl = Boolean(rawVideo?.videoUrl && String(rawVideo.videoUrl).trim());
  const hasLessons =
    Array.isArray(rawVideo?.lessons) && rawVideo.lessons.some((l: any) => Boolean(l?.videoUrl));
  const hasChapters = Array.isArray(rawVideo?.chapters) && rawVideo.chapters.length > 0;
  const hasVideoContent = Boolean(rawVideo && (hasVideoUrl || hasLessons || hasChapters));

  // Explicit subscription block from backend/payload
  if (rawVideo?.hasAccess === false) {
    return (
      <div className="w-full p-6 sm:p-8 rounded-2xl bg-amber-50/70 border border-amber-200/80 shadow-inner flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left animate-in fade-in duration-200">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 text-amber-700 flex items-center justify-center shrink-0 shadow-2xs">
          <Lock className="w-7 h-7" />
        </div>
        <div className="flex-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-200/70 text-amber-900 text-[11px] font-bold mb-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Video Lecture Access Restricted</span>
          </div>
          <h4 className="text-base font-bold text-slate-800">
            No access to watch video for this topic
          </h4>
          <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
            This high-yield masterclass lecture for <span className="font-semibold text-slate-800">{topic.title}</span> is restricted to enrolled Advanced Course students or has not yet been unlocked by your course administrator.
          </p>
        </div>
        <div className="shrink-0">
          <button
            type="button"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition-all cursor-pointer active:scale-95"
            onClick={() => alert('Access request submitted to Notutorr IAS Administrator.')}
          >
            Request Access
          </button>
        </div>
      </div>
    );
  }

  if (!hasVideoContent) {
    return (
      <TopicResourceEmptyState
        icon={Video}
        title="No Result"
        description="Video lecture has not been uploaded for this chapter yet."
      />
    );
  }

  const video = {
    title: rawVideo?.title || topic.title,
    faculty: rawVideo?.faculty || 'Notutorr IAS Faculty',
    facultyDesignation: rawVideo?.facultyDesignation || 'UPSC CSE Mentor',
    duration: rawVideo?.duration || `${topic.estimatedMinutes || 45} mins`,
    hasAccess: true,
    videoUrl: rawVideo?.videoUrl || rawVideo?.lessons?.find((l: any) => l?.videoUrl)?.videoUrl,
    chapters: Array.isArray(rawVideo?.chapters) ? rawVideo.chapters : [],
  };

  const isEmbedUrl = (url?: string) =>
    Boolean(url && (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('vimeo.com') || url.includes('/embed/')));

  const toEmbedUrl = (url: string) => {
    if (url.includes('/embed/')) return url;
    const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]+)/);
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
    return url;
  };

  return (
    <div className="w-full rounded-2xl bg-slate-950 text-white overflow-hidden shadow-2xl border border-slate-800 animate-in fade-in duration-200">
      {/* Video Header Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-slate-100 truncate">{video.title}</h4>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3 h-3 text-amber-400" />
                {video.faculty} ({video.facultyDesignation})
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                {video.duration}
              </span>
            </div>
          </div>
        </div>

        {/* Speed Controls */}
        <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700 text-xs">
          <span className="text-[10px] text-slate-400 font-semibold uppercase pr-1">Speed:</span>
          {[1, 1.25, 1.5, 2].map((spd) => (
            <button
              key={spd}
              type="button"
              onClick={() => setPlaybackSpeed(spd)}
              className={`px-2 py-0.5 rounded text-[11px] font-bold transition-colors cursor-pointer ${
                playbackSpeed === spd
                  ? 'bg-amber-500 text-slate-950 shadow-2xs'
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              {spd}x
            </button>
          ))}
        </div>
      </div>

      {/* Main Video Screen Container */}
      {video.videoUrl ? (
        <div className="relative aspect-video w-full bg-black">
          {isEmbedUrl(video.videoUrl) ? (
            <iframe
              src={toEmbedUrl(video.videoUrl)}
              title={video.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video
              src={video.videoUrl}
              controls
              className="w-full h-full"
              onEnded={() => onMarkWatched?.(100)}
            />
          )}
        </div>
      ) : (
        <div className="relative aspect-video sm:aspect-21/9 w-full bg-radial from-slate-900 to-slate-950 flex flex-col items-center justify-center p-6 text-center select-none overflow-hidden group">
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]" />

        {/* Ambient Lecture Presentation Mock */}
        <div className="z-10 flex flex-col items-center max-w-lg space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-semibold backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Notutorr IAS · UPSC CSE 2027 Masterclass Stream</span>
          </div>

          <h3 className="text-base sm:text-xl font-bold text-white tracking-tight">
            {topic.title}
          </h3>

          <p className="text-xs text-slate-300 max-w-md">
            {isPlaying
              ? `Playing Chapter: ${video.chapters[activeChapterIndex]?.title || 'Main Lecture'} (${playbackSpeed}x Speed)`
              : 'Interactive Video Ready. Click Play to start faculty lecture.'}
          </p>

          {/* Central Play/Pause Trigger */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg hover:shadow-amber-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer mt-2"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-slate-950" /> : <Play className="w-6 h-6 fill-slate-950 ml-1" />}
          </button>
        </div>

        {/* Video Scrubber & Bottom Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-2">
          {/* Progress Bar */}
          <div className="w-full bg-slate-700/80 h-1.5 rounded-full overflow-hidden cursor-pointer">
            <div className={`h-full bg-amber-400 transition-all ${isPlaying ? 'w-2/5 animate-pulse' : 'w-1/12'}`} />
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPlaying(!isPlaying)}
                className="hover:text-amber-400 transition-colors cursor-pointer"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <Volume2 className="w-4 h-4 hover:text-amber-400 cursor-pointer" />
              <span className="text-[11px] font-mono text-slate-400">12:34 / {video.duration}</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> 1080p Full HD
              </span>
              <Maximize className="w-4 h-4 hover:text-amber-400 cursor-pointer" />
            </div>
          </div>
        </div>
      </div>
      )}

      {/* Watch Progress & Mark Watched Bar */}
      <div className="px-4 sm:px-6 py-3 bg-slate-900/95 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-slate-300">
          {isWatched ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Lesson watched & progress saved
            </span>
          ) : (
            <span className="text-slate-400">
              Complete watching this lecture to update your chapter progress.
            </span>
          )}
        </div>
        {onMarkWatched && (
          <button
            type="button"
            onClick={() => onMarkWatched(100)}
            disabled={isWatched}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isWatched
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 cursor-default'
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-sm'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isWatched ? 'Watched' : 'Mark Lesson Watched'}</span>
          </button>
        )}
      </div>

      {/* Lecture Chapters Index */}
      {video.chapters && video.chapters.length > 0 && (
        <div className="p-3 sm:p-4 bg-slate-900 border-t border-slate-800">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Lecture Timestamps & Key Chapters:
          </div>
          <div className="flex flex-wrap gap-2">
            {video.chapters.map((ch: { time: string; title: string }, idx: number) => (
              <button
                key={ch.time}
                type="button"
                onClick={() => {
                  setActiveChapterIndex(idx);
                  setIsPlaying(true);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                  activeChapterIndex === idx
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-800/80 border-slate-700/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <span className="font-mono text-[10px] text-amber-400 font-bold">{ch.time}</span>
                <span className="truncate max-w-[200px]">{ch.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
