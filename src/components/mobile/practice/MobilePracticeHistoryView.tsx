import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar, Award, CheckCircle2, FileText } from 'lucide-react';
import { PracticeAttemptRecord } from '../../../data/practiceAssessmentData';
import { MainsFullLengthAttemptRecord } from '../../../data/mainsPracticeData';
import { hapticTap } from '../../../utils/mobileNative';

interface MobilePracticeHistoryViewProps {
  prelimsHistory: PracticeAttemptRecord[];
  mainsHistory: MainsFullLengthAttemptRecord[];
  onBack: () => void;
  onViewPrelimsResult: (record: PracticeAttemptRecord) => void;
}

export const MobilePracticeHistoryView: React.FC<MobilePracticeHistoryViewProps> = ({
  prelimsHistory,
  mainsHistory,
  onBack,
  onViewPrelimsResult,
}) => {
  const [tab, setTab] = useState<'prelims' | 'mains'>('prelims');

  return (
    <div className="min-h-full bg-[#F8FAFC] px-4 pt-3 pb-28 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            onBack();
          }}
          className="sprint-press flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#E2E8F0] text-[#17264A]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="sprint-heading text-[20px] font-extrabold text-[#17264A]">
          My History
        </h1>
      </div>

      {/* Segmented Filter */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#EEF2F6] p-1">
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setTab('prelims');
          }}
          className={`rounded-xl py-2.5 text-[13.5px] font-bold transition-colors ${
            tab === 'prelims' ? 'bg-white text-[#17264A] shadow-xs' : 'text-[#64748B]'
          }`}
        >
          Prelims ({prelimsHistory.length})
        </button>
        <button
          type="button"
          onClick={() => {
            hapticTap('light');
            setTab('mains');
          }}
          className={`rounded-xl py-2.5 text-[13.5px] font-bold transition-colors ${
            tab === 'mains' ? 'bg-white text-[#17264A] shadow-xs' : 'text-[#64748B]'
          }`}
        >
          Mains ({mainsHistory.length})
        </button>
      </div>

      {tab === 'prelims' ? (
        <div className="space-y-3">
          {prelimsHistory.length === 0 ? (
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-8 text-center text-[13.5px] text-[#64748B]">
              No Prelims attempts yet. Start a GS or CSAT paper to track your scores.
            </div>
          ) : (
            prelimsHistory.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  hapticTap('light');
                  onViewPrelimsResult(item);
                }}
                className="sprint-press w-full rounded-[20px] border border-[#E2E8F0] bg-white p-4 text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="sprint-heading text-[15.5px] font-extrabold text-[#17264A] truncate">
                      {item.examinationName}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.dateFormatted}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-bold text-[#15803D] shrink-0">
                    <CheckCircle2 className="h-3 w-3" />
                    Completed
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5">
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase text-[#64748B]">Score</p>
                      <p className="sprint-heading text-[15px] font-black text-[#17264A] tabular-nums">
                        {item.finalScore.toFixed(1)}/{item.maxMarks}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10.5px] font-semibold uppercase text-[#64748B]">Accuracy</p>
                      <p className="sprint-heading text-[15px] font-black text-[#2563EB] tabular-nums">
                        {Math.round(item.accuracy)}%
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[13px] font-bold text-[#2563EB]">
                    View Results
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {mainsHistory.length === 0 ? (
            <div className="rounded-[20px] border border-[#E2E8F0] bg-white p-8 text-center text-[13.5px] text-[#64748B]">
              No Mains attempts yet.
            </div>
          ) : (
            mainsHistory.map((item) => (
              <div
                key={item.id}
                className="rounded-[20px] border border-[#E2E8F0] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="sprint-heading text-[15.5px] font-extrabold text-[#17264A] truncate">
                      {item.paperName}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5" />
                      {item.dateFormatted} · {item.timeTakenMinutes} min
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#2563EB] shrink-0">
                    {item.evaluationStatus}
                  </span>
                </div>

                <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[12.5px] font-semibold text-[#475569]">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#2563EB]" />
                    {item.answersUploadedCount}/{item.questionsConfigured.length} Answered
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#17264A] font-bold">
                    <Award className="h-4 w-4 text-[#D97706]" />
                    {item.finalMarks !== undefined
                      ? `${item.finalMarks}/${item.maxMarks}`
                      : `Max ${item.maxMarks}`}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
