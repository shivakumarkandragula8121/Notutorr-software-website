import React, { useState } from 'react';
import {
  User,
  Mail,
  Award,
  BookOpen,
  Calendar,
  Save,
  Check,
  ShieldCheck,
} from 'lucide-react';
import { AspirantProfile } from '../../types';
import { NotutorrWatermarkFooter } from '../layout/NotutorrWatermarkFooter';

interface MyProfileViewProps {
  profile: AspirantProfile;
  onUpdateProfile: (updated: Partial<AspirantProfile>) => void;
}

export const MyProfileView: React.FC<MyProfileViewProps> = ({
  profile,
  onUpdateProfile,
}) => {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [examTarget, setExamTarget] = useState(profile.examTarget);
  const [optionalSubject, setOptionalSubject] = useState(profile.optionalSubject);
  const [attemptTarget, setAttemptTarget] = useState(profile.attemptTarget);
  const [mentorName, setMentorName] = useState(profile.mentorName);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      email,
      examTarget,
      optionalSubject,
      attemptTarget,
      mentorName,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8EAF0] pb-5">
        <div>
          <h1 className="text-2xl font-bold text-[#202124]">
            Aspirant Profile & UPSC Registration
          </h1>
          <p className="text-xs text-[#747B86] mt-1">
            Manage your personal credentials, target CSE attempt, and mentor allocation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[#2563EB] bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            Verified Aspirant #{profile.aspirantId}
          </span>
        </div>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-lg flex items-center gap-2 border border-emerald-200">
          <Check className="w-4 h-4 text-emerald-600" />
          Profile updated successfully! All workspace modules are synced.
        </div>
      )}

      {/* Profile Overview Card */}
      <div className="p-6 bg-white rounded-xl border border-[#E8EAF0] shadow-2xs flex flex-col sm:flex-row items-center gap-6">
        <img
          src={profile.avatarUrl}
          alt={profile.name}
          className="w-20 h-20 rounded-2xl object-contain border border-[#E8EAF0] p-1 bg-white shadow-xs"
        />

        <div className="flex-1 text-center sm:text-left space-y-1">
          <h2 className="text-lg font-bold text-[#202124]">
            {profile.name}
          </h2>
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-[#747B86]">
            <span>{profile.email}</span>
            <span>·</span>
            <span className="font-semibold text-[#2563EB]">{profile.optionalSubject}</span>
            <span>·</span>
            <span>{profile.examTarget}</span>
          </div>
          <div className="text-[11px] text-[#747B86] pt-1">
            Assigned Mentor: <strong className="text-[#202124]">{profile.mentorName}</strong>
          </div>
        </div>

        <div className="text-center p-3 rounded-lg bg-[#F7F8FA] border border-[#E8EAF0] min-w-[130px]">
          <div className="text-[10px] uppercase font-semibold text-[#747B86]">Study Streak</div>
          <div className="text-xl font-bold font-mono text-amber-600 mt-0.5">
            {profile.currentStreakDays} Days
          </div>
          <div className="text-[10px] text-emerald-600">Active Daily Log</div>
        </div>
      </div>

      {/* Edit Form */}
      <form onSubmit={handleSave} className="p-6 bg-white rounded-xl border border-[#E8EAF0] shadow-2xs space-y-5 text-xs">
        <h3 className="text-sm font-bold text-[#202124]">
          UPSC Examination Credentials
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Full Legal Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Registered Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Target UPSC CSE Examination
            </label>
            <select
              value={examTarget}
              onChange={(e) => setExamTarget(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white"
            >
              <option value="UPSC CSE 2026">UPSC CSE 2026</option>
              <option value="UPSC CSE 2027">UPSC CSE 2027</option>
              <option value="UPSC CSE 2028">UPSC CSE 2028</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Optional Subject Paper
            </label>
            <select
              value={optionalSubject}
              onChange={(e) => setOptionalSubject(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white"
            >
              <option value="Geography Optional">Geography Optional</option>
              <option value="Political Science & IR (PSIR)">Political Science & IR (PSIR)</option>
              <option value="Sociology Optional">Sociology Optional</option>
              <option value="History Optional">History Optional</option>
              <option value="Anthropology Optional">Anthropology Optional</option>
              <option value="Public Administration">Public Administration</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Attempt Category
            </label>
            <select
              value={attemptTarget}
              onChange={(e) => setAttemptTarget(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white"
            >
              <option value="1st Attempt">1st Attempt</option>
              <option value="2nd Attempt">2nd Attempt</option>
              <option value="3rd Attempt">3rd Attempt</option>
              <option value="4th+ Attempt">4th+ Attempt</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#202124] mb-1">
              Assigned IAS Strategy Mentor
            </label>
            <input
              type="text"
              value={mentorName}
              onChange={(e) => setMentorName(e.target.value)}
              className="w-full p-2 bg-[#F7F8FA] border border-[#E8EAF0] rounded-lg focus:bg-white focus:border-[#2563EB]"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-[#E8EAF0] flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* NOTUTORR ACADEMY WATERMARK FOOTER */}
      <NotutorrWatermarkFooter
        className="mt-6"
        text="Notutorr IAS Academy · Verified Aspirant Credentials & Enrollment Registry"
      />
    </div>
  );
};
