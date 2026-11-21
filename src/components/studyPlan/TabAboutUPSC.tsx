import React, { useState } from 'react';
import {
  BookOpen,
  Award,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FileText,
  HelpCircle,
  Layers,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import {
  UPSC_SERVICES,
  ELIGIBILITY_RULES,
  UPSC_SYLLABUS_DATA,
} from '../../services/studyPlanStorage';

export const TabAboutUPSC: React.FC = () => {
  const [selectedSubTab, setSelectedSubTab] = useState<'scheme' | 'syllabus' | 'eligibility' | 'services' | 'calendar'>('scheme');
  const [selectedPaperFilter, setSelectedPaperFilter] = useState<string>('all');
  const [syllabusSearch, setSyllabusSearch] = useState<string>('');
  const [expandedSyllabusId, setExpandedSyllabusId] = useState<string>('syl-mains-gs2');

  const filteredSyllabus = UPSC_SYLLABUS_DATA.filter((item) => {
    const matchesPaper = selectedPaperFilter === 'all' || item.paper === selectedPaperFilter;
    const matchesQuery =
      item.title.toLowerCase().includes(syllabusSearch.toLowerCase()) ||
      item.subtopics.some((st) => st.toLowerCase().includes(syllabusSearch.toLowerCase())) ||
      item.recommendedBooks.some((b) => b.toLowerCase().includes(syllabusSearch.toLowerCase()));
    return matchesPaper && matchesQuery;
  });

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar inside About UPSC */}
      <div className="flex items-center justify-between border-b border-[#E8EAF0] pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-1 overflow-x-auto text-xs">
          {[
            { id: 'scheme', label: '3-Stage Examination Scheme', icon: Layers },
            { id: 'syllabus', label: 'Official Syllabus Explorer', icon: BookOpen },
            { id: 'eligibility', label: 'Eligibility & Attempts', icon: Shield },
            { id: 'services', label: 'Services & Cadres', icon: Award },
            { id: 'calendar', label: 'Official Exam Calendar', icon: Calendar },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = selectedSubTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSelectedSubTab(item.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'text-[#64748B] hover:text-[#0F172A] hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div className="text-[11px] text-[#64748B] hidden md:flex items-center gap-1">
          <span>Official Reference: UPSC Notification (Art 315-323)</span>
        </div>
      </div>

      {/* 1. THREE-STAGE EXAMINATION SCHEME */}
      {selectedSubTab === 'scheme' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5">
            <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#2563EB]" />
              Three-Stage Selection Process (Total Marks: 2025)
            </h3>
            <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
              The Civil Services Examination (CSE) conducted annually by the Union Public Service Commission comprises three distinct stages designed to assess the academic knowledge, analytical depth, and ethical temperament of future administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Stage 1: Preliminary */}
            <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 flex flex-col justify-between hover:border-blue-300 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">
                    Stage 1 · Screening
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#64748B]">May / June</span>
                </div>
                <h4 className="text-base font-bold text-[#0F172A]">Preliminary Examination</h4>
                <p className="text-xs text-[#64748B] mt-1">Objective Type (Multiple Choice Questions)</p>

                <div className="mt-4 space-y-2.5 text-xs text-[#334155]">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-semibold text-[#0F172A]">Paper I: General Studies (GS-1)</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      100 Questions · 200 Marks · 2 Hours · Negative Marking: -0.66 marks
                    </div>
                    <div className="text-[10px] font-medium text-emerald-700 mt-1">
                      Determines Prelims Cut-Off ranking
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-semibold text-[#0F172A]">Paper II: CSAT Aptitude</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      80 Questions · 200 Marks · 2 Hours · Negative Marking: -0.83 marks
                    </div>
                    <div className="text-[10px] font-medium text-blue-700 mt-1">
                      Qualifying nature (33% mandatory = 66 marks)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-[#64748B]">
                Marks scored in Prelims are NOT counted for final merit.
              </div>
            </div>

            {/* Stage 2: Mains Written */}
            <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 flex flex-col justify-between hover:border-purple-300 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-purple-50 text-purple-700 border border-purple-200">
                    Stage 2 · Merit Written
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#64748B]">September</span>
                </div>
                <h4 className="text-base font-bold text-[#0F172A]">Mains Written Examination</h4>
                <p className="text-xs text-[#64748B] mt-1">Subjective Descriptive Papers (9 Papers)</p>

                <div className="mt-4 space-y-2.5 text-xs text-[#334155]">
                  <div className="p-2.5 bg-purple-50/40 rounded-lg border border-purple-100">
                    <div className="font-semibold text-[#0F172A]">Qualifying Papers (A & B)</div>
                    <div className="text-[11px] text-[#64748B] mt-0.5">
                      Indian Language (300m) + English (300m)
                    </div>
                    <div className="text-[10px] font-medium text-purple-700 mt-0.5">
                      Need 25% minimum in both to evaluate GS papers
                    </div>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="font-semibold text-[#0F172A]">7 Merit Papers (1750 Marks)</div>
                    <ul className="text-[11px] text-[#64748B] mt-1 space-y-0.5 list-disc pl-3">
                      <li>Paper I: Essay (250 Marks)</li>
                      <li>Paper II: GS-1 Heritage, History & Geo (250m)</li>
                      <li>Paper III: GS-2 Polity & Governance (250m)</li>
                      <li>Paper IV: GS-3 Economy & Environment (250m)</li>
                      <li>Paper V: GS-4 Ethics & Case Studies (250m)</li>
                      <li>Paper VI & VII: Optional Papers (250m × 2)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-semibold text-purple-700">
                Total Written Merit: 1,750 Marks
              </div>
            </div>

            {/* Stage 3: Personality Test */}
            <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 flex flex-col justify-between hover:border-amber-300 transition-colors">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-50 text-amber-800 border border-amber-200">
                    Stage 3 · Final Interview
                  </span>
                  <span className="text-xs font-mono font-semibold text-[#64748B]">Jan - April</span>
                </div>
                <h4 className="text-base font-bold text-[#0F172A]">Personality Test (Interview)</h4>
                <p className="text-xs text-[#64748B] mt-1">Conducted at Dholpur House, New Delhi</p>

                <div className="mt-4 space-y-2.5 text-xs text-[#334155]">
                  <div className="p-3 bg-amber-50/40 rounded-lg border border-amber-100">
                    <div className="text-2xl font-bold font-mono text-amber-800">275 Marks</div>
                    <p className="text-[11px] text-[#64748B] mt-1 leading-relaxed">
                      Evaluates personal integrity, mental alertness, balance of judgment, clear and logical exposition, and depth of interest in societal issues.
                    </p>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <div className="text-[11px] font-semibold text-[#0F172A]">Grand Total for Final Merit</div>
                    <div className="text-base font-extrabold font-mono text-[#0F172A] mt-0.5">
                      2025 Marks
                    </div>
                    <div className="text-[10px] text-[#64748B]">
                      (1750 Written + 275 Personality Test)
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-[#64748B]">
                Allocation of IAS, IPS, IFS, IRS depends on rank in this 2025 mark score.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. OFFICIAL SYLLABUS EXPLORER */}
      {selectedSubTab === 'syllabus' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search syllabus topics, keywords, books (e.g. Fundamental Rights, Monsoon, Ethics)..."
                value={syllabusSearch}
                onChange={(e) => setSyllabusSearch(e.target.value)}
                className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-[#E8EAF0] rounded-lg focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto text-xs shrink-0">
              {['all', 'Prelims GS-1', 'Prelims CSAT', 'Mains GS-1', 'Mains GS-2', 'Mains GS-3', 'Mains GS-4'].map((p) => (
                <button
                  key={p}
                  onClick={() => setSelectedPaperFilter(p)}
                  className={`px-2.5 py-1.5 rounded-md font-medium whitespace-nowrap transition-colors ${
                    selectedPaperFilter === p
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-white text-[#64748B] hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {p === 'all' ? 'All Papers' : p}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredSyllabus.map((item) => {
              const isExpanded = expandedSyllabusId === item.id;
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-xl border border-[#E8EAF0] overflow-hidden transition-all shadow-2xs"
                >
                  <button
                    onClick={() => setExpandedSyllabusId(isExpanded ? '' : item.id)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {item.paper}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            PYQ Frequency: {item.pyqFrequency}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#0F172A] mt-1 truncate">
                          {item.title}
                        </h4>
                      </div>
                    </div>

                    <div className="shrink-0 ml-3">
                      {isExpanded ? (
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 border-t border-slate-100 bg-slate-50/40 space-y-4 text-xs animate-in fade-in duration-150">
                      <div>
                        <h5 className="font-bold text-[#0F172A] mb-2 uppercase tracking-wider text-[11px] text-slate-600">
                          Prescribed Subtopics & Core Themes ({item.subtopics.length} Areas)
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {item.subtopics.map((sub, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 bg-white rounded-lg border border-slate-200/80 flex items-start gap-2"
                            >
                              <span className="w-4 h-4 rounded-full bg-blue-100 text-[#2563EB] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="text-slate-800 leading-snug">{sub}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h5 className="font-bold text-[#0F172A] mb-1.5 uppercase tracking-wider text-[11px] text-slate-600">
                          Recommended Standard Readings & Authority Texts
                        </h5>
                        <div className="flex flex-wrap gap-2">
                          {item.recommendedBooks.map((book, idx) => (
                            <span
                              key={idx}
                              className="px-2.5 py-1 bg-white rounded-md border border-slate-200 text-[#0F172A] font-medium text-[11px]"
                            >
                              📖 {book}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. ELIGIBILITY & ATTEMPT LIMITS */}
      {selectedSubTab === 'eligibility' && (
        <div className="space-y-5 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl border border-[#E8EAF0] overflow-hidden">
            <div className="p-4 border-b border-[#E8EAF0] bg-slate-50 flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-[#0F172A]">
                  Category-Wise Eligibility, Age Limits & Attempts
                </h4>
                <p className="text-xs text-[#64748B]">
                  Benchmark criteria under official Civil Services Examination Rules (DoPT & UPSC)
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500">Ref: Age as of 1st August</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-[#475569] font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Min Age</th>
                    <th className="p-3.5">Upper Age Limit</th>
                    <th className="p-3.5">Total Attempts</th>
                    <th className="p-3.5">Relaxations & Specific Rules</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ELIGIBILITY_RULES.map((rule, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-3.5 font-bold text-[#0F172A]">{rule.category}</td>
                      <td className="p-3.5 font-mono">{rule.minAge} years</td>
                      <td className="p-3.5 font-mono font-bold text-blue-700">{rule.maxAge} years</td>
                      <td className="p-3.5 font-semibold text-emerald-800">{rule.maxAttempts}</td>
                      <td className="p-3.5 text-slate-600">{rule.relaxations}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-xs space-y-1.5 text-slate-700">
            <div className="font-bold text-[#0F172A]">Important Definition of an 'Attempt':</div>
            <p>
              An attempt at a Preliminary Examination is officially counted as an attempt at the Civil Services Examination if the candidate actually appears in even one paper of the Preliminary Examination. Merely applying does not constitute an attempt.
            </p>
          </div>
        </div>
      )}

      {/* 4. SERVICES & CADRES */}
      {selectedSubTab === 'services' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {UPSC_SERVICES.map((cat, idx) => (
              <div key={idx} className="bg-white rounded-xl border border-[#E8EAF0] p-4 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider pb-2 border-b border-slate-100 flex items-center justify-between">
                    <span>{cat.category}</span>
                    <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {cat.services.length} Services
                    </span>
                  </h4>

                  <div className="mt-3 space-y-2.5">
                    {cat.services.map((srv, sIdx) => (
                      <div key={sIdx} className="p-2.5 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-blue-700 font-mono">{srv.code}</span>
                          <span className="text-[10px] text-slate-500">{srv.cadre}</span>
                        </div>
                        <div className="text-[#0F172A] font-medium mt-1">{srv.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. OFFICIAL EXAM CALENDAR */}
      {selectedSubTab === 'calendar' && (
        <div className="bg-white rounded-xl border border-[#E8EAF0] p-5 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-sm font-bold text-[#0F172A]">
                Civil Services Examination Official Annual Calendar
              </h4>
              <p className="text-xs text-[#64748B]">
                Typical timeline of UPSC CSE notification, stages, and result cycles
              </p>
            </div>
            <span className="text-xs font-mono font-bold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md border border-blue-200">
              Cycle: 14 Months
            </span>
          </div>

          <div className="relative pl-6 border-l-2 border-blue-200 space-y-6 my-2 text-xs">
            <div className="relative">
              <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white ring-2 ring-blue-100" />
              <div className="font-bold text-[#0F172A] text-sm">February: Official Notification & Application Window</div>
              <p className="text-slate-600 mt-0.5">
                UPSC publishes detailed CSE Notification on upsc.gov.in. 20-day online application window on OTR portal.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-600 border-2 border-white ring-2 ring-emerald-100" />
              <div className="font-bold text-[#0F172A] text-sm">May / June: Preliminary Examination</div>
              <p className="text-slate-600 mt-0.5">
                Sunday exam: GS Paper 1 (09:30 - 11:30 AM) and CSAT Paper 2 (02:30 - 04:30 PM). Results announced within 20 days.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-purple-600 border-2 border-white ring-2 ring-purple-100" />
              <div className="font-bold text-[#0F172A] text-sm">July: DAF-1 (Detailed Application Form) Submission</div>
              <p className="text-slate-600 mt-0.5">
                Shortlisted candidates (approx 12-14 times vacancies) submit certificates, degrees and exam centre choices.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-indigo-600 border-2 border-white ring-2 ring-indigo-100" />
              <div className="font-bold text-[#0F172A] text-sm">September: Mains Written Examination (5 Days)</div>
              <p className="text-slate-600 mt-0.5">
                Conducted over two weekends across 9 papers. Results published in November/December.
              </p>
            </div>

            <div className="relative">
              <span className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-amber-600 border-2 border-white ring-2 ring-amber-100" />
              <div className="font-bold text-[#0F172A] text-sm">January to April: Personality Tests & Final Rank List</div>
              <p className="text-slate-600 mt-0.5">
                Interviews at UPSC Dholpur House, New Delhi. Final merit list and service allocations published in April/May.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
