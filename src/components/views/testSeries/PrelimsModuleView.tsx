import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  BookOpen,
  CheckCircle2,
  Play,
  Landmark,
  Globe,
  Scroll,
  Users,
  Scale,
  Compass,
  Map,
  Shield,
  Globe2,
  TrendingUp,
  Trees,
  AlertTriangle,
  Cpu,
  ShieldAlert,
  Newspaper,
  BrainCircuit,
  Calculator,
  BarChart2,
  HelpCircle,
} from 'lucide-react';
import {
  TestSubject,
  TestTopic,
  TestChapter,
  TestSeriesService,
} from '../../../services/testSeriesService';

interface PrelimsModuleViewProps {
  onBackToHome: () => void;
  onStartChapterPractice: (subject: TestSubject, chapter: TestChapter) => void;
}

export const PrelimsModuleView: React.FC<PrelimsModuleViewProps> = ({
  onBackToHome,
  onStartChapterPractice,
}) => {
  const [activeTab, setActiveTab] = useState<'GS' | 'CSAT'>('GS');
  const [selectedSubject, setSelectedSubject] = useState<TestSubject | null>(null);
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(null);

  const subjects = TestSeriesService.getSubjectsByCategory(activeTab);

  // Icon Resolver
  const getSubjectIcon = (iconName: string) => {
    const props = { className: 'w-5 h-5 text-[#173B70]' };
    switch (iconName) {
      case 'Landmark': return <Landmark {...props} />;
      case 'Globe': return <Globe {...props} />;
      case 'Scroll': return <Scroll {...props} />;
      case 'Users': return <Users {...props} />;
      case 'Scale': return <Scale {...props} />;
      case 'Compass': return <Compass {...props} />;
      case 'Map': return <Map {...props} />;
      case 'Shield': return <Shield {...props} />;
      case 'Globe2': return <Globe2 {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'Trees': return <Trees {...props} />;
      case 'AlertTriangle': return <AlertTriangle {...props} />;
      case 'Cpu': return <Cpu {...props} />;
      case 'ShieldAlert': return <ShieldAlert {...props} />;
      case 'Newspaper': return <Newspaper {...props} />;
      case 'BookOpen': return <BookOpen {...props} />;
      case 'BrainCircuit': return <BrainCircuit {...props} />;
      case 'Calculator': return <Calculator {...props} />;
      case 'BarChart2': return <BarChart2 {...props} />;
      default: return <HelpCircle {...props} />;
    }
  };

  const handleSelectSubject = (subject: TestSubject) => {
    setSelectedSubject(subject);
    const topics = TestSeriesService.getTopicsBySubject(subject.id);
    if (topics.length > 0) {
      setExpandedTopicId(topics[0].id);
    } else {
      setExpandedTopicId(null);
    }
  };

  const handleBackToSubjectList = () => {
    setSelectedSubject(null);
    setExpandedTopicId(null);
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP NAVIGATION & BREADCRUMBS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7EBF0]">
        <div className="flex items-center gap-2 text-xs text-[#788397]">
          <button
            type="button"
            onClick={onBackToHome}
            className="hover:text-[#173B70] transition-colors cursor-pointer flex items-center gap-1 font-medium"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Test Series</span>
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={handleBackToSubjectList}
            className={`cursor-pointer hover:text-[#173B70] transition-colors ${
              !selectedSubject ? 'font-bold text-[#172033]' : 'font-medium'
            }`}
          >
            Prelims ({activeTab})
          </button>
          {selectedSubject && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-bold text-[#172033] truncate max-w-[200px]">
                {selectedSubject.title}
              </span>
            </>
          )}
        </div>

        {/* GS / CSAT Segmented Control (Only when choosing subject) */}
        {!selectedSubject && (
          <div className="inline-flex p-1 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('GS')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'GS'
                  ? 'bg-white text-[#173B70] shadow-2xs border border-[#E7EBF0]'
                  : 'text-[#788397] hover:text-[#172033]'
              }`}
            >
              General Studies (15 Subjects)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('CSAT')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'CSAT'
                  ? 'bg-white text-[#173B70] shadow-2xs border border-[#E7EBF0]'
                  : 'text-[#788397] hover:text-[#172033]'
              }`}
            >
              CSAT Paper II (5 Categories)
            </button>
          </div>
        )}
      </div>

      {/* 2. SUBJECTS GRID VIEW (When no subject is currently open) */}
      {!selectedSubject ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#172033]">
                {activeTab === 'GS' ? 'General Studies Subjects' : 'CSAT Aptitude Disciplines'}
              </h2>
              <p className="text-xs text-[#788397] mt-0.5">
                Select a subject to explore syllabus topics, chapter accordions, and UPSC standard MCQs.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#788397]">
              {subjects.length} Subjects Available
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subj) => (
              <div
                key={subj.id}
                onClick={() => handleSelectSubject(subj)}
                className="group bg-white rounded-2xl p-5 border border-[#E7EBF0] hover:border-[#173B70] shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-[#EDF3FA] flex items-center justify-center transition-colors group-hover:bg-[#173B70] group-hover:text-white">
                      {getSubjectIcon(subj.iconName)}
                    </div>
                    <span className="text-[11px] font-bold text-[#788397] group-hover:text-[#173B70] transition-colors">
                      {subj.code}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-[#172033] group-hover:text-[#173B70] transition-colors">
                      {subj.title}
                    </h3>
                    <p className="text-xs text-[#788397] line-clamp-2 mt-1 leading-relaxed">
                      {subj.description}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#F7F9FC] mt-4 flex items-center justify-between">
                  <div className="text-[11px] text-[#788397]">
                    <span>{subj.chaptersCount} Chapters</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{subj.totalPrelimsTests} Tests</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#173B70] group-hover:translate-x-0.5 transition-transform">
                    <span>Explore</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 3. SUBJECT DETAIL: TOPICS & ACCORDION CHAPTERS */
        <div className="space-y-6">
          {/* Subject Header */}
          <div className="bg-white rounded-2xl p-6 border border-[#E7EBF0] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center shrink-0">
                {getSubjectIcon(selectedSubject.iconName)}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#315F96] tracking-wider">
                    {selectedSubject.code}
                  </span>
                  <span aria-hidden="true" className="text-[#E7EBF0]">·</span>
                  <span className="text-xs font-semibold text-[#788397]">
                    {selectedSubject.category} Paper
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
                  {selectedSubject.title}
                </h2>
                <p className="text-xs text-[#788397] max-w-2xl leading-relaxed">
                  {selectedSubject.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleBackToSubjectList}
              className="self-start md:self-auto px-4 py-2 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#172033] transition-colors cursor-pointer shrink-0"
            >
              Choose Another Subject
            </button>
          </div>

          {/* Topics List with Expandable Chapters Accordion */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#788397]">
                Syllabus Topics &amp; Practice Chapters
              </h3>
              <span className="text-xs text-[#788397]">
                Click a topic to expand chapters
              </span>
            </div>

            <div className="space-y-3">
              {TestSeriesService.getTopicsBySubject(selectedSubject.id).map((topic: TestTopic) => {
                const isExpanded = expandedTopicId === topic.id;
                const topicChapters = TestSeriesService.getChaptersByTopic(topic.id, selectedSubject.id);

                return (
                  <div
                    key={topic.id}
                    className="bg-white rounded-2xl border border-[#E7EBF0] overflow-hidden transition-all duration-200"
                  >
                    {/* Topic Accordion Trigger */}
                    <button
                      type="button"
                      onClick={() => setExpandedTopicId(isExpanded ? null : topic.id)}
                      className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-[#F7F9FC] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-3.5 pr-4">
                        <div className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${
                          isExpanded ? 'bg-[#173B70] text-white' : 'bg-[#EDF3FA] text-[#173B70]'
                        }`}>
                          <BookOpen className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-sm sm:text-base font-bold text-[#172033]">
                            {topic.title}
                          </h4>
                          <p className="text-xs text-[#788397] mt-0.5 line-clamp-1">
                            {topic.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs font-semibold text-[#788397]">
                          {topicChapters.length} Chapters
                        </span>
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform ${
                          isExpanded ? 'bg-[#EDF3FA] text-[#173B70] rotate-180' : 'text-[#788397]'
                        }`}>
                          <ChevronDown className="w-4 h-4" />
                        </div>
                      </div>
                    </button>

                    {/* Expandable Chapters List */}
                    {isExpanded && (
                      <div className="px-4 sm:px-5 pb-5 pt-1 border-t border-[#F7F9FC] bg-[#F7F9FC]/60 space-y-2.5">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#788397] pt-2">
                          Chapters in this Topic:
                        </div>

                        {topicChapters.length === 0 ? (
                          <div className="p-4 bg-white rounded-xl border border-dashed border-[#E7EBF0] text-xs text-[#788397] text-center">
                            No chapters defined in this topic yet.
                          </div>
                        ) : (
                          topicChapters.map((chap) => (
                            <div
                              key={chap.id}
                              className="bg-white rounded-xl p-4 border border-[#E7EBF0] hover:border-[#315F96] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs transition-all"
                            >
                              <div className="flex items-start gap-3">
                                <span className="w-6 h-6 rounded-md bg-[#EDF3FA] text-[#173B70] flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                                  {chap.chapterNumber}
                                </span>
                                <div>
                                  <h5 className="text-xs sm:text-sm font-bold text-[#172033]">
                                    {chap.title}
                                  </h5>
                                  <div className="flex items-center gap-2 text-[11px] text-[#788397] mt-0.5">
                                    <span>{chap.prelimsQuestionsCount} UPSC Standard MCQs</span>
                                    <span aria-hidden="true">·</span>
                                    <span>
                                      {selectedSubject.category === 'GS' ? '+2 / -0.66' : '+2.5 / -0.83'} Marking
                                    </span>
                                    {chap.completionPercentage > 0 && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="text-[#21865A] font-semibold flex items-center gap-1">
                                          <CheckCircle2 className="w-3 h-3" />
                                          Completed
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onStartChapterPractice(selectedSubject, chap)}
                                className="self-end sm:self-auto px-4 py-2 rounded-xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-2 active:scale-98"
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Start MCQ Practice</span>
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
