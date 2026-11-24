import React, { useState } from 'react';

export const AskAiAdminPage: React.FC = () => {
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const [aiConfig, setAiConfig] = useState({
    systemPrompt: `You are NOTUTORR AI, a senior UPSC Civil Services Examination (CSE) academic mentor and evaluator.
Your role is to guide aspirants through rigorous syllabus conceptual clarity, provide multi-dimensional Mains answer frameworks (Political, Economic, Social, Environmental, Ethical, International), cite relevant Constitutional articles, supreme court landmark judgments, and official economic data points.
Maintain a calm, objective, scholarly, and supportive tone. Prioritize brevity, analytical depth, and structured bullet points.`,
    modelName: 'Gemini 2.5 Flash Enterprise (Fine-tuned on UPSC CSE Corpus)',
    temperature: 0.3,
    quotas: {
      free: 10,
      basic: 50,
      pro: 200,
      premium: 9999,
    },
    knowledgeBases: [
      { name: 'NCERTs Class 6-12 (History, Geography, Polity, Science)', enabled: true },
      { name: 'Indian Polity - M. Laxmikanth (Latest Edition)', enabled: true },
      { name: 'A Brief History of Modern India - Spectrum', enabled: true },
      { name: 'Indian Economy - Economic Survey & Budget 2026', enabled: true },
      { name: 'UPSC CSE Past 15-Year Question Papers & Official Keys', enabled: true },
    ],
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveStatus('AI Tutor model parameters and daily query quotas updated live!');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleToggleKB = (index: number) => {
    setAiConfig((prev) => {
      const updated = [...prev.knowledgeBases];
      updated[index].enabled = !updated[index].enabled;
      return { ...prev, knowledgeBases: updated };
    });
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="border-b border-[#EAEAEA] pb-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#0A2540] text-white rounded">
              AI TUTOR ENGINE & MENTORSHIP BOT
            </span>
            <span className="text-[12px] text-[#6B7280]">Fine-Tuned Syllabus Intelligence</span>
          </div>
          <h2 className="text-2xl font-bold text-[#0A2540] tracking-tight">Ask AI Tutor Controls & Quotas</h2>
          <p className="text-[13px] text-[#6B7280] mt-1">
            Govern AI mentor persona, system prompts, knowledge base groundings, and daily query limits per tier.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm transition-all self-start md:self-auto"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Publish AI Rules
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

      {/* Model & System Prompt Form */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F0F0F0] pb-3 flex items-center justify-between">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Core System Prompt & Persona</h3>
            <span className="text-[11px] font-mono text-[#0052CC] bg-[#EBF3FF] px-2.5 py-1 rounded">
              {aiConfig.modelName}
            </span>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
              Academy Master Persona (Injected on Every Session)
            </label>
            <textarea
              rows={6}
              value={aiConfig.systemPrompt}
              onChange={(e) => setAiConfig({ ...aiConfig, systemPrompt: e.target.value })}
              className="w-full px-3.5 py-2 text-[13px] font-mono border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] bg-white leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Response Temperature (Academic Determinism)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={aiConfig.temperature}
                  onChange={(e) => setAiConfig({ ...aiConfig, temperature: Number(e.target.value) })}
                  className="flex-1 accent-[#0052CC]"
                />
                <span className="text-[13px] font-bold text-[#0A2540] w-12 font-mono">
                  {aiConfig.temperature.toFixed(2)}
                </span>
              </div>
              <span className="text-[11px] text-[#6B7280] mt-1 block">
                Lower = More factual, syllabus-compliant; Higher = More creative.
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#4B5563] uppercase tracking-wider mb-1.5">
                Active Fine-Tuned Model Engine
              </label>
              <input
                type="text"
                disabled
                value={aiConfig.modelName}
                className="w-full px-3.5 py-2 text-[13px] border border-[#D1D5DB] rounded-lg bg-slate-50 text-[#6B7280] font-mono"
              />
            </div>
          </div>
        </div>

        {/* Tier Quotas */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F0F0F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Daily Query Limits By Subscription Tier</h3>
            <p className="text-[12px] text-[#6B7280]">
              Control API cost and incentivize plan upgrades by throttling AI queries per day.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">
                Free Tier
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={aiConfig.quotas.free}
                  onChange={(e) =>
                    setAiConfig({
                      ...aiConfig,
                      quotas: { ...aiConfig.quotas, free: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-1.5 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-bold"
                />
                <span className="text-[12px] text-[#6B7280]">/day</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">
                Basic Tier (₹99)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={aiConfig.quotas.basic}
                  onChange={(e) =>
                    setAiConfig({
                      ...aiConfig,
                      quotas: { ...aiConfig.quotas, basic: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-1.5 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-bold"
                />
                <span className="text-[12px] text-[#6B7280]">/day</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider mb-1">
                Pro Tier (₹249)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={aiConfig.quotas.pro}
                  onChange={(e) =>
                    setAiConfig({
                      ...aiConfig,
                      quotas: { ...aiConfig.quotas, pro: Number(e.target.value) },
                    })
                  }
                  className="w-full px-3 py-1.5 text-[13px] border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#0052CC] font-bold"
                />
                <span className="text-[12px] text-[#6B7280]">/day</span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#0052CC] uppercase tracking-wider mb-1">
                Premium Tier (₹499)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  disabled
                  value="Unlimited"
                  className="w-full px-3 py-1.5 text-[13px] border border-blue-200 bg-blue-50 text-[#0052CC] rounded-lg font-bold"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Knowledge Base Grounding */}
        <div className="bg-white rounded-xl border border-[#EAEAEA] p-6 shadow-xs space-y-4">
          <div className="border-b border-[#F0F0F0] pb-3">
            <h3 className="text-[15px] font-semibold text-[#0A2540]">Indexed Syllabus Knowledge Bases (RAG)</h3>
            <p className="text-[12px] text-[#6B7280]">
              Toggle which authentic reference libraries the AI tutor checks before synthesizing answers.
            </p>
          </div>

          <div className="space-y-3">
            {aiConfig.knowledgeBases.map((kb, idx) => (
              <label
                key={idx}
                className={`flex items-center justify-between p-3.5 rounded-lg border cursor-pointer transition-all ${
                  kb.enabled ? 'border-[#0052CC]/30 bg-[#F4F8FD]' : 'border-[#EAEAEA] bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={kb.enabled}
                    onChange={() => handleToggleKB(idx)}
                    className="w-4 h-4 text-[#0052CC] rounded"
                  />
                  <span className="text-[13px] font-medium text-[#1E293B]">{kb.name}</span>
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                  kb.enabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                }`}>
                  {kb.enabled ? 'Vector Indexed & Active' : 'Offline'}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-medium rounded-lg shadow-sm"
          >
            Save AI Tutor Settings
          </button>
        </div>
      </form>
    </div>
  );
};
