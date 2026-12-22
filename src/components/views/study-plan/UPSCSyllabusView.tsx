import React, { useState, useEffect } from 'react';
import { ArrowLeft, BookOpen, FileText, Layers, GraduationCap, Search, Library } from 'lucide-react';
import { NotutorrWatermarkFooter } from '../../layout/NotutorrWatermarkFooter';
import { StudyPlanPageHeader } from './StudyPlanPageHeader';
import { adminService, DEFAULT_ADMIN_CONFIG } from '../../../services/adminService';
import { RichTextDisplay } from '../../admin/components/AdminRichTextEditor';
import { StudyPlanSyllabusConfig } from '../../../types/admin';
import { UPSC_BOOK_LIST_SECTIONS } from '../../../data/upscBookList';

interface UPSCSyllabusViewProps {
  onBack: () => void;
}

type SyllabusTab = 'prelims' | 'mains' | 'optional' | 'books';

export const UPSCSyllabusView: React.FC<UPSCSyllabusViewProps> = ({ onBack }) => {
  const getSyllabusData = (): StudyPlanSyllabusConfig => {
    const raw = adminService.getConfig().studyPlan?.syllabus;
    const fallback = DEFAULT_ADMIN_CONFIG.studyPlan.syllabus!;
    return {
      prelimsSyllabus: raw?.prelimsSyllabus || fallback.prelimsSyllabus,
      mainsSyllabus: raw?.mainsSyllabus || fallback.mainsSyllabus,
      prelimsImages: raw?.prelimsImages || [],
      mainsImages: raw?.mainsImages || [],
      optionalSubjects:
        raw?.optionalSubjects && raw.optionalSubjects.length > 0
          ? raw.optionalSubjects
          : fallback.optionalSubjects,
    };
  };

  const [syllabus, setSyllabus] = useState<StudyPlanSyllabusConfig>(() => getSyllabusData());
  const [activeTab, setActiveTab] = useState<SyllabusTab>('prelims');
  const [selectedOptionalId, setSelectedOptionalId] = useState<string>(
    () => getSyllabusData().optionalSubjects[0]?.id || ''
  );
  const [optionalSearch, setOptionalSearch] = useState('');
  const [bookFilter, setBookFilter] = useState<string>('all');
  const [bookSearch, setBookSearch] = useState('');

  useEffect(() => {
    const handleAdminSync = () => {
      const next = getSyllabusData();
      setSyllabus(next);
      if (next.optionalSubjects.length > 0 && !next.optionalSubjects.some((o) => o.id === selectedOptionalId)) {
        setSelectedOptionalId(next.optionalSubjects[0].id);
      }
    };
    window.addEventListener('notutorr:admin_updated', handleAdminSync);
    return () => window.removeEventListener('notutorr:admin_updated', handleAdminSync);
  }, [selectedOptionalId]);

  const activeOptional =
    syllabus.optionalSubjects.find((o) => o.id === selectedOptionalId) || syllabus.optionalSubjects[0];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-in fade-in duration-200">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <button
          type="button"
          onClick={onBack}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E8E5DF] text-xs font-bold text-slate-700 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50/50 shadow-2xs transition-all cursor-pointer active:scale-95"
          title="Return to Study Plan Landing Page"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Back to Study Plan</span>
        </button>

        <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
          Module 2 of 6
        </span>
      </div>

      {/* Module Title Card (Managed from Study Plan Admin Panel) */}
      <StudyPlanPageHeader
        pageKey="upsc-syllabus"
        icon={<BookOpen className="w-6 h-6" />}
        iconBgClass="bg-blue-100 text-blue-600"
      />

      {/* 4 MAIN BUTTONS: Prelims Syllabus | Mains Syllabus | Optional Syllabus | UPSC Book List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab('prelims')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'prelims'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Prelims Syllabus</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('mains')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'mains'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Mains Syllabus</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('optional')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'optional'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Optional Syllabus</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('books')}
          className={`flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-2xl text-sm font-bold border transition-all cursor-pointer ${
            activeTab === 'books'
              ? 'bg-[#1677F8] text-white border-[#1677F8] shadow-md'
              : 'bg-white text-slate-700 border-[#E8E5DF] hover:border-blue-300 hover:bg-blue-50/40'
          }`}
        >
          <Library className="w-4 h-4" />
          <span>UPSC Book List</span>
        </button>
      </div>

      {/* Optional Subject Selector (Shown when Optional Syllabus is active) */}
      {activeTab === 'optional' && (
        <div className="p-4 bg-white rounded-2xl border border-[#E8E5DF] shadow-2xs space-y-3 animate-in fade-in duration-150">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="text-xs font-bold text-slate-600 uppercase tracking-wider">
              Select Optional Subject ({syllabus.optionalSubjects.length})
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={optionalSearch}
                onChange={(e) => setOptionalSearch(e.target.value)}
                placeholder="Search optional subject..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 max-h-52 overflow-y-auto pr-1">
            {syllabus.optionalSubjects
              .filter((opt) =>
                opt.name.toLowerCase().includes(optionalSearch.trim().toLowerCase())
              )
              .map((opt) => {
                const isSelected = activeOptional?.id === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedOptionalId(opt.id)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                  >
                    {opt.name}
                  </button>
                );
              })}
          </div>
        </div>
      )}

      {/* UPSC Book List Content Area */}
      {activeTab === 'books' ? (
        <div
          className="rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-sm space-y-6"
          style={{ backgroundColor: '#FFFFFF', color: '#1E293B' }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-extrabold" style={{ color: '#0F172A' }}>
                Recommended UPSC CSE Book List (Prelims, NCERTs, Mains &amp; Optionals)
              </h2>
              <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
                Stick to 1 Must-Read primary book per subject and revise it multiple times.
              </p>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Search book, author, subject..."
                className="w-full pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-400 focus:bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setBookFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                bookFilter === 'all'
                  ? 'bg-[#0A2540] text-white border-[#0A2540]'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All Sections ({UPSC_BOOK_LIST_SECTIONS.length})
            </button>
            {UPSC_BOOK_LIST_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setBookFilter(sec.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  bookFilter === sec.id
                    ? 'bg-[#0A2540] text-white border-[#0A2540]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {sec.badge}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {UPSC_BOOK_LIST_SECTIONS.filter((sec) => bookFilter === 'all' || sec.id === bookFilter).map((sec) => {
              const bq = bookSearch.trim().toLowerCase();
              const matchedBooks = sec.books.filter(
                (b) =>
                  !bq ||
                  b.subject.toLowerCase().includes(bq) ||
                  b.bookName.toLowerCase().includes(bq) ||
                  b.author.toLowerCase().includes(bq) ||
                  b.notes.toLowerCase().includes(bq)
              );
              if (matchedBooks.length === 0) return null;

              return (
                <div key={sec.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-[#0A2540] text-white flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-white">{sec.title}</h3>
                      <p className="text-[11px] text-slate-300">{sec.subtitle}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-amber-300 text-[10px] font-bold">
                      {matchedBooks.length} Books
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-100 border-b border-slate-200 text-slate-700">
                          <th className="py-2.5 px-3.5 font-bold w-36">Subject / Topic</th>
                          <th className="py-2.5 px-3.5 font-bold">Book Name</th>
                          <th className="py-2.5 px-3.5 font-bold w-44">Author / Publisher</th>
                          <th className="py-2.5 px-3.5 font-bold w-28">Priority</th>
                          <th className="py-2.5 px-3.5 font-bold">How to Use</th>
                        </tr>
                      </thead>
                      <tbody>
                        {matchedBooks.map((b, idx) => (
                          <tr
                            key={idx}
                            className={`border-b border-slate-100 last:border-b-0 ${
                              idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                            } hover:bg-blue-50/50 transition-colors`}
                          >
                            <td className="py-2.5 px-3.5 font-bold" style={{ color: '#0A2540' }}>
                              {b.subject}
                            </td>
                            <td className="py-2.5 px-3.5 font-semibold" style={{ color: '#0F172A' }}>
                              {b.bookName}
                            </td>
                            <td className="py-2.5 px-3.5" style={{ color: '#334155' }}>
                              {b.author}
                            </td>
                            <td className="py-2.5 px-3.5">
                              <span
                                className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                  b.priority === 'Must-Read'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-slate-200 text-slate-700'
                                }`}
                              >
                                {b.priority}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5" style={{ color: '#475569' }}>
                              {b.notes}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
      /* Syllabus Content Area Under the Buttons */
      <div className="bg-white rounded-3xl border border-[#E8E5DF] p-6 sm:p-8 shadow-sm min-h-[340px]">
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            {activeTab === 'prelims' && 'UPSC Prelims Syllabus'}
            {activeTab === 'mains' && 'UPSC Mains Syllabus'}
            {activeTab === 'optional' && `Optional Syllabus: ${activeOptional?.name || 'Select Subject'}`}
          </h2>
        </div>

        {/* Uploaded Syllabus Images (on top, fit syllabus block width, natural height) */}
        {(() => {
          const activeImages =
            activeTab === 'prelims'
              ? syllabus.prelimsImages || []
              : activeTab === 'mains'
              ? syllabus.mainsImages || []
              : activeOptional?.images || [];
          if (activeImages.length === 0) return null;
          return (
            <div className="mb-6 space-y-4">
              {activeImages.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className="w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-2xs"
                >
                  <img
                    src={imgSrc}
                    alt={`Syllabus visual ${idx + 1}`}
                    className="w-full h-auto block"
                  />
                </div>
              ))}
            </div>
          );
        })()}

        <RichTextDisplay
          className="text-sm text-slate-700 leading-relaxed font-sans"
          content={
            activeTab === 'prelims'
              ? syllabus.prelimsSyllabus
              : activeTab === 'mains'
              ? syllabus.mainsSyllabus
              : activeOptional?.syllabusText || 'No syllabus added yet for this optional subject.'
          }
        />
      </div>
      )}

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · UPSC CSE 2027 Comprehensive Syllabus"
      />
    </div>
  );
};
