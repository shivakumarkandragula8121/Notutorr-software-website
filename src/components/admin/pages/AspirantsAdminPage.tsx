import React, { useState } from 'react';
import {
  Users,
  Search,
  Award,
  ShieldCheck,
  Check,
  Mail,
  Phone,
  Calendar,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface MockAspirantStudent {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  targetYear: string;
  optionalSubject: string;
  planName: 'Free' | 'Basic' | 'Pro' | 'Premium';
  joinedDate: string;
  currentStreakDays: number;
}

const INITIAL_STUDENTS: MockAspirantStudent[] = [
  {
    id: 'ASP-10492',
    name: 'Shivakumar Kandragula',
    email: 'shivakumar.k@gmail.com',
    phone: '+91 98480 22338',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    targetYear: 'UPSC CSE 2027',
    optionalSubject: 'Geography',
    planName: 'Basic',
    joinedDate: '2026-08-14',
    currentStreakDays: 14,
  },
  {
    id: 'ASP-10493',
    name: 'Pooja Sharma',
    email: 'pooja.sharma@outlook.com',
    phone: '+91 97110 44921',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&q=80',
    targetYear: 'UPSC CSE 2027',
    optionalSubject: 'Sociology',
    planName: 'Pro',
    joinedDate: '2026-09-02',
    currentStreakDays: 28,
  },
  {
    id: 'ASP-10494',
    name: 'Ravi Teja',
    email: 'ravi.teja@gmail.com',
    phone: '+91 99088 12345',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    targetYear: 'UPSC CSE 2027',
    optionalSubject: 'Anthropology',
    planName: 'Premium',
    joinedDate: '2026-07-20',
    currentStreakDays: 45,
  },
  {
    id: 'ASP-10495',
    name: 'Ananya Deshmukh',
    email: 'ananya.deshmukh@gmail.com',
    phone: '+91 94401 77889',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    targetYear: 'UPSC CSE 2027',
    optionalSubject: 'Public Administration',
    planName: 'Free',
    joinedDate: '2026-10-10',
    currentStreakDays: 5,
  },
];

export const AspirantsAdminPage: React.FC = () => {
  const [students, setStudents] = useState<MockAspirantStudent[]>(INITIAL_STUDENTS);
  const [search, setSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleUpdatePlan = (studentId: string, newPlan: MockAspirantStudent['planName']) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, planName: newPlan } : s))
    );
    showToast(`Subscription plan updated to ${newPlan}!`);
  };

  const filtered = students.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      s.id.toLowerCase().includes(search.toLowerCase()) ||
      s.optionalSubject.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl">👤</span>
            <h1 className="text-xl font-bold text-[#0F172A] tracking-tight">Aspirants Directory & Subscriptions</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Search enrolled aspirants, inspect preparation metrics, and manage plan tier assignments (Free, Basic, Pro, Premium).
          </p>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[260px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by name, email, ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-white outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs divide-y divide-slate-100">
        {filtered.map((s) => {
          const planBadge =
            s.planName === 'Premium'
              ? 'bg-amber-100 text-amber-800 border-amber-300'
              : s.planName === 'Pro'
              ? 'bg-purple-100 text-purple-800 border-purple-300'
              : s.planName === 'Basic'
              ? 'bg-blue-100 text-blue-800 border-blue-300'
              : 'bg-slate-100 text-slate-600 border-slate-300';

          return (
            <div
              key={s.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
            >
              <div className="flex items-center gap-3">
                <img
                  src={s.avatar}
                  alt={s.name}
                  className="w-10 h-10 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900">{s.name}</span>
                    <span className="text-[10px] font-mono text-slate-400">{s.id}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                    <span>{s.email}</span>
                    <span>·</span>
                    <span>Optional: {s.optionalSubject}</span>
                    <span>·</span>
                    <span className="text-amber-600 font-semibold">{s.currentStreakDays}d streak</span>
                  </div>
                </div>
              </div>

              {/* Plan Management Controls */}
              <div className="flex items-center gap-3 self-end sm:self-auto">
                <div className="text-right">
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${planBadge}`}>
                    {s.planName} Plan
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={s.planName}
                    onChange={(e) =>
                      handleUpdatePlan(s.id, e.target.value as MockAspirantStudent['planName'])
                    }
                    className="px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white font-medium outline-none focus:border-[#2563EB] cursor-pointer"
                  >
                    <option value="Free">Free</option>
                    <option value="Basic">Basic (₹99)</option>
                    <option value="Pro">Pro (₹249)</option>
                    <option value="Premium">Premium (₹499)</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleUpdatePlan(s.id, 'Premium')}
                    className="px-2.5 py-1 text-[11px] bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded-lg font-semibold cursor-pointer"
                    title="Grant Premium Access"
                  >
                    ★ Upgrade
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 bg-slate-900 text-white text-xs px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
