import { LegalDocsConfig } from '../types/legalDocs';

const STORAGE_KEY = 'notutorr_admin_legal_docs';
export const LEGAL_DOCS_UPDATED_EVENT = 'notutorr:legal_docs_updated';

export const DEFAULT_LEGAL_DOCS: LegalDocsConfig = {
  terms: {
    version: 'Version 2.4',
    effectiveDate: 'January 2026',
    complianceNotice: 'Compliant with Indian Digital Personal Data Protection (DPDP) Act & IT Act 2000',
    sections: [
      {
        id: 'terms-1',
        title: '1. Acceptance of Academic Platform Terms',
        content:
          'By accessing or subscribing to NOTUTORR IAS ("the Platform"), you agree to abide by these Terms & Conditions. This workspace is provided exclusively for bona fide candidates preparing for the Union Public Service Commission Civil Services Examination (UPSC CSE) and State PSC examinations.',
      },
      {
        id: 'terms-2',
        title: '2. Intellectual Property & Study Materials',
        content:
          'All lecture series, test papers, model answers, synopses, and AI tutor models made available on NOTUTORR IAS are the intellectual property of Notutorr Academy. Unauthorized redistribution, piracy, recording, or commercial resale of proprietary test series and mentorship content is strictly prohibited.',
      },
      {
        id: 'terms-3',
        title: '3. Peer Conduct & Group Discussions',
        content:
          'Aspirants must maintain the highest standards of civil discourse, mutual respect, and academic integrity in Group Discussions, peer review forums, and answer evaluation threads. Zero tolerance is enforced for harassment, spam, or promotional material.',
      },
      {
        id: 'terms-4',
        title: '4. Subscriptions, Refunds & Cancellations',
        content:
          'Subscription fees (Free, Basic ₹99/mo, Pro ₹249/mo, Premium ₹499/mo) are billed on a recurring monthly cycle. You may cancel your subscription anytime via Account Settings without penalty. A 7-day money-back guarantee applies to new subscription activations.',
      },
      {
        id: 'terms-5',
        title: '5. Academic Disclaimer & Non-Affiliation',
        content:
          'NOTUTORR IAS is an independent academic preparation and mentorship platform. It is not affiliated with or endorsed by the Union Public Service Commission (UPSC) or any government agency. Official syllabus and notifications are governed by upsc.gov.in.',
      },
    ],
  },
  privacy: {
    version: 'Version 2.4',
    effectiveDate: 'Strict Student Privacy Standard · January 2026',
    complianceNotice: 'Compliant with Indian Digital Personal Data Protection (DPDP) Act 2023',
    sections: [
      {
        id: 'priv-1',
        title: '1. Zero Data-Selling & Strict Confidentiality',
        content:
          "NOTUTORR IAS does not sell, rent, or monetize your personal profile data, study schedules, or exam analytics to third-party ad networks. We believe an aspirant's study sanctuary must remain 100% private and distraction-free.",
      },
      {
        id: 'priv-2',
        title: '2. Complete Privacy for Your Daily Journal & Habits',
        content:
          'Your daily reflections, mental wellness logs, study habit completions, and private notebooks are encrypted end-to-end. Notutorr faculty and mentors cannot access your private journal entries unless you explicitly share an excerpt for mentorship advice.',
      },
      {
        id: 'priv-3',
        title: '3. Test Series Performance & AI Evaluation Data',
        content:
          'Test scores and mock answer evaluations are utilized solely to generate personalized weak-area diagnostics and preparation suggestions. Anonymous benchmarking is aggregated across cohorts to compute percentile ranks without exposing your identity.',
      },
      {
        id: 'priv-4',
        title: '4. Data Portability & Right to Erasure',
        content:
          'You retain full ownership of your notes, journal logs, and answer drafts. You may export your entire workspace data at any time or request complete account deletion via Settings or Help Desk support.',
      },
      {
        id: 'priv-5',
        title: '5. Security Protocols & Encryption Standards',
        content:
          'All communications and database records are secured using TLS 1.3 encryption in transit and AES-256 encryption at rest. Regular security audits are conducted to ensure the safety and sanctity of your learning data.',
      },
    ],
  },
  updatedAt: new Date().toISOString(),
  updatedBy: 'Academy Administration',
};

export const legalDocsService = {
  getLegalDocs(): LegalDocsConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.terms && parsed?.privacy) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Failed to load legal docs from storage:', err);
    }
    return DEFAULT_LEGAL_DOCS;
  },

  saveLegalDocs(config: LegalDocsConfig): void {
    try {
      const updatedConfig: LegalDocsConfig = {
        ...config,
        updatedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedConfig));
      window.dispatchEvent(new CustomEvent(LEGAL_DOCS_UPDATED_EVENT, { detail: updatedConfig }));
    } catch (err) {
      console.error('Failed to save legal docs to storage:', err);
    }
  },

  resetToDefaults(): LegalDocsConfig {
    try {
      localStorage.removeItem(STORAGE_KEY);
      window.dispatchEvent(
        new CustomEvent(LEGAL_DOCS_UPDATED_EVENT, { detail: DEFAULT_LEGAL_DOCS })
      );
    } catch (err) {
      console.error('Failed to reset legal docs:', err);
    }
    return DEFAULT_LEGAL_DOCS;
  },
};
