import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';

const DEFAULT_BENCHMARKS = {
  prelimsGeneralCutoff: 88.5,
  prelimsObcCutoff: 87.0,
  prelimsScCutoff: 78.5,
  csatQualifyingScore: 66.7,
  mainsQualifyingTarget: 745,
  isLeaderboardPublic: true,
  anonymizeAspirantRanks: true,
};

export const PerformanceAdminPage: React.FC = () => {
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  const [benchmarks, setBenchmarks] = useState(() => {
    const saved = (adminService.getConfig() as any)?.performanceBenchmarks;
    return saved ? { ...DEFAULT_BENCHMARKS, ...saved } : DEFAULT_BENCHMARKS;
  });

  useEffect(() => {
    const sync = () => {
      const saved = (adminService.getConfig() as any)?.performanceBenchmarks;
      if (saved) setBenchmarks({ ...DEFAULT_BENCHMARKS, ...saved });
    };
    window.addEventListener('notutorr:admin_updated', sync);
    return () => window.removeEventListener('notutorr:admin_updated', sync);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cfg = adminService.getConfig() as any;
    cfg.performanceBenchmarks = benchmarks;
    adminService.saveConfig(cfg);
    setJustSaved(true);
    setSaveStatus('Performance benchmarks and leaderboard rules saved to server!');
    setTimeout(() => {
      setSaveStatus(null);
      setJustSaved(false);
    }, 3000);
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              PERFORMANCE & ANALYTICS CALIBRATION
            </span>
            <span className="text-[12px] text-[#6B7280]">All-India Cohort Benchmarking</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Performance Analytics & Cutoff Benchmarks</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Calibrate official UPSC Prelims and Mains score benchmarks, monitor cohort aggregate statistics, and govern leaderboard visibility.
          </p>
        </div>

        <button
          onClick={handleSave}
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-white text-[13px] font-medium rounded-lg shadow-sm transition-all self-start md:self-auto cursor-pointer ${
            justSaved ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#0052CC] hover:bg-[#0747A6]'
          }`}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {justSaved ? 'Saved ✓' : 'Publish Benchmarks'}
        </button>
      </div>

      {saveStatus && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-800 text-[13px] flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          <span>{saveStatus}</span>
        </div>
      )}

      {/* Aggregate Platform Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#EAEAEA] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Total Tests Taken</span>
          <div className="text-2xl font-bold text-[#0A2540] mt-1">18,450+</div>
          <span className="text-[11px] text-emerald-600 font-medium">↑ 14% this month</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-[#EAEAEA] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Avg GS-1 Accuracy</span>
          <div className="text-2xl font-bold text-[#0052CC] mt-1">62.8%</div>
          <span className="text-[11px] text-[#6B7280]">Based on 8,200 attempts</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-[#EAEAEA] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Avg Daily Study Time</span>
          <div className="text-2xl font-bold text-[#0A2540] mt-1">6.4 hrs</div>
          <span className="text-[11px] text-emerald-600 font-medium">Goal: 7.0 hrs/day</span>
        </div>
        <div className="bg-white p-5 rounded-xl border border-[#EAEAEA] shadow-xs">
          <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">Evaluated Answers</span>
          <div className="text-2xl font-bold text-[#0A2540] mt-1">2,310</div>
          <span className="text-[11px] text-[#6B7280]">Mains Mentorship</span>
        </div>
      </div>

      {/* Calibration Form */}
      <form onSubmit={handleSave} className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-6">
        <div className="border-b border-[#F0F0F0] pb-3">
          <h3 className="text-[15px] font-semibold text-[#0A2540]">Benchmark Cutoff Thresholds</h3>
          <p className="text-[12px] text-[#6B7280]">
            These benchmark scores are used in the student's "Aspirants Performance" radar chart and preparation readiness meter.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Prelims General Cutoff Benchmark
            </label>
            <input
              type="number"
              step="0.1"
              value={benchmarks.prelimsGeneralCutoff}
              onChange={(e) => setBenchmarks({ ...benchmarks, prelimsGeneralCutoff: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-semibold"
            />
            <span className="text-[11px] text-[#6B7280] mt-1 block">Out of 200 marks</span>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              CSAT Paper-2 Qualifying Threshold
            </label>
            <input
              type="number"
              step="0.1"
              value={benchmarks.csatQualifyingScore}
              onChange={(e) => setBenchmarks({ ...benchmarks, csatQualifyingScore: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-semibold"
            />
            <span className="text-[11px] text-[#6B7280] mt-1 block">Mandatory 33.33% (~66.7 marks)</span>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Mains Total Written Benchmark
            </label>
            <input
              type="number"
              value={benchmarks.mainsQualifyingTarget}
              onChange={(e) => setBenchmarks({ ...benchmarks, mainsQualifyingTarget: Number(e.target.value) })}
              className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-semibold"
            />
            <span className="text-[11px] text-[#6B7280] mt-1 block">Out of 1750 marks</span>
          </div>
        </div>

        <div className="border-t border-[#F0F0F0] pt-5 space-y-4">
          <h3 className="text-[15px] font-semibold text-[#0A2540]">Cohort Rankings & Privacy Settings</h3>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={benchmarks.isLeaderboardPublic}
                onChange={(e) => setBenchmarks({ ...benchmarks, isLeaderboardPublic: e.target.checked })}
                className="w-4 h-4 text-[#0052CC] rounded border-gray-300"
              />
              <div>
                <span className="text-[13px] font-medium text-[#1E293B] block">Enable All-India Weekly Mock Test Leaderboard</span>
                <span className="text-[11px] text-[#6B7280]">Allows students to see top percentile distributions.</span>
              </div>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={benchmarks.anonymizeAspirantRanks}
                onChange={(e) => setBenchmarks({ ...benchmarks, anonymizeAspirantRanks: e.target.checked })}
                className="w-4 h-4 text-[#0052CC] rounded border-gray-300"
              />
              <div>
                <span className="text-[13px] font-medium text-[#1E293B] block">Anonymize Student Names with Roll Numbers</span>
                <span className="text-[11px] text-[#6B7280]">Protects aspirant privacy by displaying "Aspirant #2027-XXX" instead of full name.</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm"
          >
            Save Benchmarks
          </button>
        </div>
      </form>
    </div>
  );
};
