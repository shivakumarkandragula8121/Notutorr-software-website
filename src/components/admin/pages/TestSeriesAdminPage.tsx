import React, { useState, useRef, useEffect } from 'react';
import { AdminMockTest, AdminMockQuestion } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import { apiClient } from '../../../services/apiClient';
import { fetchMergedMockTests } from '../../../utils/testSeriesHelpers';
import {
  HOME_BANNER_1920X800,
  HOME_BANNER_1920X800_PUBLIC,
  UPSC_LIBRARY_BANNER,
} from '../../../assets';
import {
  Target,
  BookOpen,
  GraduationCap,
  Languages as LanguagesIcon,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Calendar,
  Layers,
  Image as ImageIcon,
  UploadCloud,
  RotateCcw,
  AlertCircle,
  CheckCircle2,
  Clock,
  Award,
  HelpCircle,
  Search,
  ExternalLink,
  Sparkles,
  FileCheck,
  ShieldAlert,
} from 'lucide-react';

type TestCategory = 'Prelims' | 'Mains' | 'Optional' | 'Languages';
type PrelimsSubtype = 'GS' | 'CSAT';

interface TestTaxonomyState {
  years: number[];
  prelimsGsPapers: string[];
  prelimsCsatPapers: string[];
  mainsPapers: string[];
  optionalPapers: string[];
  languagePapers: string[];
  prelimsGsSubjects: string[];
  prelimsCsatSubjects: string[];
  mainsSubjects: string[];
  optionalSubjects: string[];
  languageSubjects: string[];
  topicsBySubject: Record<string, string[]>;
}

const DEFAULT_TEST_TAXONOMY: TestTaxonomyState = {
  years: [2027, 2026, 2025, 2024],
  prelimsGsPapers: ['Prelims GS Paper 1 Full Mock', 'Prelims GS Sectional Test'],
  prelimsCsatPapers: ['CSAT Paper 2 Full Mock', 'CSAT Quantitative & Reasoning Test'],
  mainsPapers: [
    'Mains Essay Mock Paper',
    'Mains GS-1 Full Length Test',
    'Mains GS-2 Full Length Test',
    'Mains GS-3 Full Length Test',
    'Mains GS-4 Ethics Full Length Test',
  ],
  optionalPapers: ['Optional Subject Paper 1 Mock', 'Optional Subject Paper 2 Mock'],
  languagePapers: ['Compulsory English Mock Test', 'Compulsory Indian Language Mock Test'],
  prelimsGsSubjects: [
    'Indian Polity & Governance',
    'Economy & Sustainable Development',
    'Environment, Ecology & Biodiversity',
    'Science & Technology',
    'Modern Indian History & Culture',
    'Indian & Physical Geography',
    'Current Affairs Compilation Test',
  ],
  prelimsCsatSubjects: [
    'Reading Comprehension & Critical Inferences',
    'Quantitative Aptitude & Number Theory',
    'Logical & Analytical Reasoning',
  ],
  mainsSubjects: [
    'Polity, Constitution & Governance',
    'International Relations & Strategic Affairs',
    'Macroeconomics & Agriculture Reforms',
    'Internal Security, Cyber Warfare & Disaster Mgmt',
    'Ethics, Integrity & Case Studies',
  ],
  optionalSubjects: [
    'Geography Optional Mock',
    'PSIR Optional Mock',
    'Sociology Optional Mock',
    'Public Administration Mock',
    'History Optional Mock',
    'Anthropology Optional Mock',
  ],
  languageSubjects: [
    'Compulsory English (Précis & Composition)',
    'Hindi Literature Mock',
    'Telugu Literature Mock',
    'Tamil Literature Mock',
  ],
  topicsBySubject: {
    'Indian Polity & Governance': [
      'Full Syllabus Comprehensive Test',
      'Constitutional Framework & Amendments',
      'Federalism, Center-State Relations & Finance Commission',
    ],
    'Economy & Sustainable Development': [
      'Full Syllabus Economy Test',
      'Fiscal Policy, Taxation & Inflation',
      'External Sector, Forex & WTO',
    ],
  },
};

export const TestSeriesAdminPage: React.FC = () => {
  // 1. BANNER STATE
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.testSeries || HOME_BANNER_1920X800;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. TESTS ARCHIVE STATE
  const [tests, setTests] = useState<AdminMockTest[]>(() => adminService.getMockTests());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 3. TAXONOMY STATE
  const [taxonomy, setTaxonomy] = useState<TestTaxonomyState>(() => {
    const saved = localStorage.getItem('notutorr_test_taxonomy');
    if (saved) {
      try {
        return { ...DEFAULT_TEST_TAXONOMY, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return DEFAULT_TEST_TAXONOMY;
  });

  const saveTaxonomy = (next: TestTaxonomyState) => {
    setTaxonomy(next);
    localStorage.setItem('notutorr_test_taxonomy', JSON.stringify(next));
    apiClient.put('/test-series/taxonomy', next).catch(() => {});
  };

  useEffect(() => {
    let active = true;
    fetchMergedMockTests().then((merged) => {
      if (active && merged.length > 0) setTests(merged);
    });
    apiClient.get<{ success: boolean; data?: Partial<TestTaxonomyState> }>('/test-series/taxonomy')
      .then((res) => {
        if (active && res?.success && res.data && Array.isArray(res.data.years)) {
          setTaxonomy((prev) => ({ ...prev, ...res.data }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // 4. TOP 4 CATEGORY BUTTONS
  const [activeCategory, setActiveCategory] = useState<TestCategory>('Prelims');
  const [prelimsType, setPrelimsType] = useState<PrelimsSubtype>('GS');

  // Selected filters
  const [selectedYear, setSelectedYear] = useState<number>(2027);
  const [selectedPaper, setSelectedPaper] = useState<string>(taxonomy.prelimsGsPapers[0] || 'Prelims GS Paper 1 Full Mock');
  const [selectedSubject, setSelectedSubject] = useState<string>(taxonomy.prelimsGsSubjects[0] || 'Indian Polity & Governance');
  const [selectedTopic, setSelectedTopic] = useState<string>('Full Syllabus Comprehensive Test');

  // 5. TEST SERIES LEVEL CONFIGURATION
  const [testTitle, setTestTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('2026-11-29');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [totalMarks, setTotalMarks] = useState(200);
  const [negativeMarks, setNegativeMarks] = useState(0.66);
  const [requiredPlan, setRequiredPlan] = useState<'Free' | 'Basic' | 'Pro' | 'Premium'>('Pro');

  // 6. QUESTION BUILDER STATE (THE RECTANGULAR BOX)
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [qHeading, setQHeading] = useState('');
  const [qText, setQText] = useState('');

  // Prelims Fields
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [qExplanation, setQExplanation] = useState('');

  // Mains / Optional / Language Fields
  const [marks, setMarks] = useState<number>(15);
  const [wordLimit, setWordLimit] = useState<number>(250);
  const [modelAnswer, setModelAnswer] = useState('');

  // List of added questions in the current draft test
  const [draftQuestions, setDraftQuestions] = useState<AdminMockQuestion[]>([]);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getActivePapers = (): string[] => {
    if (activeCategory === 'Prelims') {
      return prelimsType === 'GS' ? taxonomy.prelimsGsPapers : taxonomy.prelimsCsatPapers;
    }
    if (activeCategory === 'Mains') return taxonomy.mainsPapers;
    if (activeCategory === 'Optional') return taxonomy.optionalPapers;
    return taxonomy.languagePapers;
  };

  const getActiveSubjects = (): string[] => {
    if (activeCategory === 'Prelims') {
      return prelimsType === 'GS' ? taxonomy.prelimsGsSubjects : taxonomy.prelimsCsatSubjects;
    }
    if (activeCategory === 'Mains') return taxonomy.mainsSubjects;
    if (activeCategory === 'Optional') return taxonomy.optionalSubjects;
    return taxonomy.languageSubjects;
  };

  const getActiveTopics = (): string[] => {
    const list = taxonomy.topicsBySubject[selectedSubject];
    if (list && list.length > 0) return list;
    return ['Full Syllabus Mock', 'Concept Evaluation'];
  };

  const handleSelectCategory = (cat: TestCategory) => {
    setActiveCategory(cat);
    const nextPapers = cat === 'Prelims' ? (prelimsType === 'GS' ? taxonomy.prelimsGsPapers : taxonomy.prelimsCsatPapers) : cat === 'Mains' ? taxonomy.mainsPapers : cat === 'Optional' ? taxonomy.optionalPapers : taxonomy.languagePapers;
    const nextSubjects = cat === 'Prelims' ? (prelimsType === 'GS' ? taxonomy.prelimsGsSubjects : taxonomy.prelimsCsatSubjects) : cat === 'Mains' ? taxonomy.mainsSubjects : cat === 'Optional' ? taxonomy.optionalSubjects : taxonomy.languageSubjects;
    setSelectedPaper(nextPapers[0] || 'Mock Paper 1');
    setSelectedSubject(nextSubjects[0] || 'Core Subject');
  };

  const handleSelectPrelimsSubtype = (sub: PrelimsSubtype) => {
    setPrelimsType(sub);
    const nextPapers = sub === 'GS' ? taxonomy.prelimsGsPapers : taxonomy.prelimsCsatPapers;
    const nextSubjects = sub === 'GS' ? taxonomy.prelimsGsSubjects : taxonomy.prelimsCsatSubjects;
    setSelectedPaper(nextPapers[0] || 'Mock Paper');
    setSelectedSubject(nextSubjects[0] || 'Subject');
  };

  // Banner Upload
  const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('⚠️ Please upload a valid image file (.jpg, .png, .webp)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      setBannerUrl(resultStr);
      adminService.updatePageBanner('testSeries', resultStr);
      showToast('✓ Test Series banner uploaded & saved live!');
    };
    reader.readAsDataURL(file);
  };

  const handleResetBanner = () => {
    setBannerUrl(HOME_BANNER_1920X800);
    adminService.updatePageBanner('testSeries', HOME_BANNER_1920X800);
    showToast('✓ Test Series banner restored to default hero visual');
  };

  // Taxonomy Add/Delete Handlers
  const handleAddYear = () => {
    const input = window.prompt('Enter new examination batch year (e.g. 2028):');
    if (!input) return;
    const yNum = Number(input.trim());
    if (isNaN(yNum) || yNum < 2000 || yNum > 2060) return;
    if (taxonomy.years.includes(yNum)) {
      setSelectedYear(yNum);
      return;
    }
    const nextYears = [yNum, ...taxonomy.years].sort((a, b) => b - a);
    saveTaxonomy({ ...taxonomy, years: nextYears });
    setSelectedYear(yNum);
    showToast(`✓ Year ${yNum} added and selected!`);
  };

  const handleDeleteYear = (y: number) => {
    if (taxonomy.years.length <= 1) return;
    if (window.confirm(`Delete year ${y}?`)) {
      const nextYears = taxonomy.years.filter((item) => item !== y);
      saveTaxonomy({ ...taxonomy, years: nextYears });
      if (selectedYear === y) setSelectedYear(nextYears[0]);
      showToast(`✓ Year ${y} deleted`);
    }
  };

  const handleAddPaper = () => {
    const input = window.prompt(`Enter new Test Paper name for ${activeCategory}:`);
    if (!input || !input.trim()) return;
    const name = input.trim();
    const next = { ...taxonomy };
    if (activeCategory === 'Prelims') {
      if (prelimsType === 'GS') next.prelimsGsPapers = [...next.prelimsGsPapers, name];
      else next.prelimsCsatPapers = [...next.prelimsCsatPapers, name];
    } else if (activeCategory === 'Mains') {
      next.mainsPapers = [...next.mainsPapers, name];
    } else if (activeCategory === 'Optional') {
      next.optionalPapers = [...next.optionalPapers, name];
    } else {
      next.languagePapers = [...next.languagePapers, name];
    }
    saveTaxonomy(next);
    setSelectedPaper(name);
    showToast(`✓ Test Paper "${name}" added!`);
  };

  const handleDeletePaper = (paperToDelete: string) => {
    const activeList = getActivePapers();
    if (activeList.length <= 1) return;
    if (window.confirm(`Delete paper "${paperToDelete}"?`)) {
      const next = { ...taxonomy };
      if (activeCategory === 'Prelims') {
        if (prelimsType === 'GS') next.prelimsGsPapers = next.prelimsGsPapers.filter((p) => p !== paperToDelete);
        else next.prelimsCsatPapers = next.prelimsCsatPapers.filter((p) => p !== paperToDelete);
      } else if (activeCategory === 'Mains') {
        next.mainsPapers = next.mainsPapers.filter((p) => p !== paperToDelete);
      } else if (activeCategory === 'Optional') {
        next.optionalPapers = next.optionalPapers.filter((p) => p !== paperToDelete);
      } else {
        next.languagePapers = next.languagePapers.filter((p) => p !== paperToDelete);
      }
      saveTaxonomy(next);
      const remaining = activeList.filter((p) => p !== paperToDelete);
      setSelectedPaper(remaining[0] || '');
      showToast(`✓ Paper "${paperToDelete}" deleted`);
    }
  };

  const handleAddSubject = () => {
    const input = window.prompt(`Enter new Subject for ${activeCategory}:`);
    if (!input || !input.trim()) return;
    const name = input.trim();
    const next = { ...taxonomy };
    if (activeCategory === 'Prelims') {
      if (prelimsType === 'GS') next.prelimsGsSubjects = [...next.prelimsGsSubjects, name];
      else next.prelimsCsatSubjects = [...next.prelimsCsatSubjects, name];
    } else if (activeCategory === 'Mains') {
      next.mainsSubjects = [...next.mainsSubjects, name];
    } else if (activeCategory === 'Optional') {
      next.optionalSubjects = [...next.optionalSubjects, name];
    } else {
      next.languageSubjects = [...next.languageSubjects, name];
    }
    saveTaxonomy(next);
    setSelectedSubject(name);
    showToast(`✓ Subject "${name}" added!`);
  };

  const handleDeleteSubject = (subjToDelete: string) => {
    const activeList = getActiveSubjects();
    if (activeList.length <= 1) return;
    if (window.confirm(`Delete subject "${subjToDelete}"?`)) {
      const next = { ...taxonomy };
      if (activeCategory === 'Prelims') {
        if (prelimsType === 'GS') next.prelimsGsSubjects = next.prelimsGsSubjects.filter((s) => s !== subjToDelete);
        else next.prelimsCsatSubjects = next.prelimsCsatSubjects.filter((s) => s !== subjToDelete);
      } else if (activeCategory === 'Mains') {
        next.mainsSubjects = next.mainsSubjects.filter((s) => s !== subjToDelete);
      } else if (activeCategory === 'Optional') {
        next.optionalSubjects = next.optionalSubjects.filter((s) => s !== subjToDelete);
      } else {
        next.languageSubjects = next.languageSubjects.filter((s) => s !== subjToDelete);
      }
      saveTaxonomy(next);
      const remaining = activeList.filter((s) => s !== subjToDelete);
      setSelectedSubject(remaining[0] || '');
      showToast(`✓ Subject "${subjToDelete}" deleted`);
    }
  };

  const handleAddTopic = () => {
    const input = window.prompt(`Enter new Topic under "${selectedSubject}":`);
    if (!input || !input.trim()) return;
    const name = input.trim();

    const existing = taxonomy.topicsBySubject[selectedSubject] || [];
    const nextTopics = {
      ...taxonomy.topicsBySubject,
      [selectedSubject]: [...existing, name],
    };
    saveTaxonomy({ ...taxonomy, topicsBySubject: nextTopics });
    setSelectedTopic(name);
    showToast(`✓ Topic "${name}" added under ${selectedSubject}!`);
  };

  const handleDeleteTopic = (topicToDelete: string) => {
    const existing = taxonomy.topicsBySubject[selectedSubject] || [];
    if (existing.length <= 1) {
      alert('Retain at least one topic for this subject.');
      return;
    }
    if (window.confirm(`Delete topic "${topicToDelete}"?`)) {
      const nextTopics = {
        ...taxonomy.topicsBySubject,
        [selectedSubject]: existing.filter((t) => t !== topicToDelete),
      };
      saveTaxonomy({ ...taxonomy, topicsBySubject: nextTopics });
      const remaining = existing.filter((t) => t !== topicToDelete);
      setSelectedTopic(remaining[0] || '');
      showToast(`✓ Topic "${topicToDelete}" deleted`);
    }
  };

  // Add Question to Draft Test
  const handleAddQuestionToDraft = () => {
    if (!qText.trim()) {
      showToast('⚠️ Please provide question prompt');
      return;
    }

    const optIndex = correctAnswer === 'A' ? 0 : correctAnswer === 'B' ? 1 : correctAnswer === 'C' ? 2 : 3;
    const isPrelims = activeCategory === 'Prelims';

    const newQ: AdminMockQuestion = {
      id: `mq-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      questionNumber: draftQuestions.length + 1,
      heading: qHeading.trim() || `Question #${draftQuestions.length + 1}`,
      questionText: qText.trim(),
      options: isPrelims ? [optA.trim(), optB.trim(), optC.trim(), optD.trim()] : undefined,
      correctOptionIndex: isPrelims ? optIndex : undefined,
      correctAnswer: isPrelims ? correctAnswer : undefined,
      explanation: isPrelims ? qExplanation.trim() : undefined,
      marks: !isPrelims ? marks : undefined,
      wordLimit: !isPrelims ? wordLimit : undefined,
      modelAnswer: !isPrelims ? modelAnswer.trim() : undefined,
      subject: selectedSubject,
      paper: selectedPaper,
      topic: selectedTopic,
      difficulty: 'medium',
    };

    setDraftQuestions([...draftQuestions, newQ]);
    showToast(`✓ Question #${newQ.questionNumber} added to test draft!`);

    // Reset question inputs
    setQHeading('');
    setQText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setQExplanation('');
    setModelAnswer('');
  };

  const handleRemoveDraftQuestion = (idx: number) => {
    setDraftQuestions(draftQuestions.filter((_, i) => i !== idx));
  };

  // Save / Publish Full Test Series Paper
  const handlePublishTestSeries = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) {
      showToast('⚠️ Please enter a title for the test paper');
      return;
    }

    // Default question if none added yet
    const finalQuestions = draftQuestions.length > 0 ? draftQuestions : [
      {
        id: `mq-${Date.now()}`,
        questionNumber: 1,
        heading: qHeading.trim() || 'Question #1',
        questionText: qText.trim() || `Comprehensive assessment on ${selectedSubject}.`,
        options: activeCategory === 'Prelims' ? [optA || 'Option 1', optB || 'Option 2', optC || 'Option 3', optD || 'Option 4'] : undefined,
        correctOptionIndex: activeCategory === 'Prelims' ? (correctAnswer === 'A' ? 0 : 1) : undefined,
        correctAnswer: activeCategory === 'Prelims' ? correctAnswer : undefined,
        explanation: qExplanation || 'Official solution explanation.',
        marks: activeCategory !== 'Prelims' ? marks : undefined,
        wordLimit: activeCategory !== 'Prelims' ? wordLimit : undefined,
        modelAnswer: activeCategory !== 'Prelims' ? (modelAnswer || 'Comprehensive model solution.') : undefined,
        subject: selectedSubject,
        paper: selectedPaper,
        topic: selectedTopic,
        difficulty: 'medium' as const,
      },
    ];

    const testPayload: Omit<AdminMockTest, 'id' | 'createdAt'> = {
      title: testTitle.trim(),
      category: activeCategory,
      prelimsType: activeCategory === 'Prelims' ? prelimsType : undefined,
      paperType: selectedPaper,
      subject: selectedSubject,
      topic: selectedTopic,
      year: selectedYear,
      totalQuestions: finalQuestions.length,
      durationMinutes: Number(durationMinutes),
      totalMarks: Number(totalMarks),
      negativeMarksPerWrong: Number(negativeMarks),
      requiredPlan,
      scheduledDate,
      isLive: true,
      questions: finalQuestions,
    };

    if (editingTestId) {
      adminService.updateMockTest(editingTestId, testPayload);
      showToast(`✓ Test paper "${testTitle}" updated successfully!`);
      setEditingTestId(null);
    } else {
      adminService.addMockTest(testPayload);
      showToast(`✓ New test paper "${testTitle}" published live!`);
    }

    setTests(adminService.getMockTests());
    setTestTitle('');
    setDraftQuestions([]);
  };

  const handleDeleteTest = (id: string, titleStr: string) => {
    if (window.confirm(`Delete mock test "${titleStr}"?`)) {
      adminService.deleteMockTest(id);
      setTests(adminService.getMockTests());
      showToast('✓ Mock test deleted');
    }
  };

  const handleEditTest = (test: AdminMockTest) => {
    setEditingTestId(test.id);
    setTestTitle(test.title);
    setActiveCategory(test.category || 'Prelims');
    if (test.prelimsType) setPrelimsType(test.prelimsType);
    setSelectedPaper(test.paperType);
    if (test.subject) setSelectedSubject(test.subject);
    if (test.topic) setSelectedTopic(test.topic);
    if (test.year) setSelectedYear(test.year);
    setDurationMinutes(test.durationMinutes);
    setTotalMarks(test.totalMarks);
    setNegativeMarks(test.negativeMarksPerWrong);
    setRequiredPlan(test.requiredPlan);
    setScheduledDate(test.scheduledDate);
    setDraftQuestions(test.questions || []);
    window.scrollTo({ top: 460, behavior: 'smooth' });
    showToast(`Editing test: "${test.title}"`);
  };

  return (
    <div className="space-y-8 max-w-6xl pb-16">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs font-semibold shadow-xl border border-slate-700 animate-in fade-in slide-in-from-bottom-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">✍️</span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              Test Series & Exam Papers Manager
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Build full-length simulated mock exams for Prelims (GS & CSAT), Mains, Optional Subjects, and Languages with questions, negative marking, and model solutions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-purple-50 text-purple-700 font-mono text-xs font-bold border border-purple-200">
            {tests.length} Active Test Papers
          </span>
        </div>
      </div>

      {/* SECTION 1: BANNER EDIT & UPLOAD WITH RESOLUTION SPEC */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#0052CC]" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              1. Test Series Header Banner
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Live on student Test Series landing & examination rooms
          </span>
        </div>

        {/* Live Banner Preview Box */}
        <div className="w-full h-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner relative bg-slate-900">
          <img
            src={bannerUrl}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = HOME_BANNER_1920X800_PUBLIC;
            }}
            alt="Test Series Header Banner Preview"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 text-purple-800 text-[10px] font-bold w-fit mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
              <span>LIVE STUDENT TEST SERIES BANNER PREVIEW</span>
            </div>
            <h3 className="text-white text-base sm:text-lg font-bold font-playfair drop-shadow-sm">
              All-India Simulated UPSC Mock Tests
            </h3>
          </div>
        </div>

        {/* Upload Controls & REQUIRED BANNER RESOLUTION BADGE */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleBannerUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-[#0052CC] hover:bg-[#0040A8] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
              title="Upload new banner image from computer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Banner Image</span>
            </button>

            {/* Banner Resolution Size Badge */}
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-50/90 border border-blue-200 text-[#0052CC] text-xs font-medium shadow-2xs">
              <span className="px-1.5 py-0.5 rounded bg-[#0052CC] text-white text-[10px] font-black uppercase tracking-wider">
                BANNER RESOLUTION
              </span>
              <strong className="text-slate-900">1920 × 800 px</strong>
              <span className="text-slate-500 hidden sm:inline">(Aspect Ratio ~21:9 · Standard UPSC Desk Banner)</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetBanner}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Reset to default hero banner"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default Banner</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: 4 CATEGORY SELECTION BUTTONS */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          2. Select Examination Stream
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => handleSelectCategory('Prelims')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Prelims'
                ? 'border-[#0052CC] bg-blue-50/80 text-[#0052CC] shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Prelims' ? 'bg-[#0052CC] text-white' : 'bg-blue-100 text-[#0052CC]'
            }`}>
              <Target className="w-5 h-5" />
            </div>
            <span>Prelims Tests</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectCategory('Mains')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Mains'
                ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Mains' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700'
            }`}>
              <BookOpen className="w-5 h-5" />
            </div>
            <span>Mains Tests</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectCategory('Optional')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Optional'
                ? 'border-purple-600 bg-purple-50/80 text-purple-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Optional' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700'
            }`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <span>Optional Tests</span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectCategory('Languages')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Languages'
                ? 'border-emerald-600 bg-emerald-50/80 text-emerald-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Languages' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'
            }`}>
              <LanguagesIcon className="w-5 h-5" />
            </div>
            <span>Language Tests</span>
          </button>
        </div>

        {/* Prelims GS or CSAT */}
        {activeCategory === 'Prelims' && (
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
            <span className="text-xs font-bold text-[#0052CC] uppercase tracking-wide">
              Select Test Paper Type:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectPrelimsSubtype('GS')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  prelimsType === 'GS'
                    ? 'bg-[#0052CC] text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                General Studies (GS-1)
              </button>

              <button
                type="button"
                onClick={() => handleSelectPrelimsSubtype('CSAT')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  prelimsType === 'CSAT'
                    ? 'bg-[#0052CC] text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                CSAT (Aptitude Paper-2)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: TAXONOMY SELECTORS (PAPER, SUBJECT, TOPIC, YEAR) WITH DYNAMIC ADD & DELETE */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-purple-600" />
            <span>3. Paper, Subject, Topic & Year Management</span>
          </h2>
          <span className="text-[11px] text-slate-400">
            Active: <strong>{activeCategory} {activeCategory === 'Prelims' ? `(${prelimsType})` : ''}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Paper */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Paper</label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={handleAddPaper} className="p-1 text-purple-600 hover:bg-purple-50 rounded" title="Add paper">
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDeletePaper(selectedPaper)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Delete paper">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-purple-600"
            >
              {getActivePapers().map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Subject</label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={handleAddSubject} className="p-1 text-purple-600 hover:bg-purple-50 rounded" title="Add subject">
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDeleteSubject(selectedSubject)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Delete subject">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-purple-600"
            >
              {getActiveSubjects().map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Topic */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Topic</label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={handleAddTopic} className="p-1 text-purple-600 hover:bg-purple-50 rounded" title="Add topic">
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDeleteTopic(selectedTopic)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Delete topic">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-purple-600"
            >
              {getActiveTopics().map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Year */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Batch Year</label>
              <div className="flex items-center gap-1">
                <button type="button" onClick={handleAddYear} className="p-1 text-purple-600 hover:bg-purple-50 rounded" title="Add year">
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button type="button" onClick={() => handleDeleteYear(selectedYear)} className="p-1 text-slate-400 hover:text-rose-600 rounded" title="Delete year">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold text-xs text-slate-800 outline-none focus:border-purple-600"
            >
              {taxonomy.years.map((y) => (
                <option key={y} value={y}>Batch {y}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 4: THE 4-SIDES CURVED RECTANGULAR BOX (TEST BUILDER & QUESTION UPLOAD) */}
      <div className="rounded-3xl border-2 border-slate-300/90 bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.08)] overflow-hidden transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <FileCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                {editingTestId ? 'Edit Mock Test Paper' : `Create & Schedule ${activeCategory} Test Paper`}
              </h2>
              <p className="text-[11px] text-slate-300">
                Four-sided curved rectangular test paper & question composition studio
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/20 text-xs font-mono font-bold text-amber-300">
              Batch: {selectedYear}
            </span>
            <span className="px-3 py-1 rounded-xl bg-purple-500/20 border border-purple-400/40 text-xs font-mono font-bold text-purple-300">
              {draftQuestions.length} Questions Drafted
            </span>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handlePublishTestSeries} className="p-6 sm:p-8 space-y-6">
          {/* Test Paper Level Attributes */}
          <div className="space-y-4 pb-5 border-b border-slate-200">
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                Test Paper Title *
              </label>
              <input
                type="text"
                required
                value={testTitle}
                onChange={(e) => setTestTitle(e.target.value)}
                placeholder={`e.g. All-India Full Length Mock Test #4 · ${activeCategory} ${selectedYear}`}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:border-purple-600 font-bold text-xs sm:text-sm text-slate-900 outline-none shadow-2xs"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Duration (Mins)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Total Marks</label>
                <input
                  type="number"
                  value={totalMarks}
                  onChange={(e) => setTotalMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Negative Marks</label>
                <input
                  type="number"
                  step="0.01"
                  value={negativeMarks}
                  onChange={(e) => setNegativeMarks(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Required Plan</label>
                <select
                  value={requiredPlan}
                  onChange={(e) => setRequiredPlan(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold bg-white"
                >
                  <option value="Free">Free Tier</option>
                  <option value="Basic">Basic Plan</option>
                  <option value="Pro">Pro Plan</option>
                  <option value="Premium">Premium Plan</option>
                </select>
              </div>
            </div>
          </div>

          {/* RECTANGULAR BOX FOR QUESTIONS */}
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-purple-600" />
                <span>Question Builder #{draftQuestions.length + 1}</span>
              </span>
              <span className="text-[11px] text-slate-500">
                Add simulated exam questions one-by-one to this test paper
              </span>
            </div>

            {/* Question Heading */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Question Heading / Topic Tag
              </label>
              <input
                type="text"
                value={qHeading}
                onChange={(e) => setQHeading(e.target.value)}
                placeholder="e.g. Question #1 · Constitutional Discretion of the Governor"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs font-bold outline-none focus:border-purple-600"
              />
            </div>

            {/* Question Prompt */}
            <div>
              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                Question Prompt Text *
              </label>
              <textarea
                rows={3}
                value={qText}
                onChange={(e) => setQText(e.target.value)}
                placeholder="Enter question statement, statements 1 & 2, or Mains prompt..."
                className="w-full p-3 border border-slate-300 rounded-xl bg-white text-xs outline-none focus:border-purple-600 font-sans"
              />
            </div>

            {/* Prelims 4 Options */}
            {activeCategory === 'Prelims' && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Option [A]"
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="Option [B]"
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="Option [C]"
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="Option [D]"
                    className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Correct Key</label>
                    <select
                      value={correctAnswer}
                      onChange={(e) => setCorrectAnswer(e.target.value as any)}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white font-bold"
                    >
                      <option value="A">Option [A]</option>
                      <option value="B">Option [B]</option>
                      <option value="C">Option [C]</option>
                      <option value="D">Option [D]</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Explanation</label>
                    <input
                      type="text"
                      value={qExplanation}
                      onChange={(e) => setQExplanation(e.target.value)}
                      placeholder="Explanation for official answer key..."
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Mains / Optional / Languages Model Answer */}
            {activeCategory !== 'Prelims' && (
              <div className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Marks</label>
                    <select
                      value={marks}
                      onChange={(e) => setMarks(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white font-bold"
                    >
                      <option value={10}>10 Marks</option>
                      <option value={15}>15 Marks</option>
                      <option value={20}>20 Marks</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">Word Limit</label>
                    <select
                      value={wordLimit}
                      onChange={(e) => setWordLimit(Number(e.target.value))}
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs bg-white font-bold"
                    >
                      <option value={150}>150 Words</option>
                      <option value={250}>250 Words</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">
                    Structured Model Answer & Synopsis
                  </label>
                  <textarea
                    rows={4}
                    value={modelAnswer}
                    onChange={(e) => setModelAnswer(e.target.value)}
                    placeholder="Enter model answer framework..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs"
                  />
                </div>
              </div>
            )}

            {/* Button to Append Question */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleAddQuestionToDraft}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Add Question to Test Draft</span>
              </button>
            </div>

            {/* Draft Questions List Preview */}
            {draftQuestions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <span className="text-[11px] font-bold text-slate-700">Questions in this Test ({draftQuestions.length}):</span>
                {draftQuestions.map((dq, idx) => (
                  <div key={dq.id} className="p-3 bg-white border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-800 font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-semibold text-slate-800 truncate">{dq.heading || dq.questionText}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveDraftQuestion(idx)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submit Test Button */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            {editingTestId && (
              <button
                type="button"
                onClick={() => {
                  setEditingTestId(null);
                  setTestTitle('');
                  setDraftQuestions([]);
                }}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Cancel Edit
              </button>
            )}

            <button
              type="submit"
              className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0040A8] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>{editingTestId ? 'Update Test Paper' : `Publish ${activeCategory} Test Paper`}</span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 5: PUBLISHED TESTS ARCHIVE */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-purple-600" />
              <span>Published Test Papers</span>
            </h2>
            <p className="text-xs text-slate-500">
              Manage simulated tests across Prelims, Mains, Optionals, and Languages.
            </p>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tests..."
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-purple-600 w-48 sm:w-56"
            />
          </div>
        </div>

        {/* Tests Cards List */}
        <div className="space-y-3">
          {tests
            .filter((t) => !searchQuery || t.title.toLowerCase().includes(searchQuery.toLowerCase()))
            .map((test) => (
              <div
                key={test.id}
                className="p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs hover:shadow-sm transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                      {test.category || 'Prelims'} · {test.paperType}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${
                      test.requiredPlan === 'Premium' ? 'bg-amber-600' : 'bg-purple-600'
                    }`}>
                      {test.requiredPlan} Plan
                    </span>
                    <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Scheduled: {test.scheduledDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleEditTest(test)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTest(test.id, test.title)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="text-base font-bold text-slate-900">{test.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                    {test.questions.length} Questions Configured
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {test.durationMinutes} Minutes
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-slate-400" />
                    {test.totalMarks} Marks (-{test.negativeMarksPerWrong})
                  </span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
