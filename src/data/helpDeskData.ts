import { HelpCategoryItem } from '../types/helpDesk';

export const HELP_CATEGORIES: HelpCategoryItem[] = [
  {
    id: 'course-subscription',
    title: 'Course & Subscription',
    description: 'Enrollment, access, renewal and refunds.',
    iconName: 'PlaySquare',
    pastelBg: 'bg-blue-50 text-blue-600 border border-blue-200/70',
    iconColor: 'text-blue-600',
    borderHover: 'hover:border-blue-300 hover:shadow-blue-500/10',
    faqs: [
      {
        question: 'How do I upgrade or change my subscription plan?',
        answer: 'You can change your membership at any time from My Profile -> Upgrade Plan. Plan upgrades take effect immediately, unlocking additional features across the platform instantly.',
      },
      {
        question: 'Will my access to previous course materials expire after renewal?',
        answer: 'No. All syllabus notes, saved revision binders, and completed tests remain archived in your student account as long as your subscription is active.',
      },
      {
        question: 'What is Notutorr’s refund policy for paid tiers?',
        answer: 'We provide a hassle-free 7-day money-back guarantee for initial subscriptions. If you are not completely satisfied, submit a ticket under Payments & Billing within 7 days of purchase.',
      },
      {
        question: 'How do I access newly updated lecture masterclasses for UPSC 2027?',
        answer: 'New lecture additions appear automatically in Learning Space under the respective subject module. Premium Plan subscribers enjoy unrestricted access to all 19 subject video series.',
      },
    ],
  },
  {
    id: 'payments-billing',
    title: 'Payments & Billing',
    description: 'Payment status, invoices, GST and refunds.',
    iconName: 'CreditCard',
    pastelBg: 'bg-purple-50 text-purple-600 border border-purple-200/70',
    iconColor: 'text-purple-600',
    borderHover: 'hover:border-purple-300 hover:shadow-purple-500/10',
    faqs: [
      {
        question: 'Where can I download my official GST tax invoices?',
        answer: 'GST tax invoices are generated automatically upon successful payment. You can download PDF copies directly from My Profile -> Invoices & Receipts or request a duplicate via support ticket.',
      },
      {
        question: 'Amount was deducted from bank, but my plan did not upgrade.',
        answer: 'Bank gateways occasionally experience temporary sync delays (usually resolving in 10–15 minutes). If your status remains un-updated after 30 minutes, raise a ticket with your Bank Reference Number / UTR for instant verification.',
      },
      {
        question: 'Which payment instruments are accepted?',
        answer: 'Notutorr accepts all major Indian payment methods: UPI (Google Pay, PhonePe, Paytm, BHIM), RuPay/Visa/MasterCard Debit & Credit cards, and Net Banking across 50+ major banks.',
      },
      {
        question: 'Can I request institutional billing for library or study group licenses?',
        answer: 'Yes, special institutional vouchers and group study rates are available. Submit a query with your institution name and aspirant cohort size.',
      },
    ],
  },
  {
    id: 'account-login',
    title: 'Account & Login',
    description: 'Login issues, password reset and profile updates.',
    iconName: 'UserCheck',
    pastelBg: 'bg-emerald-50 text-emerald-600 border border-emerald-200/70',
    iconColor: 'text-emerald-600',
    borderHover: 'hover:border-emerald-300 hover:shadow-emerald-500/10',
    faqs: [
      {
        question: 'How do I update my registered email or mobile details?',
        answer: 'Navigate to My Profile in the left sidebar and click "Edit Profile Credentials". For security, an OTP verification link will be sent to your primary email before updates are saved.',
      },
      {
        question: 'Can I use Notutorr simultaneously on multiple desktop devices?',
        answer: 'Your subscription permits login across your registered personal laptop and desktop. If a concurrent third device is detected, previous active sessions are automatically closed for account safety.',
      },
      {
        question: 'How do I update my DAF preferences and Optional subject?',
        answer: 'Open My Profile -> Candidate Credentials to adjust your Optional Subject, Target CSE Year, Medium of Examination, and Cadre Preferences at any point in your preparation.',
      },
      {
        question: 'My account was temporarily locked due to multiple login attempts.',
        answer: 'Accounts automatically unlock after 15 minutes. To regain access immediately, trigger a secure password reset link to your registered email address.',
      },
    ],
  },
  {
    id: 'study-material',
    title: 'Study Material',
    description: 'Access to PDFs, videos and resources.',
    iconName: 'BookOpen',
    pastelBg: 'bg-orange-50 text-orange-600 border border-orange-200/70',
    iconColor: 'text-orange-600',
    borderHover: 'hover:border-orange-300 hover:shadow-orange-500/10',
    faqs: [
      {
        question: 'How do I download high-yield quick revision synopses and mindmaps?',
        answer: 'Inside Learning Space, open any subject module and click the lightning "Revision Notes" icon on any topic row to open and download the official PDF synopsis.',
      },
      {
        question: 'Why are comprehensive notes copy-protected?',
        answer: 'To protect intellectual property and ensure accurate UPSC evaluation data, comprehensive core dossiers are rendered in a high-security reader. Formatted study prints can be generated directly.',
      },
      {
        question: 'Are Current Affairs dossiers updated daily?',
        answer: 'Yes! The Notutorr editorial board publishes daily PIB, Hindu, and Indian Express editorial analyses each morning with both Prelims facts and Mains question-answer frameworks.',
      },
      {
        question: 'Can I access downloaded study materials when offline?',
        answer: 'Yes. Any downloaded PDF summaries, PYQs, and cached study plans remain fully readable locally within your desktop installation.',
      },
    ],
  },
  {
    id: 'tests-performance',
    title: 'Tests & Performance',
    description: 'Test access, results and analytics.',
    iconName: 'ClipboardCheck',
    pastelBg: 'bg-rose-50 text-rose-600 border border-rose-200/70',
    iconColor: 'text-rose-600',
    borderHover: 'hover:border-rose-300 hover:shadow-rose-500/10',
    faqs: [
      {
        question: 'How does the 6-Parameter AI Paper Valuation evaluate Mains answers?',
        answer: 'Our proprietary model assesses answers across Introduction Relevance, Body Argumentation & Dimensions, Directive Word Alignment (Critically Examine/Discuss), Case Laws & Committee Citations, Diagrammatic Presentation, and Conclusion Depth.',
      },
      {
        question: 'What is the marking scheme for the Prelims 120-min Simulator?',
        answer: 'The simulator exactly matches the UPSC CSE Prelims pattern: +2.0 marks for correct answers and -0.66 marks for negative deductions, with real-time percentile distribution against national peers.',
      },
      {
        question: 'How do I generate and export my 4-tier Progress Report Card?',
        answer: 'Navigate to Aspirants Performance -> Download Performance Report to export comprehensive Daily, Weekly, Monthly, and Overall preparation analytics.',
      },
      {
        question: 'Can I review my answer sheet and model answers after test submission?',
        answer: 'Yes. Full question synopsis, examiner model solutions, and topic deficiency breakdowns are accessible in Test Series immediately following test submission.',
      },
    ],
  },
  {
    id: 'technical-support',
    title: 'Technical Support',
    description: 'App/website issues, bugs and other technical help.',
    iconName: 'Settings',
    pastelBg: 'bg-indigo-50 text-indigo-600 border border-indigo-200/70',
    iconColor: 'text-indigo-600',
    borderHover: 'hover:border-indigo-300 hover:shadow-indigo-500/10',
    faqs: [
      {
        question: 'Application appears blank or fails to load syllabus assets.',
        answer: 'Ensure your internet connection is active. You can perform a quick hot reload using Ctrl+R (or Cmd+R) or clear temporary session cache in Settings -> Clear Cached Data.',
      },
      {
        question: 'Video masterclasses are buffering on low internet speeds.',
        answer: 'Click the video player settings gear to switch stream resolution between 360p, 720p, and 1080p, or download the topic revision synopsis for bandwidth-free study.',
      },
      {
        question: 'Global keyboard shortcuts (Cmd/Ctrl+K, 1-9) are not responding.',
        answer: 'Verify that an active text input or textarea does not have keyboard focus. Clicking anywhere on the canvas or pressing Escape restores global shortcut listeners.',
      },
      {
        question: 'How do I report a suspected typo or error in a PYQ model answer?',
        answer: 'Click "Raise a Ticket", select Technical / Academic Support, and input the Question ID with your suggested correction. Our academic board reviews all reports within 24 hours.',
      },
    ],
  },
];
