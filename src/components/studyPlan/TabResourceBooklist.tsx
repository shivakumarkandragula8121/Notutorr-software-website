import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Search,
  CheckCircle2,
  Circle,
  ExternalLink,
  Bookmark,
  Sparkles,
  Download,
  Layers,
  Filter,
  Check,
} from 'lucide-react';

export interface BookResource {
  id: string;
  title: string;
  author: string;
  paper: 'GS-1' | 'GS-2' | 'GS-3' | 'GS-4' | 'Prelims' | 'Value-Add';
  category: string;
  priority: 'Essential Must-Read' | 'Reference & Deep Dive' | 'Official Report';
  editions: string;
  description: string;
  pages: number;
  digitalNotesAvailable?: boolean;
}

const MASTER_BOOKLIST: BookResource[] = [
  // GS-1
  {
    id: 'bk-lax-pol',
    title: 'Indian Polity (7th Edition)',
    author: 'M. Laxmikanth',
    paper: 'GS-2',
    category: 'Polity & Constitution',
    priority: 'Essential Must-Read',
    editions: '7th Latest Revised Edition',
    description: 'The definitive bible for UPSC Prelims & Mains Indian Constitution, political system, and statutory bodies.',
    pages: 890,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-spectrum',
    title: 'A Brief History of Modern India',
    author: 'Rajiv Ahir (Spectrum)',
    paper: 'GS-1',
    category: 'Modern History',
    priority: 'Essential Must-Read',
    editions: 'Latest 2024-2025 Edition',
    description: 'Concise, high-yield chapter summaries and chronological tables covering 1757 to 1947.',
    pages: 650,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-gcleong',
    title: 'Certificate Physical and Human Geography',
    author: 'G.C. Leong',
    paper: 'GS-1',
    category: 'Geography',
    priority: 'Essential Must-Read',
    editions: 'Oxford University Press Edition',
    description: 'Crucial for climatic zones, geomorphology, ocean currents, and weathering processes for Prelims.',
    pages: 310,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-ncert-geo',
    title: 'NCERT Class 11: Fundamentals of Physical Geography',
    author: 'NCERT Textbook Bureau',
    paper: 'GS-1',
    category: 'Physical Geography',
    priority: 'Essential Must-Read',
    editions: 'Rationalised Edition',
    description: 'Foundational concepts of lithosphere, atmosphere, hydrosphere, and seismic activity.',
    pages: 145,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-nitin-art',
    title: 'Indian Art and Culture',
    author: 'Nitin Singhania',
    paper: 'GS-1',
    category: 'Art & Culture',
    priority: 'Essential Must-Read',
    editions: '4th Edition',
    description: 'Temple architecture, classical dances, music traditions, handicrafts, and UNESCO Heritage sites.',
    pages: 580,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-rs-sharma',
    title: 'India’s Ancient Past',
    author: 'R.S. Sharma (Old NCERT)',
    paper: 'GS-1',
    category: 'Ancient History',
    priority: 'Reference & Deep Dive',
    editions: 'Oxford India Paperbacks',
    description: 'Harappan civilization, Vedic society, Mauryan & Gupta statecraft, and religious movements.',
    pages: 380,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-satish-chandra',
    title: 'History of Medieval India (800-1700)',
    author: 'Satish Chandra',
    paper: 'GS-1',
    category: 'Medieval History',
    priority: 'Reference & Deep Dive',
    editions: 'Orient Blackswan',
    description: 'Delhi Sultanate, Mughal agrarian systems, Mansabdari system, and Vijayanagara empire.',
    pages: 420,
    digitalNotesAvailable: true,
  },
  // GS-2
  {
    id: 'bk-bare-act',
    title: 'The Constitution of India (Bare Act)',
    author: 'Dr. P.K. Agrawal / P.M. Bakshi',
    paper: 'GS-2',
    category: 'Constitutional Articles',
    priority: 'Essential Must-Read',
    editions: 'Pocket / Complete Text',
    description: 'Verbatim articles, schedules, constitutional amendments, and landmark Supreme Court citations.',
    pages: 280,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-gov-lax',
    title: 'Governance in India',
    author: 'M. Laxmikanth',
    paper: 'GS-2',
    category: 'Governance & Public Policy',
    priority: 'Reference & Deep Dive',
    editions: '3rd Edition',
    description: 'Citizen Charters, RTI Act, Lokpal, Civil Services reforms, and e-governance initiatives.',
    pages: 360,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-2nd-arc',
    title: '2nd Administrative Reforms Commission (ARC) Summary',
    author: 'Government of India',
    paper: 'GS-2',
    category: 'Official Reports',
    priority: 'Official Report',
    editions: 'Reports 1, 4, 6, 10, 12',
    description: 'Golden repository of quotes and recommendations for Ethics (GS-4) and Governance (GS-2) Mains answers.',
    pages: 190,
    digitalNotesAvailable: true,
  },
  // GS-3
  {
    id: 'bk-ramesh-singh',
    title: 'Indian Economy for Civil Services',
    author: 'Ramesh Singh / Nitin Singhania',
    paper: 'GS-3',
    category: 'Indian Economy',
    priority: 'Essential Must-Read',
    editions: '15th Edition',
    description: 'Macroeconomic indicators, fiscal policy, monetary policy, banking, inflation, and external sector.',
    pages: 740,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-eco-survey',
    title: 'Economic Survey 2026-2027 & Union Budget',
    author: 'Ministry of Finance, GoI',
    paper: 'GS-3',
    category: 'Official Reports',
    priority: 'Official Report',
    editions: 'Volume I & II Summary',
    description: 'Direct source of 15-20 Prelims questions and essential data for GS-3 Mains answer writing.',
    pages: 220,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-pmf-env',
    title: 'Environment & Ecology',
    author: 'PMF IAS / Shankar IAS',
    paper: 'GS-3',
    category: 'Environment',
    priority: 'Essential Must-Read',
    editions: '2025-2026 Edition',
    description: 'Biodiversity, IUCN conservation statuses, climate agreements (COP), and national parks mapping.',
    pages: 490,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-internal-sec',
    title: 'Challenges to Internal Security of India',
    author: 'Ashok Kumar, IPS & Vipul Anekant',
    paper: 'GS-3',
    category: 'Internal Security',
    priority: 'Essential Must-Read',
    editions: '5th Edition McGraw Hill',
    description: 'Border management, cyber terrorism, left-wing extremism, and money laundering counter-strategies.',
    pages: 290,
    digitalNotesAvailable: true,
  },
  // GS-4
  {
    id: 'bk-lexicon',
    title: 'Lexicon for Ethics, Integrity & Aptitude',
    author: 'Chronicle Editorial Board',
    paper: 'GS-4',
    category: 'Ethics & Case Studies',
    priority: 'Essential Must-Read',
    editions: 'Latest Revised Edition',
    description: 'Clear definitions of moral philosophy, emotional intelligence, attitude, and ethical case frameworks.',
    pages: 350,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-subba-rao',
    title: 'Ethics, Integrity and Aptitude',
    author: 'G. Subba Rao & P.N. Roy Chowdhury',
    paper: 'GS-4',
    category: 'Applied Ethics',
    priority: 'Reference & Deep Dive',
    editions: 'Access Publishing',
    description: 'Philosophical thinkers, Western vs Indian moral traditions, and bureaucratic case analysis.',
    pages: 410,
    digitalNotesAvailable: true,
  },
  // Prelims & Value-Add
  {
    id: 'bk-csat',
    title: 'CSAT Paper-II Analytical & Quantitative Manual',
    author: 'Arihant / McGraw Hill',
    paper: 'Prelims',
    category: 'CSAT Aptitude',
    priority: 'Essential Must-Read',
    editions: 'Comprehensive Edition',
    description: 'Reading comprehension logic, number systems, permutations, data interpretation, and practice sets.',
    pages: 520,
    digitalNotesAvailable: true,
  },
  {
    id: 'bk-yojana-kurukshetra',
    title: 'Yojana & Kurukshetra Monthly Compendiums',
    author: 'Publications Division, GoI',
    paper: 'Value-Add',
    category: 'Development Journalism',
    priority: 'Official Report',
    editions: 'Monthly Recurring',
    description: 'Government schemes, rural development, women empowerment, and sustainable infrastructure.',
    pages: 96,
    digitalNotesAvailable: true,
  },
];

const STORAGE_KEY_BOOKLIST_STATUS = 'notutorr_study_booklist_status';

export const TabResourceBooklist: React.FC = () => {
  const [selectedPaper, setSelectedPaper] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [bookStatuses, setBookStatuses] = useState<Record<string, 'todo' | 'reading' | 'completed' | 'mastered'>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BOOKLIST_STATUS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      'bk-lax-pol': 'reading',
      'bk-spectrum': 'completed',
      'bk-gcleong': 'mastered',
      'bk-bare-act': 'reading',
      'bk-ramesh-singh': 'todo',
    };
  });

  const handleStatusChange = (bookId: string, status: 'todo' | 'reading' | 'completed' | 'mastered') => {
    const updated = { ...bookStatuses, [bookId]: status };
    setBookStatuses(updated);
    try {
      localStorage.setItem(STORAGE_KEY_BOOKLIST_STATUS, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const filteredBooks = MASTER_BOOKLIST.filter((bk) => {
    const matchesPaper = selectedPaper === 'all' || bk.paper === selectedPaper;
    const matchesPriority = selectedPriority === 'all' || bk.priority === selectedPriority;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      bk.title.toLowerCase().includes(q) ||
      bk.author.toLowerCase().includes(q) ||
      bk.category.toLowerCase().includes(q) ||
      bk.description.toLowerCase().includes(q);
    return matchesPaper && matchesPriority && matchesSearch;
  });

  const totalBooks = MASTER_BOOKLIST.length;
  const completedOrMastered = Object.values(bookStatuses).filter(
    (s) => s === 'completed' || s === 'mastered'
  ).length;
  const progressPercent = Math.round((completedOrMastered / totalBooks) * 100);

  return (
    <div className="space-y-6 select-text">
      {/* Header Summary & Metrics Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] tracking-tight">
            UPSC CSE Standard Booklist &amp; Primary Academic Resources
          </h2>
          <p className="text-xs text-[#64748B] mt-1">
            Authoritative, syllabus-mapped reference books, Bare Acts, NCERT foundations, and official government reports.
          </p>
        </div>

        {/* Reading Progress Indicator */}
        <div className="flex items-center gap-3 bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-2.5 rounded-xl shrink-0">
          <div className="text-right">
            <div className="text-[10px] text-[#64748B] uppercase font-bold tracking-wider">
              Library Coverage
            </div>
            <div className="text-xs font-bold text-[#0F172A]">
              {completedOrMastered} of {totalBooks} Books Mastered
            </div>
          </div>
          <div className="w-12 h-12 relative flex items-center justify-center">
            <svg className="w-11 h-11 transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-200"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-[#0F172A] transition-all duration-500 ease-out"
                strokeDasharray={`${progressPercent}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <span className="absolute text-[11px] font-bold text-[#0F172A]">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Paper Selector Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F1F5F9] rounded-lg">
          {[
            { id: 'all', label: 'All Papers' },
            { id: 'GS-1', label: 'GS-1' },
            { id: 'GS-2', label: 'GS-2' },
            { id: 'GS-3', label: 'GS-3' },
            { id: 'GS-4', label: 'GS-4' },
            { id: 'Prelims', label: 'Prelims CSAT' },
            { id: 'Value-Add', label: 'Value-Add' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedPaper(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer ${
                selectedPaper === tab.id
                  ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[220px]">
          <Search className="w-3.5 h-3.5 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search book or author..."
            className="w-full text-xs pl-8 pr-3 py-2 bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder-[#94A3B8] focus:outline-none focus:ring-1 focus:ring-[#0F172A]"
          />
        </div>
      </div>

      {/* Booklist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredBooks.map((book) => {
          const currentStatus = bookStatuses[book.id] || 'todo';

          return (
            <div
              key={book.id}
              className="bg-white rounded-xl border border-[#E2E8F0] p-4 flex flex-col justify-between hover:border-[#CBD5E1] transition-all shadow-2xs group"
            >
              <div className="space-y-2">
                {/* Paper Tag & Priority */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#0F172A] text-xs">
                      {book.paper}
                    </span>
                    <span className="text-[#94A3B8]">·</span>
                    <span className="text-[#64748B] text-xs font-medium">
                      {book.category}
                    </span>
                  </div>

                  <span
                    className={`text-[11px] font-semibold ${
                      book.priority === 'Essential Must-Read'
                        ? 'text-amber-700'
                        : book.priority === 'Official Report'
                        ? 'text-indigo-700'
                        : 'text-slate-600'
                    }`}
                  >
                    {book.priority}
                  </span>
                </div>

                {/* Title and Author */}
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A] leading-snug group-hover:text-blue-700 transition-colors">
                    {book.title}
                  </h3>
                  <div className="text-xs text-[#64748B] mt-0.5">
                    by <span className="font-medium text-[#334155]">{book.author}</span> • {book.editions}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-[#475569] leading-relaxed line-clamp-2">
                  {book.description}
                </p>
              </div>

              {/* Card Footer: Reading Status Selector & Metadata */}
              <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex items-center justify-between gap-3 text-xs">
                <div className="text-[11px] text-[#94A3B8] font-mono">
                  ~{book.pages} pages
                </div>

                {/* Status Toggle Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleStatusChange(book.id, 'todo')}
                    title="To Read"
                    className={`px-2 py-1 text-[11px] rounded transition-colors ${
                      currentStatus === 'todo'
                        ? 'bg-slate-100 text-[#0F172A] font-bold border border-slate-300'
                        : 'text-[#94A3B8] hover:text-[#475569]'
                    }`}
                  >
                    To Read
                  </button>
                  <button
                    onClick={() => handleStatusChange(book.id, 'reading')}
                    title="Reading In Progress"
                    className={`px-2 py-1 text-[11px] rounded transition-colors ${
                      currentStatus === 'reading'
                        ? 'bg-amber-50 text-amber-900 font-bold border border-amber-200'
                        : 'text-[#94A3B8] hover:text-[#475569]'
                    }`}
                  >
                    Reading
                  </button>
                  <button
                    onClick={() => handleStatusChange(book.id, 'mastered')}
                    title="Mastered & Revised 3x"
                    className={`px-2 py-1 text-[11px] rounded flex items-center gap-1 transition-colors ${
                      currentStatus === 'mastered' || currentStatus === 'completed'
                        ? 'bg-emerald-50 text-emerald-800 font-bold border border-emerald-300'
                        : 'text-[#94A3B8] hover:text-[#475569]'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    Mastered
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
