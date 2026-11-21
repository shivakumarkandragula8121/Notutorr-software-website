import React, { useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  ChevronDown,
  Landmark,
  Scale,
  TrendingUp,
  HeartHandshake,
  FileText,
  Languages,
  GraduationCap,
  PenTool,
  Clock,
  Award,
  BookOpen,
} from 'lucide-react';
import {
  MainsCategory,
  MainsTopic,
  MainsQuestion,
  MAINS_CATEGORIES,
  MAINS_TOPICS,
  TestSeriesService,
} from '../../../services/testSeriesService';

interface MainsModuleViewProps {
  onBackToHome: () => void;
  onOpenQuestion: (question: MainsQuestion) => void;
}

export const MainsModuleView: React.FC<MainsModuleViewProps> = ({
  onBackToHome,
  onOpenQuestion,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  // Category Icon Resolver
  const getCategoryIcon = (iconName: string) => {
    const props = { className: 'w-6 h-6 text-[#173B70]' };
    switch (iconName) {
      case 'Landmark': return <Landmark {...props} />;
      case 'Scale': return <Scale {...props} />;
      case 'TrendingUp': return <TrendingUp {...props} />;
      case 'HeartHandshake': return <HeartHandshake {...props} />;
      case 'FileText': return <FileText {...props} />;
      case 'Languages': return <Languages {...props} />;
      case 'GraduationCap': return <GraduationCap {...props} />;
      default: return <PenTool {...props} />;
    }
  };

  const selectedCategory = MAINS_CATEGORIES.find((c) => c.id === selectedCategoryId) || null;
  const categoryTopics = selectedCategoryId
    ? MAINS_TOPICS.filter((t) => t.categoryId === selectedCategoryId)
    : [];

  const allQuestions = TestSeriesService.getAllMainsQuestions();
  const displayedQuestions = selectedCategoryId
    ? selectedTopicId
      ? allQuestions.filter((q) => q.categoryId === selectedCategoryId && q.topicId === selectedTopicId)
      : allQuestions.filter((q) => q.categoryId === selectedCategoryId)
    : [];

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    const topics = MAINS_TOPICS.filter((t) => t.categoryId === categoryId);
    if (topics.length > 0) {
      setSelectedTopicId(topics[0].id);
    } else {
      setSelectedTopicId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP BREADCRUMB NAVIGATION */}
      <div className="flex items-center justify-between pb-4 border-b border-[#E7EBF0]">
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
            onClick={() => {
              setSelectedCategoryId(null);
              setSelectedTopicId(null);
            }}
            className={`cursor-pointer hover:text-[#173B70] transition-colors ${
              !selectedCategory ? 'font-bold text-[#172033]' : 'font-medium'
            }`}
          >
            Mains Module
          </button>
          {selectedCategory && (
            <>
              <span aria-hidden="true">/</span>
              <span className="font-bold text-[#172033]">
                {selectedCategory.title}
              </span>
            </>
          )}
        </div>

        {selectedCategory && (
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryId(null);
              setSelectedTopicId(null);
            }}
            className="px-3.5 py-1.5 rounded-xl border border-[#E7EBF0] hover:bg-[#F7F9FC] text-xs font-semibold text-[#172033] transition-colors cursor-pointer"
          >
            All 7 Mains Categories
          </button>
        )}
      </div>

      {/* 2. MAIN SEVEN CATEGORIES CARDS (Shown when no category is selected) */}
      {!selectedCategory ? (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#172033]">
              UPSC Civil Services Mains Examination Papers
            </h2>
            <p className="text-xs text-[#788397] mt-0.5">
              Select any paper to write descriptive answers, upload handwritten answer sheets, and receive examiner-style AI evaluations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {MAINS_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                className="group bg-white rounded-3xl p-6 border border-[#E7EBF0] hover:border-[#173B70] shadow-2xs hover:shadow-xs transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 rounded-2xl bg-[#EDF3FA] flex items-center justify-center transition-colors group-hover:bg-[#173B70] group-hover:text-white">
                      {getCategoryIcon(cat.iconName)}
                    </div>
                    <span className="text-[11px] font-bold text-[#788397] group-hover:text-[#173B70] transition-colors">
                      {cat.code}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-[#172033] group-hover:text-[#173B70] transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs text-[#788397] line-clamp-2 mt-1 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[#F7F9FC] mt-4 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#788397]">
                    {cat.questionsCount} Practice Questions
                  </span>
                  <div className="flex items-center gap-1 text-xs font-bold text-[#173B70] group-hover:translate-x-0.5 transition-transform">
                    <span>Enter</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 3. CATEGORY PAPERS & QUESTIONS VIEW */
        <div className="space-y-6">
          {/* Header Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#EDF3FA] text-[#173B70] flex items-center justify-center shrink-0">
                {getCategoryIcon(selectedCategory.iconName)}
              </div>
              <div className="space-y-1">
                <div className="text-xs font-bold text-[#315F96] tracking-wider uppercase">
                  {selectedCategory.code} · Descriptive Assessment
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#172033]">
                  {selectedCategory.title}
                </h2>
                <p className="text-xs text-[#788397] max-w-2xl leading-relaxed">
                  {selectedCategory.description}
                </p>
              </div>
            </div>

            <div className="text-xs font-semibold text-[#788397] self-end sm:self-auto bg-[#F7F9FC] px-3.5 py-2 rounded-xl border border-[#E7EBF0]">
              {selectedCategory.id === 'essay' ? '125 Marks / 1100 Words' : '10 & 15 Marker Questions'}
            </div>
          </div>

          {/* Subtopics / Themes Filter Tabs */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#788397]">
                {selectedCategory.id === 'essay' ? 'Expandable Essay Themes' : 'Syllabus Papers & Subtopics'}
              </h3>
              <span className="text-xs text-[#788397]">
                {categoryTopics.length} Focus Areas
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categoryTopics.map((top) => {
                const isActive = selectedTopicId === top.id;
                return (
                  <button
                    key={top.id}
                    type="button"
                    onClick={() => setSelectedTopicId(top.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-[#173B70] text-white border-[#173B70] shadow-2xs'
                        : 'bg-white text-[#172033] border-[#E7EBF0] hover:bg-[#F7F9FC]'
                    }`}
                  >
                    <span>{top.title}</span>
                    <span className="ml-1.5 opacity-70 text-[10px]">({top.questionsCount})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Questions List */}
          <div className="space-y-4 pt-1">
            <h3 className="text-sm font-bold text-[#172033] flex items-center justify-between">
              <span>Descriptive Practice Questions</span>
              <span className="text-xs font-normal text-[#788397]">
                {displayedQuestions.length} questions available
              </span>
            </h3>

            {displayedQuestions.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-[#E7EBF0] space-y-2">
                <BookOpen className="w-8 h-8 text-[#788397] mx-auto" />
                <h4 className="text-sm font-bold text-[#172033]">No questions found in this subtopic</h4>
                <p className="text-xs text-[#788397]">
                  New UPSC descriptive questions are added weekly by the academic council.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {displayedQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="bg-white rounded-2xl p-6 border border-[#E7EBF0] hover:border-[#315F96] shadow-2xs transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#F7F9FC]">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#173B70]">
                        <span className="w-6 h-6 rounded-md bg-[#EDF3FA] flex items-center justify-center text-xs">
                          Q{q.questionNumber}
                        </span>
                        <span>{q.syllabusCategory}</span>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-[#788397]">
                        <span className="flex items-center gap-1 font-semibold text-[#172033]">
                          <Award className="w-3.5 h-3.5 text-[#315F96]" />
                          {q.marks} Marks
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium">
                          {q.wordLimit} Words
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5 text-[#788397]" />
                          ~{q.suggestedTimeMinutes} mins
                        </span>
                      </div>
                    </div>

                    <div className="text-sm sm:text-base font-semibold text-[#172033] leading-relaxed">
                      {q.questionText}
                    </div>

                    {q.modelStructureHints && q.modelStructureHints.length > 0 && (
                      <div className="p-3.5 bg-[#F7F9FC] rounded-xl border border-[#E7EBF0] space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#788397] block">
                          Suggested Structural Anchors:
                        </span>
                        <ul className="text-xs text-[#788397] list-disc list-inside space-y-0.5">
                          {q.modelStructureHints.slice(0, 3).map((hint, idx) => (
                            <li key={idx} className="line-clamp-1">{hint}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <div className="text-[11px] text-[#788397]">
                        Write answer on paper → Scan &amp; Upload PDF → AI Evaluation
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenQuestion(q)}
                        className="px-4 py-2 rounded-xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-all shadow-2xs cursor-pointer flex items-center gap-1.5 active:scale-98"
                      >
                        <PenTool className="w-3.5 h-3.5" />
                        <span>Write &amp; Upload Answer</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
