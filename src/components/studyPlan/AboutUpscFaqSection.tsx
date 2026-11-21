import React, { useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  Search,
  BookOpen,
  Shield,
  Layers,
  Award,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  X,
  FileText,
  Clock,
  AlertCircle,
} from 'lucide-react';

export interface UpscFaqItem {
  id: string;
  category: 'scheme' | 'eligibility' | 'prelims' | 'mains' | 'interview';
  categoryLabel: string;
  question: string;
  shortAnswer: string;
  detailedPoints: string[];
  officialNote?: string;
}

export const UPSC_EXAM_FAQS: UpscFaqItem[] = [
  {
    id: 'faq-stages-merit',
    category: 'scheme',
    categoryLabel: 'Exam Scheme & Marking',
    question: 'What are the three stages of the UPSC CSE, and how is final rank merit calculated?',
    shortAnswer:
      'The examination consists of (1) Preliminary Examination, (2) Mains Written Examination, and (3) Personality Test (Interview). Final rank merit is calculated strictly out of 2,025 marks.',
    detailedPoints: [
      'Preliminary Examination (400 Marks Total): Objective screening test. Marks obtained in Prelims are NOT counted toward final rank merit.',
      'Mains Written Examination (1,750 Marks): 9 descriptive written papers. 7 papers are counted for merit (Essay: 250m, GS 1 to 4: 1,000m, Optional Papers 1 & 2: 500m).',
      'Personality Test / Interview (275 Marks): Conducted by a UPSC board at Dholpur House, New Delhi.',
      'Total Merit Base: 1,750 (Mains) + 275 (Interview) = 2,025 Total Marks. All-India service allocations (IAS, IPS, IFS, IRS) are based on this final aggregate.',
    ],
    officialNote: 'Reference: UPSC CSE Official Gazette Notification, Section II, Scheme of Examination.',
  },
  {
    id: 'faq-age-attempts',
    category: 'eligibility',
    categoryLabel: 'Eligibility & Attempts',
    question: 'What are the age limits and permissible number of attempts for each category?',
    shortAnswer:
      'Candidates must be between 21 and 32 years of age as on August 1st of the examination year. Category-based relaxations apply for age and attempts.',
    detailedPoints: [
      'General & EWS: Age 21 to 32 years | Maximum 6 Attempts.',
      'OBC (Non-Creamy Layer): Age 21 to 35 years (+3 years relaxation) | Maximum 9 Attempts.',
      'SC / ST Candidates: Age 21 to 37 years (+5 years relaxation) | Unlimited attempts until upper age limit.',
      'PwBD (Persons with Benchmark Disabilities): Age 21 to 42 years (+10 years relaxation) | 9 attempts for Gen/OBC, Unlimited for SC/ST.',
      'Defence Services Personnel disabled in operations: Upper age limit relaxed up to 3 years.',
    ],
    officialNote: 'Candidate must have attained the age of 21 years and must not have attained the age of 32 years on the 1st of August of the exam year.',
  },
  {
    id: 'faq-attempt-definition',
    category: 'eligibility',
    categoryLabel: 'Eligibility & Attempts',
    question: 'What is officially counted as an "Attempt" in the Civil Services Examination?',
    shortAnswer:
      'Merely filling out the online application form does NOT count as an attempt. An attempt is counted only if you sit for at least one paper in Prelims.',
    detailedPoints: [
      'If you apply online but do not appear at the examination venue on Prelims day, zero attempts are deducted.',
      'If you appear in either Paper I (General Studies) or Paper II (CSAT), it is legally registered as one official attempt.',
      'Even if a candidate is disqualified, expelled, or submits a blank OMR sheet, the attempt is officially counted.',
      'Appearing in the Mains exam or Interview does not consume an extra attempt beyond the one registered in Prelims for that year.',
    ],
    officialNote: 'Rule 4 of UPSC CSE Rules: An attempt at a Preliminary Examination shall be deemed to be an attempt at the Civil Services Examination.',
  },
  {
    id: 'faq-negative-marking',
    category: 'prelims',
    categoryLabel: 'Prelims & CSAT',
    question: 'How does negative marking work in Prelims Paper 1 and CSAT Paper 2?',
    shortAnswer:
      'Exactly one-third (33.33%) of the marks assigned to that question are deducted as a penalty for every incorrect response on the OMR sheet.',
    detailedPoints: [
      'General Studies Paper 1: 100 questions carrying 2 marks each (Total 200 marks). Penalty for wrong answer: -0.66 marks.',
      'CSAT Paper 2: 80 questions carrying 2.5 marks each (Total 200 marks). Penalty for wrong answer: -0.83 marks.',
      'Unanswered Questions: If a question is left blank, zero marks are deducted.',
      'Multiple Bubbles: If a candidate marks more than one bubble for a question, it is treated as a wrong answer even if one option is correct.',
    ],
    officialNote: 'Candidates should note that there will be penalty (Negative Marking) for wrong answers marked by a candidate in the Objective Type Question Papers.',
  },
  {
    id: 'faq-csat-qualifying',
    category: 'prelims',
    categoryLabel: 'Prelims & CSAT',
    question: 'What are the qualifying criteria for CSAT Paper 2? Do high marks help my rank?',
    shortAnswer:
      'CSAT Paper 2 is strictly qualifying in nature. You need a minimum of 33% (66.67 marks out of 200) to pass.',
    detailedPoints: [
      'You must achieve at least 66.67 marks out of 200 (equivalent to net 27 correct questions out of 80 after negative marking).',
      'If a candidate scores below 33% in CSAT, their GS Paper 1 will NOT be evaluated, resulting in disqualification from Prelims.',
      'Scoring 150+ marks in CSAT grants zero rank advantage over someone scoring 67 marks; only GS Paper 1 score determines Prelims cut-off ranking.',
      'Recent trends (2021-2024) have shown significantly elevated difficulty in CSAT quant and reasoning, making dedicated practice essential.',
    ],
    officialNote: 'The Commission will draw a list of candidates to be qualified for Mains based on the criterion of minimum qualifying marks of 33% in General Studies Paper-II.',
  },
  {
    id: 'faq-qualifying-languages',
    category: 'mains',
    categoryLabel: 'Mains & Optional',
    question: 'Are Paper A (Indian Language) and Paper B (English) counted in Mains merit?',
    shortAnswer:
      'No. Both Paper A and Paper B are qualifying papers of 300 marks each, requiring a minimum of 25% (75 marks) to pass.',
    detailedPoints: [
      'Paper A: Choice of any one language included in the 8th Schedule of the Constitution (300 Marks).',
      'Paper B: English language reading comprehension, précis, vocabulary, and short essay (300 Marks).',
      'Minimum qualifying threshold for both papers is 25% (75 marks out of 300).',
      'Crucial Warning: If an aspirant fails to achieve 75 marks in either language paper, their remaining 7 merit papers (Essay, GS 1-4, Optional 1-2) will NOT be evaluated at all.',
      'Candidates hailing from North-Eastern states (Arunachal Pradesh, Manipur, Meghalaya, Mizoram, Nagaland, Sikkim) are exempt from Paper A.',
    ],
    officialNote: 'The papers on Indian Languages and English (Paper A and Paper B) will be of Matriculation or equivalent standard and will be of qualifying nature only.',
  },
  {
    id: 'faq-optional-selection',
    category: 'mains',
    categoryLabel: 'Mains & Optional',
    question: 'How should an aspirant select their Optional Subject for Mains (500 Marks)?',
    shortAnswer:
      'Selection should be guided by intellectual interest, syllabus overlap with GS, availability of test series and standard study material, and past scoring trends.',
    detailedPoints: [
      'Weightage: Optional comprises two papers (Paper 1 & Paper 2) of 250 marks each, totaling 500 marks (nearly 25% of total written marks).',
      'Syllabus Overlap: PSIR overlaps heavily with GS-2 (Polity & IR) and Essay; Geography overlaps with GS-1 & GS-3; Sociology overlaps with GS-1 Society and Essay.',
      'Evaluation Comfort: You will need to spend 350-400 study hours reading and revising this subject; choose a subject you enjoy reading deeply.',
      'Educational Background: You do NOT have to choose your college graduation degree subject. Over 65% of selected candidates choose a different optional subject.',
    ],
    officialNote: 'Candidates may choose any one of the 26 optional subjects or 23 literature options listed in the official notification.',
  },
  {
    id: 'faq-final-year-eligibility',
    category: 'eligibility',
    categoryLabel: 'Eligibility & Attempts',
    question: 'Can final-year college graduation students apply and appear for UPSC CSE?',
    shortAnswer:
      'Yes! Final year bachelor degree students can appear for the Preliminary Examination.',
    detailedPoints: [
      'Students in their final semester or final year of graduation can fill out the Prelims online application form.',
      'Condition: You must provide documentary proof (provisional certificate or marksheet) of having successfully graduated before the closing date of the Detailed Application Form 1 (DAF-1) for Mains.',
      'If you clear Prelims but fail your final college semester exams, your candidature will be cancelled.',
    ],
    officialNote: 'Candidates who have appeared at a qualifying examination the passing of which would render them educationally qualified for the Commission’s examination but have not been informed of the result are eligible.',
  },
  {
    id: 'faq-daf-role',
    category: 'interview',
    categoryLabel: 'Interview & DAF',
    question: 'What is the Detailed Application Form (DAF) and what role does it play in the Interview?',
    shortAnswer:
      'The DAF is your comprehensive personal profile submitted to UPSC. Over 70% to 80% of Interview board questions are curated directly from it.',
    detailedPoints: [
      'DAF-1: Filled immediately after qualifying Prelims. Includes academic transcripts, parents’ occupation, permanent address, and optional subject confirmation.',
      'DAF-2: Filled after qualifying Mains written exam. Includes Service Preferences (IAS, IPS, IFS, IRS, etc.), Cadre/State preferences, and Extracurricular Hobbies.',
      'Interview Question Generation: The 5-member UPSC board uses your DAF copy as their primary reference to test your background, self-awareness, leadership, and hobbies.',
      'Honesty is Paramount: Never fabricate hobbies or achievements; board members are veteran domain experts who verify every claim with incisive cross-questioning.',
    ],
    officialNote: 'The DAF constitutes the biographical record of the candidate placed before the Personality Test Board.',
  },
  {
    id: 'faq-cadre-allocation',
    category: 'interview',
    categoryLabel: 'Interview & DAF',
    question: 'How does the 2017 Zonal Cadre Allocation Policy work for IAS and IPS officers?',
    shortAnswer:
      'States are divided into 5 geographic zones. Candidates prioritize zones first and state cadres within each zone in DAF-2.',
    detailedPoints: [
      'Zone I (North): AGMUT, Himachal Pradesh, Punjab, Rajasthan, Haryana, Uttarakhand.',
      'Zone II (Central-East): Uttar Pradesh, Bihar, Jharkhand, Odisha.',
      'Zone III (West-Central): Gujarat, Maharashtra, Madhya Pradesh, Chhattisgarh.',
      'Zone IV (East-North East): West Bengal, Sikkim, Assam-Meghalaya, Manipur, Tripura, Nagaland.',
      'Zone V (South): Andhra Pradesh, Karnataka, Kerala, Tamil Nadu, Telangana.',
      'Allocation Rule: Candidates choose their Home State preference first; if home vacancies are filled, candidates are allocated sequentially across their ranked Zones.',
    ],
    officialNote: 'Cadre Allocation Policy (2017) issued by Department of Personnel & Training (DoPT), Government of India.',
  },
  {
    id: 'faq-language-medium',
    category: 'mains',
    categoryLabel: 'Mains & Optional',
    question: 'Can I write the Mains exam in an Indian regional language if my degree was in English?',
    shortAnswer:
      'Yes, absolutely. UPSC gives candidates complete freedom to choose their examination medium regardless of university medium.',
    detailedPoints: [
      'You can choose to write the Mains descriptive papers in English, Hindi, or any of the 22 scheduled Indian languages (Tamil, Telugu, Bengali, Kannada, Marathi, Urdu, etc.).',
      'Dual Medium Flexibility: You can write the General Studies papers (GS 1 to 4) in one language (e.g. English) and your Optional subject in another language (e.g. Hindi or Literature).',
      'The interview board can also be attended in the language of your choice with a certified UPSC translator provided.',
    ],
    officialNote: 'Candidates have the option to answer all the question papers, except the Qualifying Language papers, in any one of the languages included in the Eighth Schedule to the Constitution of India or in English.',
  },
  {
    id: 'faq-physical-standards',
    category: 'eligibility',
    categoryLabel: 'Eligibility & Attempts',
    question: 'Are there minimum physical fitness or height requirements for IAS, IPS, and IFS?',
    shortAnswer:
      'Non-uniform services (IAS, IFS, IRS, IA&AS) have no height or chest requirements. Uniform services (IPS, DANIPS, RPF) have strict physical standards.',
    detailedPoints: [
      'For IAS, IFS, IRS: Only general medical fitness, sound health, and normal organ function are verified at a government hospital in New Delhi post-interview.',
      'For IPS (Indian Police Service) & DANIPS:',
      '• Height: Minimum 165 cm for Male candidates (160 cm for ST/Gorkhas/Assamese), Minimum 150 cm for Female candidates (145 cm for ST).',
      '• Chest Expansion: Minimum 84 cm for Men with 5 cm expansion; 79 cm for Women with 5 cm expansion.',
      '• Vision Requirements: 6/6 or 6/9 in better eye, 6/12 in worse eye (corrective lenses/glasses permitted; color blindness restrictions apply for IPS).',
    ],
    officialNote: 'Regulations Relating to Physical Examination of Candidates, Appendix III of the Civil Services Examination Rules.',
  },
];

export const AboutUpscFaqSection: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-stages-merit', 'faq-age-attempts']);
  const [selectedModalFaq, setSelectedModalFaq] = useState<UpscFaqItem | null>(null);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExpandAll = () => {
    setOpenFaqIds(UPSC_EXAM_FAQS.map((f) => f.id));
  };

  const handleCollapseAll = () => {
    setOpenFaqIds([]);
  };

  const filteredFaqs = UPSC_EXAM_FAQS.filter((faq) => {
    const matchesCategory = selectedCategory === 'all' || faq.category === selectedCategory;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      faq.question.toLowerCase().includes(q) ||
      faq.shortAnswer.toLowerCase().includes(q) ||
      faq.detailedPoints.some((p) => p.toLowerCase().includes(q)) ||
      faq.categoryLabel.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full bg-white rounded-[24px] border border-[#E8EBF0] p-6 sm:p-8 space-y-6 shadow-[0_4px_24px_rgba(37,122,243,0.04)]">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#F0F1F4] pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7EFFC] text-[#257AF3] text-[11px] font-bold tracking-wide uppercase mb-2 border border-[#257AF3]/20">
            <HelpCircle className="w-3.5 h-3.5 text-[#257AF3]" />
            <span>Official Examination FAQs &amp; Knowledge Base</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#191919] tracking-tight">
            Frequently Asked Questions — UPSC CSE
          </h2>
          <p className="text-xs sm:text-sm text-[#858A91] mt-1 max-w-2xl leading-relaxed">
            Instant authoritative answers regarding eligibility, examination structure, negative marking, language rules, optional selection, and interview protocols.
          </p>
        </div>

        {/* Global Controls: Expand / Collapse All */}
        <div className="flex items-center gap-2 self-start md:self-center shrink-0">
          <button
            onClick={handleExpandAll}
            className="px-3.5 py-1.5 rounded-xl border border-[#E8EBF0] bg-white hover:bg-[#FAFCFF] text-xs font-semibold text-[#858A91] hover:text-[#191919] transition-all cursor-pointer shadow-2xs"
          >
            Expand All
          </button>
          <button
            onClick={handleCollapseAll}
            className="px-3.5 py-1.5 rounded-xl border border-[#E8EBF0] bg-white hover:bg-[#FAFCFF] text-xs font-semibold text-[#858A91] hover:text-[#191919] transition-all cursor-pointer shadow-2xs"
          >
            Collapse All
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F0F1F4] rounded-[16px] border border-[#E8EBF0]">
          {[
            { id: 'all', label: 'All Questions' },
            { id: 'scheme', label: 'Scheme & Marking' },
            { id: 'eligibility', label: 'Eligibility & Attempts' },
            { id: 'prelims', label: 'Prelims & CSAT' },
            { id: 'mains', label: 'Mains & Optional' },
            { id: 'interview', label: 'Interview & DAF' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-xl transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-[#257AF3] text-white font-bold shadow-xs'
                  : 'text-[#858A91] hover:text-[#191919] hover:bg-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-[#858A91] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search queries (e.g. attempts, CSAT, DAF)..."
            className="w-full text-xs pl-8 pr-3 py-2 bg-white border border-[#E8EBF0] rounded-xl text-[#191919] placeholder-[#858A91] focus:outline-none focus:ring-1 focus:ring-[#257AF3]"
          />
        </div>
      </div>

      {/* FAQ Dropdown Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[#E8EBF0] rounded-[20px] p-6">
            <HelpCircle className="w-8 h-8 text-[#858A91] mx-auto mb-2" />
            <h4 className="text-sm font-bold text-[#191919]">No matching questions found</h4>
            <p className="text-xs text-[#858A91] mt-1">
              Try searching with different terms like "CSAT", "attempts", or "optional".
            </p>
          </div>
        ) : (
          filteredFaqs.map((faq, index) => {
            const isOpen = openFaqIds.includes(faq.id);

            return (
              <div
                key={faq.id}
                className={`rounded-[20px] border transition-all overflow-hidden ${
                  isOpen
                    ? 'border-[#257AF3]/30 bg-[#FAFCFF] shadow-xs'
                    : 'border-[#E8EBF0] bg-white hover:border-[#257AF3]/20 shadow-2xs'
                }`}
              >
                {/* Dropdown Button / Header */}
                <button
                  type="button"
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-4 sm:p-5 flex items-start sm:items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <span className="w-7.5 h-7.5 rounded-xl bg-[#E7EFFC] text-[#257AF3] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                      Q{index + 1}
                    </span>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold text-[#257AF3] bg-[#E7EFFC] px-2.5 py-0.5 rounded-full border border-[#257AF3]/20">
                          {faq.categoryLabel}
                        </span>
                      </div>
                      <h3 className="text-sm sm:text-base font-bold text-[#191919] leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2 mt-1 sm:mt-0">
                    <span className="text-xs font-semibold text-[#858A91] hidden sm:inline">
                      {isOpen ? 'Collapse' : 'Expand'}
                    </span>
                    <div
                      className={`w-7.5 h-7.5 rounded-xl border border-[#E8EBF0] flex items-center justify-center transition-transform duration-200 ${
                        isOpen ? 'rotate-180 bg-[#257AF3] text-white border-[#257AF3]' : 'bg-white text-[#858A91]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </button>

                {/* Dropdown Answer Body */}
                {isOpen && (
                  <div className="px-4 pb-5 sm:px-5 sm:pb-6 pt-1 text-xs text-[#334155] border-t border-[#E8EBF0] space-y-3.5 animate-in fade-in duration-150">
                    {/* Short Executive Summary */}
                    <div className="p-4 rounded-[18px] bg-[#E7EFFC]/60 border border-[#257AF3]/20 text-[#191919] leading-relaxed">
                      <span className="font-bold text-[#257AF3]">Summary Answer: </span>
                      {faq.shortAnswer}
                    </div>

                    {/* Detailed Breakdown Points */}
                    <div className="space-y-2">
                      <div className="font-bold text-[#191919] text-[11px] uppercase tracking-wider">
                        Key Examination Guidelines:
                      </div>
                      <ul className="space-y-1.5 text-slate-700 pl-1">
                        {faq.detailedPoints.map((point, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#257AF3] shrink-0 mt-1.5" />
                            <span className="leading-relaxed">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Official Regulatory Reference & Action */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[#E8EBF0]">
                      {faq.officialNote && (
                        <div className="flex items-center gap-1.5 text-[11px] text-[#858A91] italic">
                          <Shield className="w-3.5 h-3.5 text-[#79B44B] shrink-0" />
                          <span>{faq.officialNote}</span>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedModalFaq(faq);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#257AF3] hover:text-[#1C6DE6] self-end sm:self-auto hover:underline cursor-pointer"
                      >
                        <span>Open Full Regulatory Modal</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ============================================================== */}
      {/* DETAILED FAQ MODAL POPUP                                      */}
      {/* ============================================================== */}
      {selectedModalFaq && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="space-y-1 pr-4">
                <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                  {selectedModalFaq.categoryLabel}
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#0F172A] leading-snug">
                  {selectedModalFaq.question}
                </h3>
              </div>
              <button
                onClick={() => setSelectedModalFaq(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-[#334155]">
              <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-200/60 text-[#1E3A8A] leading-relaxed">
                <div className="font-bold mb-1">Direct Answer:</div>
                <p>{selectedModalFaq.shortAnswer}</p>
              </div>

              <div className="space-y-2">
                <div className="font-bold text-[#0F172A] text-xs">Full Details &amp; Operational Rules:</div>
                <div className="space-y-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {selectedModalFaq.detailedPoints.map((point, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <p className="leading-relaxed text-slate-700">{point}</p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedModalFaq.officialNote && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/60 text-[11px] text-amber-900 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Official Citation: </span>
                    <span>{selectedModalFaq.officialNote}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                onClick={() => setSelectedModalFaq(null)}
                className="px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs"
              >
                Close Modal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
