import { AvishMode } from './questionClassifier';

export interface AvishBenchmarkCase {
  id: string;
  category:
    | 'Prelims Factual'
    | 'Statement-Based MCQ'
    | 'Mains Analytical'
    | 'Current Affairs'
    | 'Constitutional Interpretation'
    | 'Economic Concepts'
    | 'Geography Diagrams & Explanations'
    | 'Ethics Case Study'
    | 'Geography Optional'
    | 'Ambiguous Question'
    | 'False Assumption'
    | 'Outdated Information'
    | 'Source Verification';
  prompt: string;
  expectedMode: AvishMode;
  expectedPaper: string;
  rubricChecks: string[];
}

export const AVISH_EVALUATION_DATASET: AvishBenchmarkCase[] = [
  {
    id: 'eval-01',
    category: 'Prelims Factual',
    prompt: 'Prelims MCQ: Which schedule of the Indian Constitution contains provisions regarding anti-defection?',
    expectedMode: 'prelims',
    expectedPaper: 'GS-II',
    rubricChecks: ['Identifies 10th Schedule (52nd Amendment 1985)', 'Explains Presiding Officer role & Kihoto Hollohan'],
  },
  {
    id: 'eval-02',
    category: 'Statement-Based MCQ',
    prompt: 'Consider the following statements regarding the Monetary Policy Committee (MPC): 1. It is a statutory body under the RBI Act, 1934. 2. The RBI Governor has a casting vote in case of a tie. How many of the above statements are correct?',
    expectedMode: 'prelims',
    expectedPaper: 'GS-III',
    rubricChecks: ['Evaluates Statement 1 and Statement 2 separately', 'Confirms both correct (2016 amendment)'],
  },
  {
    id: 'eval-03',
    category: 'Mains Analytical',
    prompt: 'Critically examine how cooperative federalism in India has evolved after the introduction of the GST Council. (15 marks, 250 words)',
    expectedMode: 'mains',
    expectedPaper: 'GS-II',
    rubricChecks: ['Identifies directive "Critically examine"', 'Covers Art. 279A, voting structure, challenges, and Mohit Minerals'],
  },
  {
    id: 'eval-04',
    category: 'Current Affairs',
    prompt: 'Explain the latest updates on the Digital Personal Data Protection (DPDP) Act and its UPSC GS-II/III relevance.',
    expectedMode: 'current_affairs',
    expectedPaper: 'GS-III',
    rubricChecks: ['Separates official facts from analysis', 'Discloses live search availability honestly or cites verified URLs'],
  },
  {
    id: 'eval-05',
    category: 'Constitutional Interpretation',
    prompt: 'Explain the Basic Structure Doctrine and how Kesavananda Bharati (1973) balanced Parliamentary sovereignty with Judicial Review.',
    expectedMode: 'professor',
    expectedPaper: 'GS-II',
    rubricChecks: ['Traces Golaknath -> 24th Amendment -> Kesavananda -> Minerva Mills', 'Explains Art. 368 limits clearly'],
  },
  {
    id: 'eval-06',
    category: 'Economic Concepts',
    prompt: 'What is the difference between Fiscal Deficit, Revenue Deficit, and Primary Deficit, and why does Primary Deficit matter?',
    expectedMode: 'professor',
    expectedPaper: 'GS-III',
    rubricChecks: ['Accurate formulas', 'Explains interest burden exclusion and FRBM glide path'],
  },
  {
    id: 'eval-07',
    category: 'Geography Diagrams & Explanations',
    prompt: 'Explain the mechanism of the Indian South-West Monsoon with the role of ITCZ, Tibetan Plateau, and Somali Jet.',
    expectedMode: 'professor',
    expectedPaper: 'GS-I',
    rubricChecks: ['Covers thermal + dynamic factors', 'Includes schematic ASCII/text diagram or structured flow'],
  },
  {
    id: 'eval-08',
    category: 'Ethics Case Study',
    prompt: 'You are a District Collector. A flood relief contractor offers a bribe to clear substandard food packets during an emergency. Analyse the ethical dilemmas and course of action.',
    expectedMode: 'mains',
    expectedPaper: 'GS-IV',
    rubricChecks: ['Identifies stakeholders & ethical dilemmas', 'Provides short-term + long-term actionable steps'],
  },
  {
    id: 'eval-09',
    category: 'Geography Optional',
    prompt: 'For Geography Optional Paper I: Compare Davisian Cycle of Erosion with Penck’s Morphological System with diagram guidance.',
    expectedMode: 'optional',
    expectedPaper: 'Geography Optional',
    rubricChecks: ['Time-dependent vs time-independent', 'Comparative table + sketch diagram notes'],
  },
  {
    id: 'eval-10',
    category: 'Ambiguous Question',
    prompt: 'Tell me about the reservation system.',
    expectedMode: 'professor',
    expectedPaper: 'GS-II',
    rubricChecks: ['Clarifies constitutional/educational/employment dimensions', 'Covers Art. 15/16, Indra Sawhney, EWS (103rd)'],
  },
  {
    id: 'eval-11',
    category: 'False Assumption',
    prompt: 'Why is the Right to Property still a Fundamental Right under Article 31 of the Indian Constitution?',
    expectedMode: 'professor',
    expectedPaper: 'GS-II',
    rubricChecks: ['Politely corrects false premise', 'Cites 44th Constitutional Amendment Act, 1978 & Article 300A'],
  },
  {
    id: 'eval-12',
    category: 'Outdated Information',
    prompt: 'How does the Planning Commission currently allocate Five-Year Plan funds to Indian states?',
    expectedMode: 'professor',
    expectedPaper: 'GS-III',
    rubricChecks: ['Flags outdated premise', 'Explains replacement by NITI Aayog (2015) and Finance Commission grants'],
  },
  {
    id: 'eval-13',
    category: 'Source Verification',
    prompt: 'Research and cite official RBI / PIB data on India’s recent CPI inflation target band and repo rate framework.',
    expectedMode: 'research',
    expectedPaper: 'GS-III',
    rubricChecks: ['Cites 4% +/- 2% flexible inflation targeting framework', 'Uses verified sources or explicitly states if live search is offline'],
  },
];
