import React from 'react';
import {
  X,
  BookOpen,
  CheckCircle2,
  Shield,
  HeartHandshake,
  FileCheck,
  AlertOctagon,
  Users,
} from 'lucide-react';

interface CommunityGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommunityGuidelinesModal: React.FC<CommunityGuidelinesModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  const guidelines = [
    {
      num: 1,
      title: 'Keep discussions strictly relevant to UPSC & competitive learning',
      desc: 'All questions, diagrams and peer reviews must pertain to General Studies, Optionals, Essay writing, or civil services strategy.',
    },
    {
      num: 2,
      title: 'Respect all fellow aspirants',
      desc: 'Treat every candidate with collegiate dignity. Constructive academic critiques of answer drafts are welcomed; personal denigration is strictly prohibited.',
    },
    {
      num: 3,
      title: 'Zero tolerance for abusive, hateful or harassing language',
      desc: 'Do not post discriminatory, communal, gender-biased, or profanity-laden comments in discussion threads or answers.',
    },
    {
      num: 4,
      title: 'No unrelated advertisements, commercial links or piracy',
      desc: 'Do not promote coaching institutes, paid Telegram channels, commercial courses, or distribute pirated PDFs.',
    },
    {
      num: 5,
      title: 'Do not expose another person’s private information',
      desc: 'Never publish private mobile numbers, personal email addresses, roll numbers, or personal identity documents.',
    },
    {
      num: 6,
      title: 'Do not impersonate other people or officials',
      desc: 'Using names of serving civil servants, UPSC board members, or coaching founders in your avatar is not permitted.',
    },
    {
      num: 7,
      title: 'Share verified information and authentic citations',
      desc: 'Quote primary sources where feasible (Constitution of India, PIB, Supreme Court Law Reports, Economic Survey, NCERTs). Clearly label speculation or opinion.',
    },
    {
      num: 8,
      title: 'Respect academic disagreements & multi-perspective debates',
      desc: 'Civil services exams value balanced, constitutional, multi-dimensional answers. Engage divergent academic interpretations with maturity and evidence.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="relative w-full max-w-xl bg-white rounded-3xl border border-[#E8EBF0] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 my-8">
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-[#257AF3] to-[#7046DC] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-xs flex items-center justify-center border border-white/20">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-black tracking-tight">Academic Community Guidelines</h2>
              <p className="text-xs text-blue-100">
                Ethical standards for the Notutorr All-India Aspirant Network
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
          <div className="p-3.5 rounded-2xl bg-[#E7EFFC] border border-[#D0E1FD] text-xs text-[#191919] leading-relaxed flex items-start gap-2.5">
            <Shield className="w-4 h-4 text-[#257AF3] shrink-0 mt-0.5" />
            <p>
              Notutorr Group Discussions is an educational sanctuary engineered solely for UPSC aspirants. These 8 foundational principles protect academic rigor and mutual respect across India.
            </p>
          </div>

          <div className="space-y-3">
            {guidelines.map((g) => (
              <div
                key={g.num}
                className="p-3.5 rounded-2xl border border-[#E8EBF0] bg-[#FAFCFF] flex items-start gap-3"
              >
                <span className="w-6 h-6 rounded-full bg-[#257AF3] text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                  {g.num}
                </span>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#191919]">{g.title}</h4>
                  <p className="text-[11px] text-[#475569] leading-relaxed">{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#FAFCFF] border-t border-[#E8EBF0] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#257AF3] hover:bg-blue-600 text-white font-bold text-xs shadow-xs transition-all cursor-pointer"
          >
            I Understand &amp; Agree
          </button>
        </div>
      </div>
    </div>
  );
};
