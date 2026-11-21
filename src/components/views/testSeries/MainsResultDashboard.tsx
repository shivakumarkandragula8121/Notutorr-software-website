import React, { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Award,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BookOpen,
  UserCheck,
  ChevronDown,
  ChevronUp,
  FileCheck,
} from 'lucide-react';
import {
  MainsSubmission,
} from '../../../services/testSeriesService';

interface MainsResultDashboardProps {
  submission: MainsSubmission;
  onBackToMains: () => void;
  onBackToQuestion: () => void;
}

export const MainsResultDashboard: React.FC<MainsResultDashboardProps> = ({
  submission,
  onBackToMains,
  onBackToQuestion,
}) => {
  const [showOriginalScript, setShowOriginalScript] = useState(false);
  const [showModelAnswer, setShowModelAnswer] = useState(true);

  const evaluation = submission.evaluation;

  if (!evaluation) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-[#E7EBF0] space-y-4">
        <AlertTriangle className="w-8 h-8 text-[#D99A28] mx-auto" />
        <h3 className="text-base font-bold text-[#172033]">Evaluation result pending</h3>
        <p className="text-xs text-[#788397]">This answer is currently undergoing processing by the academic council.</p>
        <button
          type="button"
          onClick={onBackToMains}
          className="px-4 py-2 bg-[#173B70] text-white rounded-xl text-xs font-bold cursor-pointer"
        >
          Return to Mains
        </button>
      </div>
    );
  }

  // Generate and Download Official Notutorr Evaluation Report PDF/Document
  const handleDownloadReportPDF = () => {
    const reportHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Notutorr IAS - Evaluation Report - ${submission.id}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #172033;
      margin: 0;
      padding: 40px;
      line-height: 1.6;
    }
    .header {
      border-bottom: 2px solid #173B70;
      padding-bottom: 15px;
      margin-bottom: 25px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand {
      font-size: 24px;
      font-weight: 800;
      color: #173B70;
      letter-spacing: -0.5px;
    }
    .subtitle {
      font-size: 12px;
      color: #788397;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .score-card {
      background: #F7F9FC;
      border: 1px solid #E7EBF0;
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 25px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .score-value {
      font-size: 32px;
      font-weight: 800;
      color: #173B70;
    }
    h2 { font-size: 16px; color: #173B70; margin-top: 25px; border-bottom: 1px solid #E7EBF0; padding-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
    th, td { border: 1px solid #E7EBF0; padding: 10px; text-align: left; }
    th { background: #EDF3FA; color: #173B70; font-weight: 700; }
    .rubric-score { font-weight: 700; color: #21865A; }
    .footer { margin-top: 40px; border-top: 1px solid #E7EBF0; padding-top: 15px; font-size: 11px; color: #788397; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">NOTUTORR IAS</div>
      <div class="subtitle">UPSC Civil Services Examination · Descriptive Answer Writing Evaluation</div>
    </div>
    <div style="text-align: right; font-size: 12px; color: #788397;">
      <div>Candidate: <strong>${submission.studentName}</strong></div>
      <div>Date: ${submission.submittedAt}</div>
      <div>Report ID: #${submission.id}</div>
    </div>
  </div>

  <div class="score-card">
    <div>
      <div style="font-size: 12px; font-weight: 700; color: #788397; text-transform: uppercase;">Marks Awarded</div>
      <div class="score-value">${evaluation.marksAwarded} / ${submission.marks}</div>
      <div style="font-size: 12px; color: #21865A; font-weight: 600;">Overall Band: ${evaluation.overallBand} (${evaluation.percentage}%)</div>
    </div>
    <div style="text-align: right; font-size: 12px; color: #788397;">
      <div>Document: ${submission.pdfFileName} (${submission.pdfFileSize})</div>
      <div>Word Limit: ${submission.wordLimit} Words</div>
    </div>
  </div>

  <h2>1. Question Details</h2>
  <p style="font-size: 13px; font-weight: 600;">${submission.questionText}</p>

  <h2>2. 8-Criteria Evaluation Rubric</h2>
  <table>
    <thead>
      <tr>
        <th>Evaluation Dimension</th>
        <th>Weight</th>
        <th>Score</th>
        <th>Examiner Feedback</th>
      </tr>
    </thead>
    <tbody>
      ${evaluation.breakdown.map((b) => `
        <tr>
          <td><strong>${b.criteria}</strong></td>
          <td>${b.weightage}</td>
          <td class="rubric-score">${b.score} / ${b.maxScore}</td>
          <td>${b.feedback}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <h2>3. Key Strengths</h2>
  <ul>
    ${evaluation.strengths.map((s) => `<li>${s}</li>`).join('')}
  </ul>

  <h2>4. Recommended Areas of Improvement</h2>
  <ul>
    ${evaluation.improvementSuggestions.map((s) => `<li>${s}</li>`).join('')}
  </ul>

  <h2>5. Examiner Remarks</h2>
  <blockquote style="background: #F7F9FC; border-left: 3px solid #173B70; margin: 0; padding: 12px; font-size: 12px;">
    "${evaluation.examinerRemarks}"
  </blockquote>

  <div class="footer">
    Verified by Notutorr IAS Academic Council · Strict UPSC Civil Services Examination Evaluation Standards
  </div>
</body>
</html>
    `;

    const blob = new Blob([reportHtml], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Notutorr_IAS_Evaluation_Report_${submission.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* 1. TOP HEADER & BREADCRUMBS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E7EBF0]">
        <div className="flex items-center gap-2 text-xs text-[#788397]">
          <button
            type="button"
            onClick={onBackToMains}
            className="hover:text-[#173B70] transition-colors cursor-pointer font-medium"
          >
            Mains
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={onBackToQuestion}
            className="hover:text-[#173B70] transition-colors cursor-pointer font-medium"
          >
            Question Paper
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-bold text-[#172033]">
            Evaluation Report #{submission.id.slice(-6)}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadReportPDF}
            className="px-4 py-2 rounded-xl bg-[#173B70] hover:bg-[#112D55] text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2 active:scale-98"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Result PDF</span>
          </button>
        </div>
      </div>

      {/* 2. OVERVIEW SCORECARD BANNER */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7EBF0] shadow-2xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[#F7F9FC]">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#315F96] flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#173B70]" />
              <span>Official Assessment Outcome</span>
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-[#173B70] tracking-tight">
                {evaluation.marksAwarded}
              </span>
              <span className="text-lg font-bold text-[#788397]">
                / {submission.marks} Marks
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold text-[#21865A] pt-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Performance Band: {evaluation.overallBand} ({evaluation.percentage}%)</span>
            </div>
          </div>

          <div className="p-4 bg-[#F7F9FC] rounded-2xl border border-[#E7EBF0] text-xs space-y-1.5 max-w-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#788397]">Candidate Name:</span>
              <span className="font-bold text-[#172033]">{submission.studentName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#788397]">Submitted Document:</span>
              <span className="font-semibold text-[#172033]">{submission.pdfFileName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#788397]">Evaluated On:</span>
              <span className="font-semibold text-[#172033]">{submission.submittedAt}</span>
            </div>
          </div>
        </div>

        {/* Original Question Card */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#788397] block">
            Evaluated Question:
          </span>
          <p className="text-sm font-semibold text-[#172033] leading-relaxed pl-3.5 border-l-2 border-[#173B70]">
            {submission.questionText}
          </p>
        </div>
      </div>

      {/* 3. DETAILED 8-CRITERIA EVALUATION RUBRIC TABLE */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E7EBF0] shadow-2xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#F7F9FC]">
          <div>
            <h3 className="text-base font-bold text-[#172033]">Evaluation Rubric Breakdown</h3>
            <p className="text-xs text-[#788397] mt-0.5">
              Assessed across 8 dimensions benchmarked against UPSC Civil Services Mains answer writing rubrics.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#173B70] px-3 py-1 bg-[#EDF3FA] rounded-xl">
            8 Assessment Dimensions
          </span>
        </div>

        <div className="divide-y divide-[#F7F9FC] space-y-3">
          {evaluation.breakdown.map((b, i) => (
            <div key={i} className="pt-3 first:pt-0 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#172033]">{b.criteria}</span>
                  <span className="text-[#788397] font-medium text-[11px]">({b.weightage})</span>
                </div>
                <span className="font-bold text-[#21865A] text-sm">
                  {b.score} <span className="text-[11px] text-[#788397] font-normal">/ {b.maxScore}</span>
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-1.5 bg-[#F7F9FC] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#21865A] rounded-full"
                  style={{ width: `${(b.score / b.maxScore) * 100}%` }}
                />
              </div>

              <p className="text-[11px] text-[#788397] leading-relaxed">
                {b.feedback}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 4. STRENGTHS & WEAKNESSES SIDE-BY-SIDE */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Strengths */}
        <div className="bg-white rounded-3xl p-6 border border-[#E7EBF0] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#21865A] uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>Notable Strengths:</span>
          </div>
          <ul className="text-xs text-[#172033] list-disc list-inside space-y-2 leading-relaxed">
            {evaluation.strengths.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>

        {/* Weaknesses & Improvement Recommendations */}
        <div className="bg-white rounded-3xl p-6 border border-[#E7EBF0] shadow-2xs space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#D99A28] uppercase tracking-wider">
            <AlertTriangle className="w-4 h-4" />
            <span>Improvement Recommendations:</span>
          </div>
          <ul className="text-xs text-[#172033] list-disc list-inside space-y-2 leading-relaxed">
            {evaluation.improvementSuggestions.map((w, i) => (
              <li key={i}>{w}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 5. EXAMINER-STYLE FEEDBACK & MARGIN REMARKS */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E7EBF0] shadow-2xs space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#173B70] uppercase tracking-wider">
          <UserCheck className="w-4 h-4 text-[#315F96]" />
          <span>Examiner Comprehensive Remarks:</span>
        </div>
        <p className="text-xs sm:text-sm text-[#172033] leading-relaxed bg-[#F7F9FC] p-4 rounded-2xl border border-[#E7EBF0] border-l-4 border-l-[#173B70]">
          "{evaluation.examinerRemarks}"
        </p>
      </div>

      {/* 6. EXTRACTED OCR TEXT vs MODEL ANSWER ACCORDIONS */}
      <div className="space-y-4">
        {/* Candidate's Extracted Answer Script */}
        <div className="bg-white rounded-2xl border border-[#E7EBF0] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowOriginalScript(!showOriginalScript)}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-[#F7F9FC] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#172033]">
              <FileText className="w-4 h-4 text-[#315F96]" />
              <span>Candidate's Extracted &amp; Verified Answer Script</span>
            </div>
            {showOriginalScript ? <ChevronUp className="w-4 h-4 text-[#788397]" /> : <ChevronDown className="w-4 h-4 text-[#788397]" />}
          </button>
          {showOriginalScript && (
            <div className="p-5 pt-2 border-t border-[#F7F9FC] bg-[#F7F9FC]/40 text-xs sm:text-sm text-[#172033] leading-relaxed whitespace-pre-line font-sans">
              {submission.verifiedStudentText}
            </div>
          )}
        </div>

        {/* Official UPSC Benchmark Model Answer */}
        <div className="bg-white rounded-2xl border border-[#E7EBF0] overflow-hidden">
          <button
            type="button"
            onClick={() => setShowModelAnswer(!showModelAnswer)}
            className="w-full p-4 sm:p-5 flex items-center justify-between text-left hover:bg-[#F7F9FC] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#173B70]">
              <BookOpen className="w-4 h-4 text-[#173B70]" />
              <span>Official Notutorr Benchmark Model Answer</span>
            </div>
            {showModelAnswer ? <ChevronUp className="w-4 h-4 text-[#788397]" /> : <ChevronDown className="w-4 h-4 text-[#788397]" />}
          </button>
          {showModelAnswer && (
            <div className="p-5 pt-2 border-t border-[#F7F9FC] bg-[#F7F9FC]/40 text-xs sm:text-sm text-[#172033] leading-relaxed whitespace-pre-line font-sans">
              {evaluation.modelAnswer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
