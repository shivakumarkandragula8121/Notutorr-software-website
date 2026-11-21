import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  Maximize2,
  CheckCircle2,
  Circle,
  BookOpen,
  MessageCircle,
  FileQuestion,
  NotebookPen,
  Layers,
  Clock,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Shield,
  Compass,
  ArrowRight,
  ArrowLeft,
  Check,
} from 'lucide-react';
import {
  CoursePaper,
  CourseSubject,
  CourseTopic,
  CourseLesson,
  ActiveLessonLearningTab,
  CourseQuestion,
} from '../../types/courses';
import { CourseStorageService } from '../../services/courseStorage';
import { CourseBanner } from './CourseBanner';
import { StudyMaterialView } from './StudyMaterialView';
import { RevisionNotesView } from './RevisionNotesView';
import { PyqMcqView } from './PyqMcqView';
import { AnswerWritingWorkspace } from './AnswerWritingWorkspace';
import { AdminCourseManager } from './AdminCourseManager';

interface LessonClassroomProps {
  initialPaperId?: string;
  initialSubjectId?: string;
  initialLessonId?: string;
  userTier?: 'basic' | 'pro' | 'elite';
  onBackToCourseHome?: () => void;
  onOpenAdminManager?: () => void;
  onRequireUpgrade: (featureName: string) => void;
}

export const LessonClassroom: React.FC<LessonClassroomProps> = ({
  initialPaperId = 'paper-gs2',
  initialSubjectId = 'subj-gs2-polity',
  initialLessonId = 'lesson-pol-101',
  userTier = 'basic',
  onBackToCourseHome,
  onOpenAdminManager,
  onRequireUpgrade,
}) => {
  // Cascading Selection State across 4 Tiers:
  // Paper -> Subject -> Topic -> Lesson
  const [papers, setPapers] = useState<CoursePaper[]>(() => CourseStorageService.getPapers());
  const [selectedPaperId, setSelectedPaperId] = useState<string>(initialPaperId);

  const [availableSubjects, setAvailableSubjects] = useState<CourseSubject[]>(() =>
    CourseStorageService.getSubjectsByPaper(initialPaperId)
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(initialSubjectId);

  const [availableTopics, setAvailableTopics] = useState<CourseTopic[]>(() =>
    CourseStorageService.getTopicsBySubject(initialSubjectId)
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>(() => {
    const tops = CourseStorageService.getTopicsBySubject(initialSubjectId);
    return tops[0]?.id || 'topic-pol-1';
  });

  const [availableLessons, setAvailableLessons] = useState<CourseLesson[]>(() =>
    CourseStorageService.getLessonsBySubject(initialSubjectId)
  );
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLessonId);

  // Active Learning Tab below Video (Section D)
  // 'study-material' | 'answer-help' | 'pyq-mcq' | 'lesson-notes'
  const [activeTab, setActiveTab] = useState<ActiveLessonLearningTab>('study-material');

  // Video Player Interactive State (Section C)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(1800); // default 30m
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.9);
  const [resumeNotice, setResumeNotice] = useState<string | null>(null);

  // Local Admin Modal
  const [localAdminOpen, setLocalAdminOpen] = useState(false);

  // Student progress
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    return CourseStorageService.getStudentProgress().completedLessonIds;
  });

  // Selected question for Answer Writing if transferred from PYQ
  const [targetMainsQuestion, setTargetMainsQuestion] = useState<CourseQuestion | null>(null);

  // Sync cascading dropdowns when selectedPaperId changes
  useEffect(() => {
    const subs = CourseStorageService.getSubjectsByPaper(selectedPaperId);
    setAvailableSubjects(subs);
    if (subs.length > 0) {
      const firstSubId = subs[0].id;
      setSelectedSubjectId(firstSubId);
      const tops = CourseStorageService.getTopicsBySubject(firstSubId);
      setAvailableTopics(tops);
      if (tops.length > 0) {
        setSelectedTopicId(tops[0].id);
      }
      const less = CourseStorageService.getLessonsBySubject(firstSubId);
      setAvailableLessons(less);
      if (less.length > 0) {
        setSelectedLessonId(less[0].id);
      }
    } else {
      setAvailableTopics([]);
      setAvailableLessons([]);
    }
  }, [selectedPaperId]);

  // Sync when selectedSubjectId changes
  useEffect(() => {
    const tops = CourseStorageService.getTopicsBySubject(selectedSubjectId);
    setAvailableTopics(tops);
    if (tops.length > 0 && !tops.some((t) => t.id === selectedTopicId)) {
      setSelectedTopicId(tops[0].id);
    }
    const less = CourseStorageService.getLessonsBySubject(selectedSubjectId);
    setAvailableLessons(less);
    if (less.length > 0 && !less.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(less[0].id);
    }
  }, [selectedSubjectId]);

  // Sync topic when selectedLessonId changes
  useEffect(() => {
    const curLesson = availableLessons.find((l) => l.id === selectedLessonId);
    if (curLesson && curLesson.topicId !== selectedTopicId) {
      setSelectedTopicId(curLesson.topicId);
    }
    // Resume position check
    const savedPos = CourseStorageService.getStudentProgress().lessonVideoPosition[selectedLessonId];
    if (savedPos && savedPos > 5) {
      setCurrentTime(savedPos);
      if (videoRef.current) {
        videoRef.current.currentTime = savedPos;
      }
      const m = Math.floor(savedPos / 60);
      const s = Math.floor(savedPos % 60);
      setResumeNotice(`Resumed playback from ${m}:${s.toString().padStart(2, '0')}`);
      const t = setTimeout(() => setResumeNotice(null), 3500);
      return () => clearTimeout(t);
    } else {
      setResumeNotice(null);
    }
  }, [selectedLessonId]);

  // Active entities
  const activePaper = papers.find((p) => p.id === selectedPaperId) || papers[0];
  const activeSubject =
    availableSubjects.find((s) => s.id === selectedSubjectId) ||
    availableSubjects[0] ||
    CourseStorageService.getSubjects()[0];
  const activeLesson =
    availableLessons.find((l) => l.id === selectedLessonId) ||
    availableLessons[0] ||
    CourseStorageService.getLessons()[0];
  const activeTopic = availableTopics.find((t) => t.id === selectedTopicId) ||
    availableTopics.find((t) => t.id === activeLesson?.topicId) ||
    availableTopics[0];

  // Lessons strictly within current topic for contextual counting
  const topicLessons = availableLessons.filter((l) => l.topicId === activeTopic?.id);
  const activeLessonIndex = topicLessons.findIndex((l) => l.id === activeLesson?.id);

  // Active resources
  const studyMaterial = activeLesson ? CourseStorageService.getStudyMaterial(activeLesson.id) : null;
  const revisionNotes = activeLesson ? CourseStorageService.getRevisionNotes(activeLesson.id) : null;
  const questions = activeLesson ? CourseStorageService.getQuestionsByLesson(activeLesson.id) : [];

  // Video Controls
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(true));
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (activeLesson) {
        CourseStorageService.setVideoPosition(
          activeLesson.id,
          Math.floor(videoRef.current.currentTime)
        );
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || 1800);
      const savedPos = CourseStorageService.getStudentProgress().lessonVideoPosition[selectedLessonId];
      if (savedPos && savedPos > 0 && savedPos < (videoRef.current.duration || 1800)) {
        videoRef.current.currentTime = savedPos;
        setCurrentTime(savedPos);
      }
    }
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const seekTime = parseFloat(e.target.value);
    setCurrentTime(seekTime);
    if (videoRef.current) {
      videoRef.current.currentTime = seekTime;
    }
  };

  const handleSpeedChange = (spd: number) => {
    setPlaybackSpeed(spd);
    if (videoRef.current) {
      videoRef.current.playbackRate = spd;
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      if (val === 0) setIsMuted(true);
      else if (isMuted) setIsMuted(false);
    }
  };

  const toggleFullScreen = () => {
    if (videoRef.current) {
      if (videoRef.current.requestFullscreen) {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const handleToggleLessonComplete = (lessonId: string) => {
    const nowCompleted = CourseStorageService.toggleLessonCompleted(lessonId);
    setCompletedLessonIds((prev) =>
      nowCompleted ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Next / Previous Navigation across lessons
  const currentGlobalIndex = availableLessons.findIndex((l) => l.id === selectedLessonId);
  const hasPreviousLesson = currentGlobalIndex > 0;
  const hasNextLesson = currentGlobalIndex < availableLessons.length - 1;

  const handleGoPrevious = () => {
    if (hasPreviousLesson) {
      setSelectedLessonId(availableLessons[currentGlobalIndex - 1].id);
    }
  };

  const handleGoNext = () => {
    if (hasNextLesson) {
      setSelectedLessonId(availableLessons[currentGlobalIndex + 1].id);
    }
  };

  const handleOpenManager = () => {
    if (onOpenAdminManager) onOpenAdminManager();
    else setLocalAdminOpen(true);
  };

  return (
    <div className="space-y-6 select-text animate-in fade-in duration-200">
      {/* ============================================================== */}
      {/* SECTION A: TOP COURSE COVER BANNER (150-190px, Academic Theme) */}
      {/* ============================================================== */}
      <CourseBanner
        title="LEARNING SPACE (UPSC CSE)"
        subtitle={`GS Foundation Course 2027 • ${activePaper?.code || 'GS-2'} • ${activeSubject?.title || 'Indian Polity'}`}
        badge="UPSC CSE 2027"
        tagline="Comprehensive Prelims-cum-Mains Digital Classroom"
        imageUrl={activeSubject?.coverImage || activePaper?.coverImage}
      />

      {/* ============================================================== */}
      {/* SECTION B: COURSE NAVIGATION HEADER                           */}
      {/* 4 Compact Dependent Dropdown Selectors:                        */}
      {/* Paper -> Subject -> Topic -> Lesson                            */}
      {/* ============================================================== */}
      <div className="bg-white rounded-[22px] border border-[#E8EBF0] p-4 sm:p-5 shadow-[0_4px_20px_rgba(37,122,243,0.04)] space-y-4">
        {/* Navigation Bar Header with Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EBF0] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#E7EFFC] text-[#257AF3] flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-[#191919] tracking-tight">
                LEARNING SPACE (UPSC CSE)
              </h2>
              <p className="text-[11px] text-[#858A91] font-medium">
                Dependent Curriculum Navigator • 4-Tier Syllabus Routing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {onBackToCourseHome && (
              <button
                onClick={onBackToCourseHome}
                className="px-3.5 py-1.5 rounded-[14px] border border-[#E8EBF0] bg-white text-xs font-bold text-[#858A91] hover:text-[#191919] hover:bg-[#FAFCFF] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
                title="Explore all 7 examination papers"
              >
                <Compass className="w-3.5 h-3.5 text-[#257AF3]" />
                <span>All Courses</span>
              </button>
            )}

            <button
              onClick={handleOpenManager}
              className="px-3.5 py-1.5 rounded-[14px] bg-[#FFF3E3] border border-amber-200/50 text-xs font-bold text-[#E18D30] hover:bg-amber-100/70 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
              title="Admin Course Manager"
            >
              <Shield className="w-3.5 h-3.5 text-[#E18D30]" />
              <span>Course Manager</span>
            </button>
          </div>
        </div>

        {/* 4 Dependent Dropdown Selectors in a Single Horizontal Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Paper Selector */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider block">
              1. Paper Selector
            </label>
            <div className="relative">
              <select
                value={selectedPaperId}
                onChange={(e) => setSelectedPaperId(e.target.value)}
                className="w-full text-xs font-semibold bg-[#FAFCFF] border border-[#E8EBF0] rounded-[14px] px-3 py-2.5 text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] appearance-none pr-8 truncate transition-colors"
              >
                {papers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#858A91] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 2. Subject Selector (Dependent on Paper) */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider block">
              2. Subject Selector
            </label>
            <div className="relative">
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full text-xs font-semibold bg-[#FAFCFF] border border-[#E8EBF0] rounded-[14px] px-3 py-2.5 text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] appearance-none pr-8 truncate transition-colors"
              >
                {availableSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#858A91] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 3. Topic Selector (Dependent on Subject) */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider block">
              3. Topic Selector
            </label>
            <div className="relative">
              <select
                value={selectedTopicId}
                onChange={(e) => {
                  const newTopicId = e.target.value;
                  setSelectedTopicId(newTopicId);
                  const topicLess = availableLessons.filter((l) => l.topicId === newTopicId);
                  if (topicLess.length > 0) {
                    setSelectedLessonId(topicLess[0].id);
                  }
                }}
                className="w-full text-xs font-semibold bg-[#FAFCFF] border border-[#E8EBF0] rounded-[14px] px-3 py-2.5 text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] appearance-none pr-8 truncate transition-colors"
              >
                {availableTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#858A91] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* 4. Lesson Selector (Dependent on Topic) */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-[#858A91] uppercase tracking-wider block">
              4. Lesson Selector
            </label>
            <div className="relative">
              <select
                value={selectedLessonId}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="w-full text-xs font-semibold bg-[#FAFCFF] border border-[#E8EBF0] rounded-[14px] px-3 py-2.5 text-[#191919] focus:outline-none focus:ring-2 focus:ring-[#257AF3]/20 focus:border-[#257AF3] appearance-none pr-8 truncate transition-colors"
              >
                {availableLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#858A91] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Active Topic Heading (Directly below 4 selectors) */}
        <div className="bg-[#FAFCFF] rounded-[18px] border border-[#E8EBF0] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#E7EFFC] text-[#257AF3] font-bold text-[10px] uppercase">
              Active Topic
            </span>
            <span className="font-bold text-[#191919]">
              {activeTopic?.title || 'Constitutional Framework'}
            </span>
            {activeTopic?.description && (
              <span className="hidden md:inline text-[#858A91] text-[11px] truncate max-w-md font-medium">
                — {activeTopic.description}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#858A91] font-medium shrink-0">
            <span>
              Lesson {Math.max(1, activeLessonIndex + 1)} of {Math.max(1, topicLessons.length)}
            </span>
            <span>•</span>
            <span className="text-[#2563EB] font-bold">
              {activeSubject?.code || 'GS-2'}
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* SECTION C: MAIN VIDEO LEARNING WORKSPACE (Two Columns)         */}
      {/* Left 70-75% Video Player / Right 25-30% Scrollable Playlist    */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: 75% (8 of 12 cols on desktop) */}
        <div className="lg:col-span-8 space-y-5">
          {/* 16:9 YouTube-Style Video Player Container */}
          <div className="relative w-full rounded-2xl overflow-hidden bg-black aspect-video shadow-md border border-slate-800 group">
            <video
              ref={videoRef}
              src={activeLesson?.videoUrl}
              poster={activeLesson?.thumbnailUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              onEnded={() => {
                setIsPlaying(false);
                if (activeLesson) handleToggleLessonComplete(activeLesson.id);
              }}
              className="w-full h-full object-contain cursor-pointer"
              onClick={togglePlay}
            />

            {/* Resume Toast / Notice */}
            {resumeNotice && (
              <div className="absolute top-4 left-4 z-20 bg-blue-600/90 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg backdrop-blur-xs flex items-center gap-1.5 animate-in fade-in duration-200">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{resumeNotice}</span>
              </div>
            )}

            {/* Big Center Play Button Overlay when Paused */}
            {!isPlaying && (
              <button
                onClick={togglePlay}
                className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-black/60 hover:bg-[#2563EB]/90 text-white flex items-center justify-center transition-all transform hover:scale-110 shadow-xl border border-white/20"
                aria-label="Play Video"
              >
                <Play className="w-7 h-7 fill-white translate-x-0.5" />
              </button>
            )}

            {/* Custom Interactive Player Controls Overlay */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-3 sm:p-4 space-y-2.5 transition-opacity duration-200">
              {/* Scrub Progress Bar */}
              <div className="relative group/scrub">
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleScrub}
                  className="w-full h-1.5 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#2563EB] hover:h-2 transition-all"
                />
              </div>

              {/* Bottom Control Bar */}
              <div className="flex items-center justify-between text-white text-xs">
                {/* Left: Play/Pause, Rewind, Fast Forward, Time Display */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    onClick={togglePlay}
                    className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                    title={isPlaying ? 'Pause' : 'Play'}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4 fill-white" />
                    )}
                  </button>

                  <button
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
                      }
                    }}
                    className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                    title="Rewind 10 seconds"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => {
                      if (videoRef.current) {
                        videoRef.current.currentTime = Math.min(
                          duration,
                          videoRef.current.currentTime + 10
                        );
                      }
                    }}
                    className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                    title="Forward 10 seconds"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>

                  <span className="font-mono text-[11px] text-white/90 pl-1">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>

                {/* Right: Volume, Speed Selector, Fullscreen */}
                <div className="flex items-center gap-2 sm:gap-3">
                  {/* Volume Slider with Mute Toggle */}
                  <div className="hidden sm:flex items-center gap-1.5">
                    <button
                      onClick={toggleMute}
                      className="p-1 rounded-full hover:bg-white/20 transition-colors"
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={isMuted ? 0 : volume}
                      onChange={handleVolumeChange}
                      className="w-14 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
                    />
                  </div>

                  {/* Playback Speed Selector */}
                  <div className="flex items-center gap-0.5 bg-white/10 px-1.5 py-0.5 rounded-md text-[10px]">
                    {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                      <button
                        key={spd}
                        onClick={() => handleSpeedChange(spd)}
                        className={`px-1.5 py-0.5 rounded ${
                          playbackSpeed === spd
                            ? 'bg-[#2563EB] text-white font-bold'
                            : 'text-white/70 hover:text-white'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>

                  {/* Fullscreen Toggle */}
                  <button
                    onClick={toggleFullScreen}
                    className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
                    title="Fullscreen"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================== */}
          {/* SECTION D: FOUR LEARNING RESOURCE BUTTONS                      */}
          {/* Directly below Video Player:                                   */}
          {/* 1. Study Material  2. Answer Help  3. PYQ / MCQ  4. Lesson Notes */}
          {/* ============================================================== */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {/* Button 1: Study Material */}
            <button
              onClick={() => setActiveTab('study-material')}
              className={`p-4 rounded-[20px] border text-left transition-all duration-200 flex flex-col justify-between gap-2.5 cursor-pointer active:scale-95 ${
                activeTab === 'study-material'
                  ? 'bg-[#E7EFFC] border-[#257AF3] shadow-[0_4px_16px_rgba(37,122,243,0.12)]'
                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                  activeTab === 'study-material' ? 'bg-[#257AF3] text-white' : 'bg-[#E7EFFC] text-[#257AF3]'
                }`}>
                  <BookOpen className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-[#858A91]">01</span>
              </div>
              <div>
                <div className={`text-xs font-bold ${activeTab === 'study-material' ? 'text-[#257AF3]' : 'text-[#191919]'}`}>
                  Study Material
                </div>
                <div className="text-[11px] text-[#858A91] font-medium">Handouts &amp; Tables</div>
              </div>
            </button>

            {/* Button 2: Answer Help */}
            <button
              onClick={() => setActiveTab('answer-help')}
              className={`p-4 rounded-[20px] border text-left transition-all duration-200 flex flex-col justify-between gap-2.5 cursor-pointer active:scale-95 ${
                activeTab === 'answer-help' || activeTab === 'answer-writing'
                  ? 'bg-[#FFF3E3] border-[#E18D30] shadow-[0_4px_16px_rgba(225,141,48,0.12)]'
                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                  activeTab === 'answer-help' || activeTab === 'answer-writing' ? 'bg-[#E18D30] text-white' : 'bg-[#FFF3E3] text-[#E18D30]'
                }`}>
                  <MessageCircle className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-[#858A91]">02</span>
              </div>
              <div>
                <div className={`text-xs font-bold ${activeTab === 'answer-help' || activeTab === 'answer-writing' ? 'text-[#E18D30]' : 'text-[#191919]'}`}>
                  Answer Help
                </div>
                <div className="text-[11px] text-[#858A91] font-medium">Mains Evaluation Lab</div>
              </div>
            </button>

            {/* Button 3: PYQ / MCQ */}
            <button
              onClick={() => setActiveTab('pyq-mcq')}
              className={`p-4 rounded-[20px] border text-left transition-all duration-200 flex flex-col justify-between gap-2.5 cursor-pointer active:scale-95 ${
                activeTab === 'pyq-mcq'
                  ? 'bg-[#EFF6E9] border-[#79B44B] shadow-[0_4px_16px_rgba(121,180,75,0.12)]'
                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                  activeTab === 'pyq-mcq' ? 'bg-[#79B44B] text-white' : 'bg-[#EFF6E9] text-[#79B44B]'
                }`}>
                  <FileQuestion className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-[#858A91]">03</span>
              </div>
              <div>
                <div className={`text-xs font-bold ${activeTab === 'pyq-mcq' ? 'text-[#79B44B]' : 'text-[#191919]'}`}>
                  PYQ / MCQ
                </div>
                <div className="text-[11px] text-[#858A91] font-medium">Past 10 Years &amp; Drills</div>
              </div>
            </button>

            {/* Button 4: Lesson Notes */}
            <button
              onClick={() => setActiveTab('lesson-notes')}
              className={`p-4 rounded-[20px] border text-left transition-all duration-200 flex flex-col justify-between gap-2.5 cursor-pointer active:scale-95 ${
                activeTab === 'lesson-notes' || activeTab === 'revision-notes'
                  ? 'bg-[#F0EBFC] border-[#7046DC] shadow-[0_4px_16px_rgba(112,70,220,0.12)]'
                  : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF] shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                  activeTab === 'lesson-notes' || activeTab === 'revision-notes' ? 'bg-[#7046DC] text-white' : 'bg-[#F0EBFC] text-[#7046DC]'
                }`}>
                  <NotebookPen className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-bold text-[#858A91]">04</span>
              </div>
              <div>
                <div className={`text-xs font-bold ${activeTab === 'lesson-notes' || activeTab === 'revision-notes' ? 'text-[#7046DC]' : 'text-[#191919]'}`}>
                  Lesson Notes
                </div>
                <div className="text-[11px] text-[#858A91] font-medium">Instructor + Personal</div>
              </div>
            </button>
          </div>

          {/* ============================================================== */}
          {/* SECTION E: LESSON DETAILS PANEL                                */}
          {/* Title, Faculty, Duration, Objectives, Key Concepts, Prev/Next  */}
          {/* ============================================================== */}
          <div className="bg-white rounded-[22px] border border-[#E8EBF0] p-5 sm:p-6 space-y-4 shadow-[0_4px_20px_rgba(37,122,243,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E8EBF0] pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-[#257AF3] uppercase tracking-wide">
                    {activeTopic?.title || 'Lecture Series'}
                  </span>
                  <span className="text-xs text-[#858A91]">•</span>
                  <span className="text-xs text-[#858A91] font-mono">
                    Lesson {activeLesson?.lessonNumber || 1}
                  </span>
                </div>
                <h2 className="text-lg md:text-xl font-extrabold text-[#191919] leading-snug">
                  {activeLesson?.title}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#858A91] pt-0.5">
                  <span className="font-semibold text-[#191919]">Faculty: {activeLesson?.faculty}</span>
                  <span>•</span>
                  <span>{activeLesson?.facultyRole}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3 text-[#257AF3]" />
                    {activeLesson?.durationFormatted}
                  </span>
                </div>
              </div>

              {/* Mark Completed Toggle Button */}
              {activeLesson && (
                <button
                  onClick={() => handleToggleLessonComplete(activeLesson.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-[16px] text-xs font-bold transition-all shrink-0 self-start sm:self-center cursor-pointer active:scale-95 ${
                    completedLessonIds.includes(activeLesson.id)
                      ? 'bg-[#EFF6E9] text-[#79B44B] border border-emerald-200/60 shadow-xs'
                      : 'bg-[#FAFCFF] text-[#858A91] hover:text-[#191919] border border-[#E8EBF0] hover:bg-[#E7EFFC]'
                  }`}
                >
                  {completedLessonIds.includes(activeLesson.id) ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#79B44B] fill-emerald-50" />
                      <span>Completed</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-slate-400" />
                      <span>Mark as Complete</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Key Concepts / Learning Objectives */}
            {activeLesson?.keyHighlights && activeLesson.keyHighlights.length > 0 && (
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-[#858A91] uppercase tracking-wider block">
                  Classroom Learning Objectives &amp; Core Takeaways
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeLesson.keyHighlights.map((hl, i) => (
                    <div
                      key={i}
                      className="text-xs text-[#191919] font-medium flex items-start gap-2 bg-[#FAFCFF] p-3 rounded-[16px] border border-[#E8EBF0]"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#257AF3] shrink-0 mt-0.5" />
                      <span className="leading-snug">{hl}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Sequential Lesson Navigation: Previous & Next Lesson */}
            <div className="flex items-center justify-between pt-2 border-t border-[#E8EBF0] text-xs">
              <button
                onClick={handleGoPrevious}
                disabled={!hasPreviousLesson}
                className="flex items-center gap-1.5 px-4 py-2 rounded-[16px] border border-[#E8EBF0] text-[#858A91] hover:text-[#191919] hover:bg-[#FAFCFF] transition-all disabled:opacity-40 disabled:cursor-not-allowed font-bold shadow-xs cursor-pointer active:scale-95"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Lesson</span>
              </button>

              <button
                onClick={handleGoNext}
                disabled={!hasNextLesson}
                className="flex items-center gap-1.5 px-4 py-2 rounded-[16px] bg-[#257AF3] text-white hover:bg-[#1C6DE6] transition-all disabled:opacity-40 disabled:cursor-not-allowed font-bold shadow-xs cursor-pointer active:scale-95"
              >
                <span>Next Lesson</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* EXPANDED ACTIVE LEARNING MODULE VIEW                           */}
          {/* Renders in-place below Section D buttons without losing video  */}
          {/* ============================================================== */}
          <div className="pt-2">
            {activeTab === 'study-material' && studyMaterial && (
              <StudyMaterialView
                material={studyMaterial}
                userTier={userTier}
                onRequireUpgrade={onRequireUpgrade}
              />
            )}

            {(activeTab === 'lesson-notes' || activeTab === 'revision-notes') && revisionNotes && (
              <RevisionNotesView
                notes={revisionNotes}
                lessonTitle={activeLesson?.title || 'Lesson Notes'}
                lessonId={activeLesson?.id}
              />
            )}

            {activeTab === 'pyq-mcq' && (
              <PyqMcqView
                questions={questions}
                lessonTitle={activeLesson?.title || 'Lecture Questions'}
                onOpenAnswerWriting={(mainsQ) => {
                  setTargetMainsQuestion(mainsQ);
                  setActiveTab('answer-help');
                }}
              />
            )}

            {(activeTab === 'answer-help' || activeTab === 'answer-writing') && (
              <AnswerWritingWorkspace
                question={
                  targetMainsQuestion ||
                  questions.find((q) => q.type === 'mains_pyq') ||
                  questions[0]
                }
                lessonTitle={activeLesson?.title || 'Mains Answer Writing'}
              />
            )}
          </div>
        </div>

        {/* ============================================================== */}
        {/* RIGHT COLUMN: 25-30% (4 of 12 cols on desktop) PLAYLIST       */}
        {/* Vertically scrollable playlist grouped by Topic               */}
        {/* ============================================================== */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-[22px] border border-[#E8EBF0] p-4 sm:p-5 shadow-[0_4px_20px_rgba(37,122,243,0.04)] sticky top-4">
            <div className="flex items-center justify-between border-b border-[#E8EBF0] pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-[#191919]">
                  Subject Playlist
                </h3>
                <p className="text-[11px] text-[#858A91] font-medium">
                  {availableLessons.length} Master Lectures ({completedLessonIds.length} completed)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#E7EFFC] text-[#257AF3] text-[10px] font-bold">
                {Math.round(
                  (completedLessonIds.length / Math.max(1, availableLessons.length)) * 100
                )}
                %
              </span>
            </div>

            {/* Scrollable Playlist grouped by Topic */}
            <div className="overflow-y-auto max-h-[640px] space-y-4 pr-1 mt-3">
              {availableTopics.map((topic) => {
                const topicLessons = availableLessons.filter((l) => l.topicId === topic.id);
                if (topicLessons.length === 0) return null;

                const isCurrentTopic = topic.id === selectedTopicId;

                return (
                  <div key={topic.id} className="space-y-1.5">
                    <div
                      onClick={() => setSelectedTopicId(topic.id)}
                      className={`text-[11px] font-bold uppercase tracking-wider px-3 py-2 rounded-[12px] flex items-center justify-between cursor-pointer transition-colors ${
                        isCurrentTopic
                          ? 'bg-[#E7EFFC] text-[#257AF3]'
                          : 'bg-[#FAFCFF] text-[#858A91] hover:bg-[#F0F1F4]'
                      }`}
                    >
                      <span className="truncate">{topic.title}</span>
                      <span className="text-[10px] font-bold">
                        {topicLessons.length}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {topicLessons.map((lesson) => {
                        const isCurrent = lesson.id === selectedLessonId;
                        const isDone = completedLessonIds.includes(lesson.id);

                        return (
                          <div
                            key={lesson.id}
                            onClick={() => setSelectedLessonId(lesson.id)}
                            className={`p-3 rounded-[16px] border text-xs cursor-pointer transition-all duration-200 flex items-start gap-2.5 ${
                              isCurrent
                                ? 'bg-[#E7EFFC] border-[#257AF3] shadow-xs'
                                : 'bg-white border-[#E8EBF0] hover:bg-[#FAFCFF]'
                            }`}
                          >
                            {/* Checkmark or Play icon */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleLessonComplete(lesson.id);
                              }}
                              className="mt-0.5 text-[#858A91] hover:text-[#79B44B] transition-colors shrink-0 cursor-pointer"
                              title={isDone ? 'Completed' : 'Mark as complete'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-[#79B44B] fill-emerald-50" />
                              ) : isCurrent ? (
                                <Play className="w-4 h-4 text-[#2563EB] fill-[#2563EB]" />
                              ) : (
                                <Circle className="w-4 h-4 text-slate-300" />
                              )}
                            </button>

                            {/* Details */}
                            <div className="flex-1 min-w-0">
                              <span
                                className={`block font-bold leading-snug truncate ${
                                  isCurrent ? 'text-[#257AF3]' : 'text-[#191919]'
                                }`}
                              >
                                {lesson.title}
                              </span>
                              <div className="flex items-center gap-2 text-[10px] text-[#858A91] mt-1 font-medium">
                                <span className="flex items-center gap-1 font-mono">
                                  <Clock className="w-3 h-3 text-[#858A91]" />
                                  {lesson.durationFormatted}
                                </span>
                                <span>•</span>
                                <span className="truncate">{lesson.faculty}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Prev & Next Playlist Controls */}
            <div className="pt-3 border-t border-[#E8EBF0] flex items-center justify-between text-xs">
              <button
                onClick={handleGoPrevious}
                disabled={!hasPreviousLesson}
                className="text-[11px] font-bold text-[#858A91] hover:text-[#191919] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <span className="text-[11px] text-[#858A91] font-mono font-medium">
                {currentGlobalIndex + 1} / {availableLessons.length}
              </span>
              <button
                onClick={handleGoNext}
                disabled={!hasNextLesson}
                className="text-[11px] font-bold text-[#257AF3] hover:text-[#1C6DE6] disabled:opacity-40 flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Local Admin Course Manager Modal */}
      <AdminCourseManager
        isOpen={localAdminOpen}
        onClose={() => setLocalAdminOpen(false)}
        onRefreshData={() => {
          setPapers(CourseStorageService.getPapers());
          setAvailableSubjects(CourseStorageService.getSubjectsByPaper(selectedPaperId));
          setAvailableTopics(CourseStorageService.getTopicsBySubject(selectedSubjectId));
          setAvailableLessons(CourseStorageService.getLessonsBySubject(selectedSubjectId));
        }}
      />
    </div>
  );
};
