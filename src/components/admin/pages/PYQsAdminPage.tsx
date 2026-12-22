import React, { useState, useRef, useEffect } from 'react';
import { AdminPYQItem } from '../../../types/admin';
import { adminService } from '../../../services/adminService';
import { useAdminExam } from '../../../context/AdminExamContext';
import { ExamId, normalizeExamId } from '../../../types/examination';
import {
  UPSC_LIBRARY_BANNER,
  UPSC_LIBRARY_BANNER_PUBLIC,
  HOME_BANNER_1920X800,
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
  ChevronRight,
  HelpCircle,
  Search,
  ExternalLink,
  Sparkles,
  Filter,
} from 'lucide-react';

type PYQCategory = 'Prelims' | 'Mains' | 'Optional' | 'Languages';
type PrelimsSubtype = 'GS' | 'CSAT';

interface TaxonomyState {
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

const DEFAULT_TAXONOMY: TaxonomyState = {
  years: [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013],
  prelimsGsPapers: ['GS Paper 1 (General Studies)'],
  prelimsCsatPapers: ['CSAT Paper 2 (Aptitude & Comprehension)'],
  mainsPapers: [
    'Essay Paper',
    'GS Paper 1 (Heritage, History, Geo, Society)',
    'GS Paper 2 (Governance, Polity, IR, Social Justice)',
    'GS Paper 3 (Economy, Env, Sci-Tech, Security)',
    'GS Paper 4 (Ethics, Integrity & Aptitude)',
  ],
  optionalPapers: ['Optional Paper 1', 'Optional Paper 2'],
  languagePapers: [
    'Compulsory English Paper',
    'Compulsory Indian Language (Paper A)',
  ],
  prelimsGsSubjects: [
    'Indian Polity & Governance',
    'Economy & Social Development',
    'Environment, Ecology & Climate Change',
    'Science & Technology',
    'History of India & Indian National Movement',
    'Art & Culture',
    'Indian & World Geography',
    'Current Events of National & International Importance',
  ],
  prelimsCsatSubjects: [
    'Reading Comprehension & Critical Reasoning',
    'Quantitative Aptitude & Number Systems',
    'Logical & Analytical Reasoning',
    'Data Interpretation & Sufficiency',
  ],
  mainsSubjects: [
    'Polity & Constitution',
    'Governance & Public Policy',
    'International Relations & Treaties',
    'Indian Economy & Inclusive Growth',
    'Agriculture, Irrigation & Subsidies',
    'Environment, Ecology & Disaster Management',
    'Science, Tech, AI & Space Missions',
    'Internal Security & Cyber Space',
    'Modern Indian History & Post-Independence',
    'Indian Heritage & Visual Arts',
    'Physical & Human Geography',
    'Society, Women & Social Justice',
    'Ethics, Human Values & Case Studies',
  ],
  optionalSubjects: [
    'Geography Optional',
    'Political Science & IR (PSIR)',
    'Sociology Optional',
    'Public Administration',
    'History Optional',
    'Anthropology Optional',
    'Philosophy Optional',
    'Economics Optional',
    'Law Optional',
    'Commerce & Accountancy',
  ],
  languageSubjects: [
    'Compulsory English (Comprehension & Précis)',
    'Hindi Literature',
    'Telugu Literature',
    'Tamil Literature',
    'Kannada Literature',
    'Marathi Literature',
    'Malayalam Literature',
    'Urdu Literature',
    'Sanskrit Literature',
  ],
  topicsBySubject: {
    'Indian Polity & Governance': [
      'Preamble, Union & Territories',
      'Fundamental Rights & Duties',
      'Directive Principles of State Policy',
      'Parliament & State Legislatures',
      'Supreme Court & Judicial Doctrines',
      'Constitutional & Statutory Bodies',
      'Elections & Representation of the People Act',
      'Federal Structure, Finance Commission & Devolution',
    ],
    'Economy & Social Development': [
      'National Income & GDP Measurement',
      'Inflation & Monetary Policy Committee',
      'Fiscal Policy, FRBM Act & Budgetary Accounts',
      'Banking Sector & Non-Performing Assets',
      'External Sector, BoP & Foreign Exchange',
      'Inclusive Growth & Poverty Alleviation',
    ],
    'Reading Comprehension & Critical Reasoning': [
      'Core Theme & Central Idea Inference',
      'Assumption & Rational Corollary Questions',
      'Strengthening & Weakening Arguments',
    ],
    'Polity & Constitution': [
      'Basic Structure Doctrine & Judicial Review',
      'Federalism, Interstate Water Disputes & Finance',
      'Role of the Governor & Constitutional Discretion',
    ],
  },
};

export const PYQsAdminPage: React.FC = () => {
  // 1. BANNER STATE
  const [bannerUrl, setBannerUrl] = useState<string>(() => {
    return adminService.getConfig().pageBanners?.pyqs || UPSC_LIBRARY_BANNER;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 2. QUESTIONS ARCHIVE STATE
  const [pyqs, setPyqs] = useState<AdminPYQItem[]>(() => adminService.getPYQs());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // 3. TAXONOMY STATE (PAPERS, SUBJECTS, TOPICS, YEARS)
  const [taxonomy, setTaxonomy] = useState<TaxonomyState>(() => {
    const saved = adminService.getPYQTaxonomy();
    if (saved) {
      return { ...DEFAULT_TAXONOMY, ...saved };
    }
    return DEFAULT_TAXONOMY;
  });

  const saveTaxonomy = (next: TaxonomyState) => {
    setTaxonomy(next);
    void adminService.savePYQTaxonomy(next);
  };

  React.useEffect(() => {
    const syncState = () => {
      setPyqs(adminService.getPYQs());
      const latestTax = adminService.getPYQTaxonomy();
      if (latestTax) {
        setTaxonomy({ ...DEFAULT_TAXONOMY, ...latestTax });
      }
    };
    window.addEventListener('notutorr:admin_updated', syncState);
    void adminService.syncFromBackend();
    return () => window.removeEventListener('notutorr:admin_updated', syncState);
  }, []);

  // 4. TOP 4 CATEGORY SELECTION BUTTONS
  const { adminExam } = useAdminExam();
  const [examId, setExamId] = useState<ExamId>(() =>
    adminExam === 'SHARED' ? 'UPSC_CSE' : adminExam
  );
  const [activeCategory, setActiveCategory] = useState<PYQCategory>('Prelims');
  const [prelimsType, setPrelimsType] = useState<PrelimsSubtype>('GS');

  // Selected filters for composing & listing
  const [selectedYear, setSelectedYear] = useState<number>(taxonomy.years[0] || 2026);
  const [selectedPaper, setSelectedPaper] = useState<string>(taxonomy.prelimsGsPapers[0] || 'GS Paper 1 (General Studies)');
  const [selectedSubject, setSelectedSubject] = useState<string>(taxonomy.prelimsGsSubjects[0] || 'Indian Polity & Governance');
  const [selectedTopic, setSelectedTopic] = useState<string>(
    taxonomy.topicsBySubject[taxonomy.prelimsGsSubjects[0] || '']?.[0] || 'General Syllabus Topic'
  );
  const [isSaving, setIsSaving] = useState(false);

  // 5. RECTANGULAR BOX FORM STATE
  const [editingId, setEditingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (!editingId && adminExam !== 'SHARED') {
      setExamId(adminExam);
      if (adminExam !== 'UPSC_CSE' && activeCategory === 'Optional') {
        setActiveCategory('Prelims');
      }
    }
  }, [adminExam, editingId]);
  const [heading, setHeading] = useState('');
  const [questionText, setQuestionText] = useState('');

  // Prelims Specific Fields
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctAnswer, setCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [explanation, setExplanation] = useState('');

  // Mains / Optional / Languages Specific Fields
  const [marks, setMarks] = useState<number>(15);
  const [wordLimit, setWordLimit] = useState<number>(250);
  const [modelAnswerEnglish, setModelAnswerEnglish] = useState('');
  const [modelAnswerTelugu, setModelAnswerTelugu] = useState('');
  const [modelAnswerHindi, setModelAnswerHindi] = useState('');

  // List View Filter Mode
  const [listFilterScope, setListFilterScope] = useState<'category-year' | 'all'>('category-year');
  const [searchQuery, setSearchQuery] = useState('');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Dynamic available lists based on Category and Subtype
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
    return ['General Syllabus Topic', 'Concept Application & Case Analysis'];
  };

  // Handle Category Switching
  const handleSelectCategory = (cat: PYQCategory) => {
    setActiveCategory(cat);
    setEditingId(null);

    let nextPapers: string[];
    let nextSubjects: string[];

    if (cat === 'Prelims') {
      nextPapers = prelimsType === 'GS' ? taxonomy.prelimsGsPapers : taxonomy.prelimsCsatPapers;
      nextSubjects = prelimsType === 'GS' ? taxonomy.prelimsGsSubjects : taxonomy.prelimsCsatSubjects;
    } else if (cat === 'Mains') {
      nextPapers = taxonomy.mainsPapers;
      nextSubjects = taxonomy.mainsSubjects;
    } else if (cat === 'Optional') {
      nextPapers = taxonomy.optionalPapers;
      nextSubjects = taxonomy.optionalSubjects;
    } else {
      nextPapers = taxonomy.languagePapers;
      nextSubjects = taxonomy.languageSubjects;
    }

    const nextPaper = nextPapers[0] || 'Paper 1';
    const nextSubj = nextSubjects[0] || 'Core Subject';
    const nextTopics = taxonomy.topicsBySubject[nextSubj] || [];
    setSelectedPaper(nextPaper);
    setSelectedSubject(nextSubj);
    setSelectedTopic(nextTopics[0] || 'General Syllabus Topic');
  };

  const handleSelectPrelimsSubtype = (sub: PrelimsSubtype) => {
    setPrelimsType(sub);
    const nextPapers = sub === 'GS' ? taxonomy.prelimsGsPapers : taxonomy.prelimsCsatPapers;
    const nextSubjects = sub === 'GS' ? taxonomy.prelimsGsSubjects : taxonomy.prelimsCsatSubjects;
    const nextSubj = nextSubjects[0] || 'Core Subject';
    const nextTopics = taxonomy.topicsBySubject[nextSubj] || [];
    setSelectedPaper(nextPapers[0] || 'Paper 1');
    setSelectedSubject(nextSubj);
    setSelectedTopic(nextTopics[0] || 'General Syllabus Topic');
  };

  // Banner Upload Handlers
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
      adminService.updatePageBanner('pyqs', resultStr);
      showToast('✓ PYQs banner image uploaded & updated live!');
    };
    reader.readAsDataURL(file);
  };

  const handleResetBanner = () => {
    setBannerUrl(UPSC_LIBRARY_BANNER);
    adminService.updatePageBanner('pyqs', UPSC_LIBRARY_BANNER);
    showToast('✓ PYQs banner restored to default library visual');
  };

  // --- Dynamic Add/Delete Taxonomy Handlers ---
  const handleAddYear = () => {
    const input = window.prompt('Enter new examination year (e.g. 2027):');
    if (!input) return;
    const yNum = Number(input.trim());
    if (isNaN(yNum) || yNum < 1980 || yNum > 2050) {
      alert('Please enter a valid four-digit examination year');
      return;
    }
    if (taxonomy.years.includes(yNum)) {
      setSelectedYear(yNum);
      return;
    }
    const nextYears = [yNum, ...taxonomy.years].sort((a, b) => b - a);
    saveTaxonomy({ ...taxonomy, years: nextYears });
    setSelectedYear(yNum);
    showToast(`✓ Examination Year ${yNum} added and selected!`);
  };

  const handleDeleteYear = (y: number) => {
    if (taxonomy.years.length <= 1) {
      alert('You must have at least one examination year.');
      return;
    }
    if (window.confirm(`Delete year ${y} from the years list?`)) {
      const nextYears = taxonomy.years.filter((item) => item !== y);
      saveTaxonomy({ ...taxonomy, years: nextYears });
      if (selectedYear === y) {
        setSelectedYear(nextYears[0]);
      }
      showToast(`✓ Year ${y} deleted`);
    }
  };

  const handleAddPaper = () => {
    const input = window.prompt(`Enter new Paper name for ${activeCategory} ${activeCategory === 'Prelims' ? `(${prelimsType})` : ''}:`);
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
    showToast(`✓ Paper "${name}" added and selected!`);
  };

  const handleDeletePaper = (paperToDelete: string) => {
    const activeList = getActivePapers();
    if (activeList.length <= 1) {
      alert('You must retain at least one paper.');
      return;
    }
    if (window.confirm(`Delete paper "${paperToDelete}" from ${activeCategory}?`)) {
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
    const input = window.prompt(`Enter new Subject name for ${activeCategory}:`);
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
    showToast(`✓ Subject "${name}" added and selected!`);
  };

  const handleDeleteSubject = (subjToDelete: string) => {
    const activeList = getActiveSubjects();
    if (activeList.length <= 1) {
      alert('You must retain at least one subject.');
      return;
    }
    if (window.confirm(`Delete subject "${subjToDelete}" from ${activeCategory}?`)) {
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

  // Clear or reset form
  const handleClearForm = () => {
    setEditingId(null);
    setHeading('');
    setQuestionText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setCorrectAnswer('A');
    setExplanation('');
    setModelAnswerEnglish('');
    setModelAnswerTelugu('');
    setModelAnswerHindi('');
  };

  // Load question into rectangular editor
  const handleEditQuestion = (item: AdminPYQItem) => {
    setEditingId(item.id);
    setExamId(normalizeExamId(item.examId || 'UPSC_CSE'));
    setActiveCategory(item.category || (item.examType as PYQCategory) || 'Prelims');
    if (item.prelimsType) setPrelimsType(item.prelimsType);
    setSelectedYear(item.year);
    setSelectedPaper(item.paper);
    setSelectedSubject(item.subject);
    setSelectedTopic(item.topic);
    setHeading(item.heading || '');
    setQuestionText(item.questionText);

    if (item.options && item.options.length >= 4) {
      setOptA(item.options[0]);
      setOptB(item.options[1]);
      setOptC(item.options[2]);
      setOptD(item.options[3]);
      const keyIdx = item.correctOptionIndex ?? (item.correctAnswer === 'B' ? 1 : item.correctAnswer === 'C' ? 2 : item.correctAnswer === 'D' ? 3 : 0);
      setCorrectAnswer(['A', 'B', 'C', 'D'][keyIdx] as any);
    } else {
      setOptA('');
      setOptB('');
      setOptC('');
      setOptD('');
      setCorrectAnswer('A');
    }

    setExplanation(item.explanation || '');
    setMarks(item.marks || 15);
    setWordLimit(item.wordLimit || 250);
    setModelAnswerEnglish(item.modelAnswerEnglish || '');
    setModelAnswerTelugu(item.modelAnswerTelugu || '');
    setModelAnswerHindi(item.modelAnswerHindi || '');

    window.scrollTo({ top: 480, behavior: 'smooth' });
    showToast(`Loaded question for editing: "${item.heading || item.questionText.slice(0, 40)}..."`);
  };

  // Save / Publish Question Handler
  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    if (!questionText.trim()) {
      showToast('⚠️ Please provide the question text');
      return;
    }

    const optIndex = correctAnswer === 'A' ? 0 : correctAnswer === 'B' ? 1 : correctAnswer === 'C' ? 2 : 3;
    const isPrelims = activeCategory === 'Prelims';

    if (isPrelims && (!optA.trim() || !optB.trim())) {
      showToast('⚠️ Please provide at least Option A and Option B for Prelims questions');
      return;
    }

    const qPayload: Omit<AdminPYQItem, 'id'> = {
      examId,
      year: Number(selectedYear),
      category: activeCategory,
      prelimsType: isPrelims ? prelimsType : undefined,
      examType: activeCategory,
      paper: selectedPaper,
      subject: selectedSubject,
      topic: selectedTopic || 'General Syllabus Topic',
      heading: heading.trim() || `${activeCategory} ${selectedYear} Question`,
      questionText: questionText.trim(),
      options: isPrelims ? [optA.trim(), optB.trim(), optC.trim(), optD.trim()] : undefined,
      correctOptionIndex: isPrelims ? optIndex : undefined,
      correctAnswer: isPrelims ? correctAnswer : undefined,
      explanation: isPrelims ? explanation.trim() : undefined,
      marks: !isPrelims ? marks : undefined,
      wordLimit: !isPrelims ? wordLimit : undefined,
      modelAnswerEnglish: !isPrelims ? modelAnswerEnglish.trim() : explanation.trim(),
      modelAnswerTelugu: modelAnswerTelugu.trim() || undefined,
      modelAnswerHindi: modelAnswerHindi.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    setIsSaving(true);
    try {
      if (editingId) {
        const res = await adminService.updatePYQAndSync(editingId, qPayload);
        if (!res.synced) {
          showToast(`⚠️ Update failed: ${res.error || 'Please sign in as Admin again'}`);
          return;
        }
        showToast(`✓ Question updated in ${activeCategory} (${selectedYear})!`);
      } else {
        const res = await adminService.addPYQAndSync(qPayload);
        if (!res.synced) {
          showToast(`⚠️ Upload failed: ${res.error || 'Please sign in as Admin again'}`);
          return;
        }
        showToast(`✓ Question saved & published to ${activeCategory} (${selectedYear})!`);
      }

      setPyqs(adminService.getPYQs());
      handleClearForm();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = (id: string) => {
    if (window.confirm('Delete this PYQ question permanently?')) {
      adminService.deletePYQ(id);
      setPyqs(adminService.getPYQs());
      if (editingId === id) handleClearForm();
      showToast('✓ PYQ question deleted');
    }
  };

  // Filtered Questions Archive List
  const displayedQuestions = pyqs.filter((q) => {
    const qExam = normalizeExamId(q.examId || 'UPSC_CSE');
    if (qExam !== examId) return false;
    if (listFilterScope === 'category-year') {
      const matchCat = (q.category || q.examType) === activeCategory;
      const matchYear = q.year === selectedYear;
      if (!matchCat || !matchYear) return false;
      if (activeCategory === 'Prelims' && q.prelimsType && q.prelimsType !== prelimsType) {
        return false;
      }
    }
    if (searchQuery.trim()) {
      const qLower = searchQuery.toLowerCase();
      const matchText = q.questionText.toLowerCase().includes(qLower);
      const matchHead = (q.heading || '').toLowerCase().includes(qLower);
      const matchSub = q.subject.toLowerCase().includes(qLower);
      const matchTop = q.topic.toLowerCase().includes(qLower);
      return matchText || matchHead || matchSub || matchTop;
    }
    return true;
  });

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
            <span className="text-2xl">🏛️</span>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              PYQ Archives & Question Bank Manager
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manage 15-Year UPSC Prelims (GS & CSAT), Mains, Optional Subjects, and Compulsory Languages with dynamic syllabus taxonomies and model answers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-blue-50 text-[#0052CC] font-mono text-xs font-bold border border-blue-200">
            Total Bank: {pyqs.length} Questions
          </span>
        </div>
      </div>

      {/* Examination Target Selector */}
      <div className="p-4 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Active Examination Bank
          </div>
          <p className="text-[11px] text-slate-500">
            Select whether you are managing UPSC CSE, APPSC Group I, or TGPSC Group I PYQs. Optional Subjects appear strictly for UPSC.
          </p>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
          {(
            [
              { id: 'UPSC_CSE', label: 'UPSC CSE' },
              { id: 'APPSC_GROUP_1', label: 'APPSC Group I' },
              { id: 'TGPSC_GROUP_1', label: 'TGPSC Group I' },
            ] as const
          ).map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => {
                setExamId(ex.id);
                if (ex.id !== 'UPSC_CSE' && activeCategory === 'Optional') {
                  handleSelectCategory('Prelims');
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                examId === ex.id
                  ? 'bg-[#0052CC] text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ex.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: BANNER EDIT & COMPUTER UPLOAD WITH RESOLUTION SPEC */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#0052CC]" />
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
              1. PYQ Page Header Banner
            </h2>
          </div>
          <span className="text-[11px] font-semibold text-slate-500">
            Live on student Previous Year Questions landing & test views
          </span>
        </div>

        {/* Live Banner Preview Box */}
        <div className="w-full h-36 sm:h-44 rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner relative bg-slate-900">
          <img
            src={bannerUrl}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = UPSC_LIBRARY_BANNER_PUBLIC;
            }}
            alt="PYQ Header Banner Preview"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent flex flex-col justify-end p-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/90 text-sky-800 text-[10px] font-bold w-fit mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
              <span>LIVE STUDENT PORTAL PYQ BANNER PREVIEW</span>
            </div>
            <h3 className="text-white text-base sm:text-lg font-bold font-playfair drop-shadow-sm">
              Previous Year Questions (10-15 Year Archive)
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
            title="Reset to default UPSC library banner"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default Banner</span>
          </button>
        </div>
      </div>

      {/* SECTION 2: 4 CATEGORY SELECTION BUTTONS (PRELIMS, MAINS, OPTIONALS, LANGUAGES) */}
      <div className="space-y-3">
        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
          2. Select Examination Category
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Button 1: Prelims */}
          <button
            type="button"
            onClick={() => handleSelectCategory('Prelims')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Prelims'
                ? 'border-[#0052CC] bg-blue-50/80 text-[#0052CC] shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Prelims' ? 'bg-[#0052CC] text-white' : 'bg-blue-100 text-[#0052CC]'
            }`}>
              <Target className="w-5 h-5" />
            </div>
            <span>Prelims (GS & CSAT)</span>
          </button>

          {/* Button 2: Mains */}
          <button
            type="button"
            onClick={() => handleSelectCategory('Mains')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Mains'
                ? 'border-indigo-600 bg-indigo-50/80 text-indigo-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Mains' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-700'
            }`}>
              <BookOpen className="w-5 h-5" />
            </div>
            <span>Mains (GS 1–4 & Essay)</span>
          </button>

          {/* Button 3: Optional Subjects (UPSC Only) */}
          {examId === 'UPSC_CSE' && (
          <button
            type="button"
            onClick={() => handleSelectCategory('Optional')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Optional'
                ? 'border-purple-600 bg-purple-50/80 text-purple-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Optional' ? 'bg-purple-600 text-white' : 'bg-purple-100 text-purple-700'
            }`}>
              <GraduationCap className="w-5 h-5" />
            </div>
            <span>Optional Subjects</span>
          </button>
          )}

          {/* Button 4: Languages */}
          <button
            type="button"
            onClick={() => handleSelectCategory('Languages')}
            className={`p-4 rounded-2xl border-2 font-bold text-xs sm:text-sm flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
              activeCategory === 'Languages'
                ? 'border-emerald-600 bg-emerald-50/80 text-emerald-700 shadow-md scale-[1.02]'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              activeCategory === 'Languages' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-700'
            }`}>
              <LanguagesIcon className="w-5 h-5" />
            </div>
            <span>Languages & Literature</span>
          </button>
        </div>

        {/* PRELIMS SUB-SELECTION: ASKS GS OR CSAT */}
        {activeCategory === 'Prelims' && (
          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
            <span className="text-xs font-bold text-[#0052CC] uppercase tracking-wide">
              Select Prelims Paper Stream:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectPrelimsSubtype('GS')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  prelimsType === 'GS'
                    ? 'bg-[#0052CC] text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                GS (General Studies Paper 1)
              </button>

              <button
                type="button"
                onClick={() => handleSelectPrelimsSubtype('CSAT')}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  prelimsType === 'CSAT'
                    ? 'bg-[#0052CC] text-white shadow-2xs'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                CSAT (Civil Services Aptitude Test Paper 2)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: TAXONOMY SELECTORS (PAPER, SUBJECT, TOPIC, YEAR) WITH DYNAMIC ADD & DELETE */}
      <div className="p-6 bg-white border border-slate-200/90 rounded-3xl shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <span>3. Paper, Subject, Topic & Year Management (Add / Delete / Select)</span>
          </h2>
          <span className="text-[11px] text-slate-400">
            Active: <strong>{activeCategory} {activeCategory === 'Prelims' ? `(${prelimsType})` : ''}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* CONTROL A: PAPER SELECTOR + ADD/DELETE */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Paper</label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddPaper}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  title="Add new paper"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePaper(selectedPaper)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  title="Delete current paper"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedPaper}
              onChange={(e) => setSelectedPaper(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
            >
              {getActivePapers().map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* CONTROL B: SUBJECT SELECTOR + ADD/DELETE */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Subject</label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddSubject}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  title="Add new subject"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSubject(selectedSubject)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  title="Delete current subject"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                const topics = taxonomy.topicsBySubject[e.target.value] || [];
                setSelectedTopic(topics[0] || 'General Syllabus Topic');
              }}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
            >
              {getActiveSubjects().map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* CONTROL C: TOPIC SELECTOR + ADD/DELETE */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Topic</label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddTopic}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  title="Add new topic"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTopic(selectedTopic)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  title="Delete current topic"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-semibold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
            >
              {getActiveTopics().map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* CONTROL D: YEAR SELECTOR + ADD/DELETE */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-700 uppercase">Select Year</label>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleAddYear}
                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                  title="Add examination year"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteYear(selectedYear)}
                  className="p-1 text-slate-400 hover:text-rose-600 rounded"
                  title="Delete examination year"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-slate-50 font-bold text-xs text-slate-800 outline-none focus:border-[#0052CC]"
            >
              {taxonomy.years.map((y) => (
                <option key={y} value={y}>
                  UPSC CSE {y}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* SECTION 4: THE 4-SIDES CURVED RECTANGULAR BOX (QUESTION UPLOAD) */}
      <div className="rounded-3xl border-2 border-slate-300/90 bg-white shadow-[0_12px_32px_-8px_rgba(0,0,0,0.08)] overflow-hidden transition-all">
        {/* Header Strip of the Curved Box */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-5 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Edit3 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-wide">
                {editingId ? 'Edit Archived PYQ Question' : `Compose & Upload ${activeCategory} PYQ Question`}
              </h2>
              <p className="text-[11px] text-slate-300">
                {activeCategory === 'Prelims'
                  ? `Prelims MCQ Structure (Heading, Question, 4 Options, Correct Key, Explanation)`
                  : `${activeCategory} Structure (Heading, Question, Marks, Words, Model Answer)`}
              </p>
            </div>
          </div>

          {/* Active Metadata Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-xl bg-white/10 border border-white/20 text-xs font-mono font-bold text-amber-300">
              Year: {selectedYear}
            </span>
            <span className="px-3 py-1 rounded-xl bg-blue-500/20 border border-blue-400/40 text-xs font-mono font-bold text-blue-300">
              {activeCategory} {activeCategory === 'Prelims' ? `(${prelimsType})` : ''}
            </span>
            <span className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono font-bold text-emerald-300">
              {selectedSubject}
            </span>
          </div>
        </div>

        {/* The Form Inside the Rectangular Box */}
        <form onSubmit={handleSaveQuestion} className="p-6 sm:p-8 space-y-5">
          {/* A. TEXT BOX HEADING */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Question Heading / Title Reference
            </label>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder={`e.g. UPSC CSE ${selectedYear} ${activeCategory} · ${selectedSubject} (Question #)`}
              className="w-full px-4 py-2.5 border border-slate-300 rounded-xl bg-slate-50 focus:bg-white focus:border-[#0052CC] font-bold text-xs sm:text-sm text-slate-900 outline-none shadow-2xs transition-all"
            />
          </div>

          {/* B. MAIN QUESTION TEXT BOX */}
          <div>
            <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
              Question Prompt / Problem Text *
            </label>
            <textarea
              required
              rows={4}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter the official question text here (including numbered statements, pairs, or problem constraints)..."
              className="w-full p-4 border border-slate-300 rounded-2xl bg-white text-xs sm:text-sm text-slate-800 leading-relaxed outline-none focus:border-[#0052CC] shadow-inner font-sans"
            />
          </div>

          {/* PRELIMS SPECIFIC: 4 OPTIONAL BOXES, CORRECT ANSWER, EXPLANATION */}
          {activeCategory === 'Prelims' && (
            <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#0052CC]" />
                <h3 className="text-xs font-bold text-[#0052CC] uppercase tracking-wider">
                  Prelims MCQ Options & Solution Key
                </h3>
              </div>

              {/* 4 Optional Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Option [A] *</label>
                  <input
                    type="text"
                    required
                    value={optA}
                    onChange={(e) => setOptA(e.target.value)}
                    placeholder="Enter Option A text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs text-slate-800 outline-none focus:border-[#0052CC]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Option [B] *</label>
                  <input
                    type="text"
                    required
                    value={optB}
                    onChange={(e) => setOptB(e.target.value)}
                    placeholder="Enter Option B text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs text-slate-800 outline-none focus:border-[#0052CC]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Option [C] *</label>
                  <input
                    type="text"
                    required
                    value={optC}
                    onChange={(e) => setOptC(e.target.value)}
                    placeholder="Enter Option C text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs text-slate-800 outline-none focus:border-[#0052CC]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Option [D] *</label>
                  <input
                    type="text"
                    required
                    value={optD}
                    onChange={(e) => setOptD(e.target.value)}
                    placeholder="Enter Option D text"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs text-slate-800 outline-none focus:border-[#0052CC]"
                  />
                </div>
              </div>

              {/* Correct Answer Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Correct Option Key *
                  </label>
                  <select
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value as any)}
                    className="w-full px-3 py-2 border border-blue-300 rounded-xl bg-white font-bold text-xs text-blue-900 outline-none focus:border-[#0052CC]"
                  >
                    <option value="A">Option [A]</option>
                    <option value="B">Option [B]</option>
                    <option value="C">Option [C]</option>
                    <option value="D">Option [D]</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Official Explanation & Concept Elimination *
                  </label>
                  <textarea
                    rows={2}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Explain why the option is correct, reference statutory/constitutional provisions, and note historical UPSC trends..."
                    className="w-full p-2.5 border border-slate-300 rounded-xl bg-white text-xs outline-none focus:border-[#0052CC]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* MAINS / OPTIONAL / LANGUAGES STRUCTURE: MARKS, WORDS, MODEL ANSWER */}
          {activeCategory !== 'Prelims' && (
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    {activeCategory} Question Attributes & Model Answer
                  </h3>
                </div>
                <span className="text-[10px] text-slate-300">
                  UPSC Standard Marking & Word Limits
                </span>
              </div>

              {/* Marks & Word Limit */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-200 mb-1">Marks</label>
                  <select
                    value={marks}
                    onChange={(e) => setMarks(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-800 text-white text-xs outline-none focus:border-amber-400 font-bold"
                  >
                    <option value={10}>10 Marks</option>
                    <option value={15}>15 Marks</option>
                    <option value={20}>20 Marks</option>
                    <option value={25}>25 Marks</option>
                    <option value={125}>125 Marks (Essay)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-200 mb-1">Word Limit</label>
                  <select
                    value={wordLimit}
                    onChange={(e) => setWordLimit(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-700 rounded-xl bg-slate-800 text-white text-xs outline-none focus:border-amber-400 font-bold"
                  >
                    <option value={150}>150 Words</option>
                    <option value={250}>250 Words</option>
                    <option value={300}>300 Words</option>
                    <option value={1000}>1000 Words (Essay)</option>
                    <option value={1200}>1200 Words (Essay)</option>
                  </select>
                </div>
              </div>

              {/* Model Answer (English) */}
              <div>
                <label className="block text-[11px] font-bold text-amber-300 mb-1">
                  Model Answer / Comprehensive Synopsis (English - Optional)
                </label>
                <textarea
                  rows={6}
                  value={modelAnswerEnglish}
                  onChange={(e) => setModelAnswerEnglish(e.target.value)}
                  placeholder="Optional: Provide structured answer (Introduction -> Body dimensions -> Conclusion). You can also leave blank and add model answer later via Edit."
                  className="w-full p-3.5 border border-slate-700 rounded-xl bg-white/10 text-white placeholder-slate-400 text-xs font-serif leading-relaxed outline-none focus:border-amber-400"
                />
              </div>

              {/* Multilingual Solutions (Telugu & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-700/80">
                <div>
                  <label className="block text-[10px] font-bold text-slate-300 mb-1">
                    Telugu Model Answer (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={modelAnswerTelugu}
                    onChange={(e) => setModelAnswerTelugu(e.target.value)}
                    placeholder="తెలుగు వివరణ లేదా సమాధాన సారాంశం..."
                    className="w-full p-2.5 border border-slate-700 rounded-lg bg-white/5 text-white placeholder-slate-500 text-xs outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 mb-1">
                    Hindi Model Answer (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={modelAnswerHindi}
                    onChange={(e) => setModelAnswerHindi(e.target.value)}
                    placeholder="हिंदी मॉडल उत्तर या मुख्य बिंदु..."
                    className="w-full p-2.5 border border-slate-700 rounded-lg bg-white/5 text-white placeholder-slate-500 text-xs outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
            {editingId && (
              <button
                type="button"
                onClick={handleClearForm}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Cancel Edit
              </button>
            )}

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0040A8] disabled:opacity-60 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Check className="w-4 h-4" />
              <span>
                {isSaving
                  ? 'Saving Question...'
                  : editingId
                    ? 'Update PYQ Question'
                    : `Save Question to ${activeCategory} (${selectedYear})`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* SECTION 5: ARCHIVED QUESTIONS LIST WITH FILTER, SEARCH, EDIT & DELETE */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#0052CC]" />
              <span>Archived PYQ Questions</span>
            </h2>
            <p className="text-xs text-slate-500">
              Browse, search, edit, or delete questions available in student practice banks.
            </p>
          </div>

          {/* Filters & Scope */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setListFilterScope('category-year')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  listFilterScope === 'category-year'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {activeCategory} {selectedYear} ({displayedQuestions.length})
              </button>
              <button
                type="button"
                onClick={() => setListFilterScope('all')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  listFilterScope === 'all'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All Archive ({pyqs.length})
              </button>
            </div>

            {/* Quick Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search questions..."
                className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl outline-none focus:border-[#0052CC] w-48 sm:w-56"
              />
            </div>

            {pyqs.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Clear all ${pyqs.length} PYQ questions from the archive?`)) {
                    adminService.clearAllPYQs();
                    setPyqs([]);
                    setToastMessage('All PYQ questions cleared from bank.');
                    setTimeout(() => setToastMessage(null), 3000);
                  }
                }}
                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                title="Remove all PYQ questions from archive"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>

        {/* Questions Cards Grid */}
        {displayedQuestions.length === 0 ? (
          <div className="p-12 text-center bg-white border border-dashed border-slate-300 rounded-3xl space-y-3">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-xs text-slate-500 font-medium">
              No questions found for {activeCategory} {listFilterScope === 'category-year' ? `(${selectedYear})` : ''}.
            </p>
            <p className="text-[11px] text-slate-400">
              Use the rectangular box above to upload and save PYQs for this category.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayedQuestions.map((q) => {
              const isPrelimsQ = (q.category || q.examType) === 'Prelims';
              return (
                <div
                  key={q.id}
                  className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:shadow-sm transition-all space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                        {q.examId === 'APPSC_GROUP_1' ? 'APPSC' : q.examId === 'TGPSC_GROUP_1' ? 'TGPSC' : 'UPSC'} {q.year} · {q.category || q.examType}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {q.paper}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {q.subject}
                      </span>
                      <span className="text-xs text-slate-400 font-medium truncate max-w-xs">
                        {q.topic}
                      </span>
                    </div>

                    {/* Actions: Edit, Delete */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleEditQuestion(q)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                        title="Load question into editor to modify"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Heading & Question Text */}
                  <div>
                    {q.heading && (
                      <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide mb-1 font-mono">
                        {q.heading}
                      </h4>
                    )}
                    <p className="text-xs sm:text-sm font-semibold text-slate-900 leading-relaxed whitespace-pre-line">
                      {q.questionText}
                    </p>
                  </div>

                  {/* Prelims 4 Options View */}
                  {isPrelimsQ && q.options && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                      {q.options.map((opt, i) => {
                        const isCorrect = q.correctOptionIndex === i || q.correctAnswer === ['A', 'B', 'C', 'D'][i];
                        return (
                          <div
                            key={i}
                            className={`p-2 rounded-xl border ${
                              isCorrect
                                ? 'border-emerald-300 bg-emerald-50/80 font-bold text-emerald-900'
                                : 'border-slate-200 bg-[#FAFBFD] text-slate-700'
                            }`}
                          >
                            <span className="font-bold mr-1.5">{String.fromCharCode(65 + i)}.</span>
                            {opt}
                            {isCorrect && (
                              <span className="ml-2 text-[10px] text-emerald-700 font-black">✓ Correct Key</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Prelims Explanation View */}
                  {isPrelimsQ && q.explanation && (
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                      <strong className="text-slate-800 block mb-0.5">Explanation:</strong>
                      {q.explanation}
                    </div>
                  )}

                  {/* Mains / Optional / Language Model Answer View */}
                  {!isPrelimsQ && (
                    <div className="p-3.5 rounded-xl bg-slate-900 text-slate-200 text-xs space-y-1.5 font-serif">
                      <div className="flex items-center justify-between text-amber-300 font-sans font-bold text-[11px]">
                        <span>Model Solution Framework</span>
                        <span>{q.marks || 15} Marks · {q.wordLimit || 250} Words</span>
                      </div>
                      <p className="leading-relaxed line-clamp-3">
                        {q.modelAnswerEnglish || q.modelAnswerTelugu || q.modelAnswerHindi || 'No model answer added yet (click Edit to add).'}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
