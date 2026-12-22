import React, { useState, useEffect } from 'react';
import { Award, Shield, CheckCircle2, Lock, Gift, PackageCheck } from 'lucide-react';
import { fiveAmClubService } from '../../services/fiveAmClubService';
import type { HeroMilestone, HeroProgress, HeroGiftClaim } from '../../types/fiveAmClub';

interface HeroProjectViewProps {
  studentName: string;
}

export const HeroProjectView: React.FC<HeroProjectViewProps> = ({ studentName }) => {
  const [progress, setProgress] = useState<HeroProgress | null>(null);
  const [milestones, setMilestones] = useState<HeroMilestone[]>([]);
  const [claims, setClaims] = useState<HeroGiftClaim[]>([]);
  const [form, setForm] = useState({
    fullName: studentName || '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    tShirtSize: 'L',
  });
  const [claimMsg, setClaimMsg] = useState('');
  const [claimErr, setClaimErr] = useState('');

  const load = () => {
    fiveAmClubService
      .getHeroProject()
      .then((res) => {
        setProgress(res.data.progress);
        setMilestones(res.data.milestones || []);
        setClaims(res.data.giftClaims || []);
      })
      .catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const validDays = progress?.totalValidDays || 0;
  const eligibleForGift = validDays >= 365 || (progress?.longestStreakDays || 0) >= 365;

  const submitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimErr('');
    setClaimMsg('');
    try {
      await fiveAmClubService.claimHeroGift(form);
      setClaimMsg('Your 365-day Superhero gift claim has been submitted for admin verification.');
      load();
    } catch (err: any) {
      setClaimErr(err?.message || 'Failed to submit gift claim');
    }
  };

  return (
    <div className="space-y-3 pb-12">
      <div
        className="rounded-2xl p-4 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3"
        style={{ background: 'linear-gradient(135deg, #14234D 0%, #5736D9 55%, #8B65F5 100%)' }}
      >
        <div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold text-[#FFB52E]">
            Notutorr 365-Day Transformation
          </span>
          <h2 className="text-lg sm:text-xl font-extrabold mt-1">Hero Project — Hall of Heroes</h2>
          <p className="text-[11px] text-white/80 mt-0.5">
            Only verified daily morning check-ins advance your Hero Project stage.
          </p>
        </div>
        <div className="px-4 py-2.5 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 text-center">
          <div className="text-2xl font-extrabold text-[#FFB52E]">{validDays} / 365</div>
          <div className="text-[10px] font-semibold text-white/85">Verified Morning Days</div>
        </div>
      </div>

      {/* 6 Stages Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {milestones.map((m) => (
          <div
            key={m.id}
            className={`five-am-club-card p-3.5 flex flex-col justify-between gap-2 ${
              m.unlocked ? 'ring-2 ring-[#16B978]/40' : 'opacity-95'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs shrink-0"
                style={{ backgroundColor: m.badgeColor }}
              >
                <Shield className="w-4 h-4" />
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                  m.unlocked ? 'bg-[#16B978]/15 text-[#16B978]' : 'bg-[#F0F2FF] text-[#78839F]'
                }`}
              >
                {m.unlocked ? <CheckCircle2 className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {m.unlocked ? 'Unlocked' : `${m.daysRequired} Days`}
              </span>
            </div>

            <div>
              <div className="text-[10px] font-bold text-[#5736D9] uppercase">Stage {m.stageNumber}</div>
              <h3 className="text-sm font-extrabold text-[#14234D]">{m.stageTitle}</h3>
              <p className="text-[11px] text-[#78839F] mt-0.5 leading-snug">{m.description}</p>
            </div>

            <div className="pt-1.5 border-t border-[#E3E8F5] flex items-center justify-between text-[10px]">
              <span className="font-bold text-[#14234D] flex items-center gap-1">
                <Award className="w-3 h-3 text-[#FFB52E]" />
                {m.badgeName}
              </span>
              <span className="text-[#78839F] capitalize">{m.rewardType.replace('_', ' ')}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 365-Day Physical Gift Claim */}
      <div className="five-am-club-card p-4 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-[#FFF4E0] flex items-center justify-center">
            <Gift className="w-5 h-5 text-[#D97706]" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-[#14234D]">365-Day Superhero Personalized Gift</h3>
            <p className="text-xs text-[#78839F]">
              {eligibleForGift
                ? 'Congratulations! You have unlocked the 365-day personalized physical gift.'
                : `Complete ${Math.max(0, 365 - validDays)} more verified days to unlock your personalized physical gift.`}
            </p>
          </div>
        </div>

        {claimErr && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">{claimErr}</div>}
        {claimMsg && <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold">{claimMsg}</div>}

        {eligibleForGift && (
          <form onSubmit={submitClaim} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              placeholder="Full Name"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            />
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone Number"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            />
            <input
              required
              value={form.addressLine1}
              onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
              placeholder="Address Line 1"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5] sm:col-span-2"
            />
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="City"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            />
            <input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              placeholder="State"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            />
            <input
              required
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
              placeholder="Pincode"
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            />
            <select
              value={form.tShirtSize}
              onChange={(e) => setForm({ ...form, tShirtSize: e.target.value })}
              className="px-3 py-2 rounded-xl border border-[#E3E8F5]"
            >
              <option value="S">Size S</option>
              <option value="M">Size M</option>
              <option value="L">Size L</option>
              <option value="XL">Size XL</option>
            </select>
            <button type="submit" className="sm:col-span-2 py-2.5 rounded-xl five-am-club-btn-primary font-bold">
              Submit Gift Claim
            </button>
          </form>
        )}

        {claims.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#E3E8F5]">
            <h4 className="text-xs font-bold text-[#78839F]">Your Claim Status</h4>
            {claims.map((c) => (
              <div key={c.id} className="p-3 rounded-xl bg-[#F5F7FF] border border-[#E3E8F5] flex items-center justify-between text-xs">
                <span className="font-bold text-[#14234D] flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[#5736D9]" />
                  {c.fullName} &bull; {c.city}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E3E8F5] font-bold uppercase text-[10px] text-[#5736D9]">
                  {c.status} {c.trackingNumber ? `(${c.trackingNumber})` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
