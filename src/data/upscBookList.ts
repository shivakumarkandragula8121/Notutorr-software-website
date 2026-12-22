export interface UpscBookItem {
  subject: string;
  bookName: string;
  author: string;
  priority: 'Must-Read' | 'Supplementary';
  notes: string;
}

export interface UpscBookSection {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  books: UpscBookItem[];
}

export const UPSC_BOOK_LIST_SECTIONS: UpscBookSection[] = [
  {
    id: 'prelims-gs',
    title: 'Prelims — General Studies (Paper I)',
    subtitle: 'High-yield core books for Prelims accuracy (1 source per subject + multiple revisions).',
    badge: 'Prelims GS',
    books: [
      { subject: 'Polity', bookName: 'Indian Polity for Civil Services Examinations', author: 'M. Laxmikanth', priority: 'Must-Read', notes: 'Primary standard book for Prelims & Mains Polity.' },
      { subject: 'Modern History', bookName: 'A Brief History of Modern India (Spectrum)', author: 'Rajiv Ahir / Spectrum', priority: 'Must-Read', notes: 'Best for chronology, acts, reformers & quick revision.' },
      { subject: 'Ancient & Medieval', bookName: 'Old NCERTs: Ancient India & Medieval India', author: 'R.S. Sharma & Satish Chandra', priority: 'Must-Read', notes: 'Terminology, dynasties, administration & culture.' },
      { subject: 'Art & Culture', bookName: 'Indian Art and Culture', author: 'Nitin Singhania', priority: 'Must-Read', notes: 'Architecture, paintings, dances, music & UNESCO sites.' },
      { subject: 'Geography', bookName: 'Certificate Physical and Human Geography', author: 'Goh Cheng Leong (G.C. Leong)', priority: 'Must-Read', notes: 'Landforms, climatology, oceanography & world biomes.' },
      { subject: 'Geography Mapping', bookName: 'Oxford Student Atlas / Orient BlackSwan Atlas', author: 'OUP / Orient BlackSwan', priority: 'Must-Read', notes: 'Daily rivers, passes, national parks & places in news.' },
      { subject: 'Economy', bookName: 'Indian Economy (or Vivek Singh / Ramesh Singh)', author: 'Vivek Singh / Nitin Singhania / Ramesh Singh', priority: 'Must-Read', notes: 'Pick one primary text + Budget & Economic Survey.' },
      { subject: 'Environment', bookName: 'Environment (Shankar IAS / PMF IAS)', author: 'Shankar IAS / PMF IAS', priority: 'Must-Read', notes: 'Ecosystems, biodiversity, acts, COPs & species.' },
      { subject: 'Science & Tech', bookName: 'Science and Technology', author: 'Ravi P. Agrahari', priority: 'Supplementary', notes: 'Pair with NCERT VI–X + ISRO/Biotech/AI current affairs.' },
      { subject: 'Current Affairs', bookName: 'The Hindu / The Indian Express + Yojana & Kurukshetra', author: 'Notutorr Daily CA + Govt. Publications', priority: 'Must-Read', notes: 'Daily GS-mapped current affairs + Prelims Factly.' },
    ],
  },
  {
    id: 'prelims-csat',
    title: 'Prelims — CSAT (Paper II · Qualifying 33%)',
    subtitle: 'Target 95+ consistently in mocks so CSAT never blocks your GS score.',
    badge: 'CSAT',
    books: [
      { subject: 'Quantitative Aptitude', bookName: 'Quantitative Aptitude for Competitive Examinations', author: 'R.S. Aggarwal (S. Chand)', priority: 'Must-Read', notes: 'Core numeracy, number system, percentages & ratios.' },
      { subject: 'Reasoning', bookName: 'Analytical Reasoning', author: 'M.K. Pandey', priority: 'Must-Read', notes: 'Logical deductions, assumptions, syllogisms & puzzles.' },
      { subject: 'CSAT Practice', bookName: 'UPSC CSAT Previous Year Papers (2015–2026)', author: 'UPSC / Notutorr PYQs', priority: 'Must-Read', notes: 'Best benchmark for actual UPSC RC & Quant difficulty.' },
      { subject: 'Verbal & Non-Verbal', bookName: 'A Modern Approach to Verbal & Non-Verbal Reasoning', author: 'R.S. Aggarwal', priority: 'Supplementary', notes: 'Additional reasoning drills if needed.' },
      { subject: 'Comprehension', bookName: 'High School English Grammar & Composition', author: 'Wren & Martin', priority: 'Supplementary', notes: 'Strengthen reading comprehension & inference clarity.' },
    ],
  },
  {
    id: 'ncerts',
    title: 'Subject-Wise NCERT Foundation (Classes 6–12)',
    subtitle: 'Non-negotiable conceptual base before picking up advanced reference books.',
    badge: 'NCERTs (6–12)',
    books: [
      { subject: 'History (New)', bookName: 'Classes VI–VIII (Our Past I–III), IX–X (Contemporary World), XII (Themes in Indian History I–III)', author: 'NCERT', priority: 'Must-Read', notes: 'Builds timeline, themes & visual source familiarity.' },
      { subject: 'Geography', bookName: 'Classes VI–X + XI (Physical Geo, India Physical) + XII (Human Geo, India People & Economy)', author: 'NCERT', priority: 'Must-Read', notes: 'Most direct source for Prelims & GS-1 Geography.' },
      { subject: 'Polity', bookName: 'Classes IX–X (Democratic Politics I–II), XI (Indian Constitution at Work, Political Theory), XII (Politics in India Since Independence)', author: 'NCERT', priority: 'Must-Read', notes: 'Essential conceptual clarity for Constitution & post-1947.' },
      { subject: 'Economics', bookName: 'Classes IX–X + XI (Indian Economic Development) + XII (Introductory Macroeconomics)', author: 'NCERT', priority: 'Must-Read', notes: 'Core macro indicators, banking & fiscal basics.' },
      { subject: 'Art & Culture', bookName: 'Class XI (An Introduction to Indian Art) + Class XII (Living Craft Traditions Ch. 9–10)', author: 'NCERT', priority: 'Must-Read', notes: 'Direct Prelims questions come from Fine Arts Class XI.' },
      { subject: 'Environment & Bio', bookName: 'Class VII (Our Environment) + Class XII Biology (Chapters 13–16: Ecology & Biodiversity)', author: 'NCERT', priority: 'Must-Read', notes: 'Fundamental ecology, food chains & conservation.' },
      { subject: 'Indian Society', bookName: 'Class XI (Understanding Society) + Class XII (Indian Society, Social Change & Development in India)', author: 'NCERT', priority: 'Must-Read', notes: 'Core GS-1 Indian Society & Essay foundation.' },
      { subject: 'Ethics / Psychology', bookName: 'Classes XI–XII Psychology (Selected Chapters on Attitude & EI)', author: 'NCERT', priority: 'Supplementary', notes: 'Attitude, persuasion & emotional intelligence for GS-4.' },
    ],
  },
  {
    id: 'mains-essay',
    title: 'Mains — Essay (Paper I) & Qualifying Languages',
    subtitle: '250-mark Essay multiplier + 300-mark qualifying English & Indian Language papers.',
    badge: 'Essay & Languages',
    books: [
      { subject: 'Essay Strategy', bookName: 'Essays for Civil Services & Other Competitive Examinations', author: 'Pulkit Khare', priority: 'Must-Read', notes: 'Structured frameworks & sample UPSC essays.' },
      { subject: 'Essay Examples', bookName: 'Lexicon for Essay Writing and Ethics', author: 'Chronicle Publications', priority: 'Supplementary', notes: 'Quotes, anecdotes & value-based examples.' },
      { subject: 'Philosophical & Perspective', bookName: 'India After Gandhi (Ramachandra Guha) · The Discovery of India (Nehru) · The Argumentative Indian (Amartya Sen)', author: 'Guha / Nehru / Sen', priority: 'Supplementary', notes: 'Deepens historical, constitutional & pluralistic perspective.' },
      { subject: 'English (Qualifying)', bookName: 'High School English Grammar & Composition + Objective General English', author: 'Wren & Martin / S.P. Bakshi', priority: 'Must-Read', notes: 'Précis writing, comprehension & grammar.' },
      { subject: 'Indian Language', bookName: 'NCERT Language Grammar + State Board Literature + UPSC PYQs', author: 'NCERT / State Boards', priority: 'Must-Read', notes: 'Translation, précis & essay practice.' },
    ],
  },
  {
    id: 'mains-gs1',
    title: 'Mains — General Studies Paper I (250 Marks)',
    subtitle: 'Indian Heritage & Culture, History, World History, Geography & Indian Society.',
    badge: 'Mains GS-I',
    books: [
      { subject: 'Art & Culture', bookName: 'Indian Art and Culture', author: 'Nitin Singhania', priority: 'Must-Read', notes: 'Architecture, literature, performing arts & heritage.' },
      { subject: 'Culture Depth', bookName: 'The Wonder That Was India (Part I & II)', author: 'A.L. Basham / S.A.A. Rizvi', priority: 'Supplementary', notes: 'Civilizational depth for Mains analytical questions.' },
      { subject: 'Modern History', bookName: 'A Brief History of Modern India (Spectrum) + From Plassey to Partition', author: 'Rajiv Ahir / Sekhar Bandyopadhyay', priority: 'Must-Read', notes: 'Spectrum for core + Bandyopadhyay for Mains analysis.' },
      { subject: 'World History', bookName: 'Mastering Modern World History (or Arjun Dev Story of Civilization)', author: 'Norman Lowe / Arjun Dev', priority: 'Must-Read', notes: 'Selective reading for Industrial Rev, World Wars & Cold War.' },
      { subject: 'Geography', bookName: 'Geography of India & World Geography', author: 'Majid Husain / D.R. Khullar', priority: 'Must-Read', notes: 'Resources, industries, monsoon & physical geography.' },
      { subject: 'Indian Society', bookName: 'NCERT Class XII Sociology + Social Problems in India', author: 'NCERT / Ram Ahuja', priority: 'Must-Read', notes: 'Women, urbanization, globalization, communalism & secularism.' },
    ],
  },
  {
    id: 'mains-gs2',
    title: 'Mains — General Studies Paper II (250 Marks)',
    subtitle: 'Constitution, Polity, Governance, Social Justice & International Relations.',
    badge: 'Mains GS-II',
    books: [
      { subject: 'Polity & Constitution', bookName: 'Indian Polity + Introduction to the Constitution of India (Selective)', author: 'M. Laxmikanth / D.D. Basu', priority: 'Must-Read', notes: 'Laxmikanth core + D.D. Basu for constitutional commentary.' },
      { subject: 'Governance', bookName: 'Governance in India + 2nd ARC Summary Reports', author: 'M. Laxmikanth / 2nd ARC', priority: 'Must-Read', notes: 'RTI, Citizen Charters, e-Governance & Civil Service reforms.' },
      { subject: 'Social Justice', bookName: 'Economic Survey (Social Sector) + PIB Government Schemes', author: 'Government of India', priority: 'Must-Read', notes: 'Health, education (NEP), poverty & vulnerable sections.' },
      { subject: 'International Relations', bookName: 'NCERT Class XII Contemporary World Politics + MEA Annual Report & Daily CA', author: 'NCERT / MEA', priority: 'Must-Read', notes: 'Neighbourhood, QUAD, BRICS, UN reforms & bilateral ties.' },
    ],
  },
  {
    id: 'mains-gs3',
    title: 'Mains — General Studies Paper III (250 Marks)',
    subtitle: 'Economy, Agriculture, Science & Tech, Environment, Internal Security & Disaster Management.',
    badge: 'Mains GS-III',
    books: [
      { subject: 'Economy & Agri', bookName: 'Union Budget + Economic Survey + Indian Economy', author: 'Govt. of India / Uma Kapila / Vivek Singh', priority: 'Must-Read', notes: 'Inclusive growth, MSP, PDS, infrastructure & fiscal policy.' },
      { subject: 'Science & Tech', bookName: 'Science and Technology in India + ISRO/DRDO/PIB Updates', author: 'Ravi P. Agrahari (TMH)', priority: 'Must-Read', notes: 'Space, AI, Quantum, Biotech & Defence indigenization.' },
      { subject: 'Environment & EIA', bookName: 'Environment (Shankar IAS / PMF IAS) + Down To Earth', author: 'Shankar IAS / CSE', priority: 'Must-Read', notes: 'Conservation, EIA, climate finance & renewable transition.' },
      { subject: 'Internal Security', bookName: 'Challenges to the Internal Security of India', author: 'Ashok Kumar & Vipul', priority: 'Must-Read', notes: 'LWE, border management, cybersecurity, PMLA & terrorism.' },
      { subject: 'Disaster Management', bookName: 'NDMA Guidelines & 2nd ARC 3rd Report (Crisis Management)', author: 'NDMA / Govt. of India', priority: 'Must-Read', notes: 'Sendai Framework, urban floods, landslides & heatwaves.' },
    ],
  },
  {
    id: 'mains-gs4',
    title: 'Mains — General Studies Paper IV: Ethics (250 Marks)',
    subtitle: 'Ethics, Integrity, Aptitude, Moral Thinkers & Administrative Case Studies.',
    badge: 'Mains GS-IV',
    books: [
      { subject: 'Terminology & Thinkers', bookName: 'Lexicon for Ethics, Integrity, and Aptitude', author: 'Niraj Kumar (Chronicle)', priority: 'Must-Read', notes: 'Crisp definitions, moral thinkers & administrative examples.' },
      { subject: 'Theory & Case Studies', bookName: 'Ethics, Integrity & Aptitude', author: 'G. Subba Rao & P.N. Roy Chowdhury', priority: 'Must-Read', notes: 'Complete GS-4 syllabus + structured case studies.' },
      { subject: 'Governance Ethics', bookName: '2nd ARC 4th Report — Ethics in Governance', author: 'Government of India', priority: 'Must-Read', notes: 'Probity, citizen-centric governance & code of conduct.' },
      { subject: 'Additional Reference', bookName: 'Ethics, Integrity and Aptitude', author: 'Santosh Ajmera & Nanda Kishore Reddy', priority: 'Supplementary', notes: 'Alternative comprehensive GS-4 text.' },
    ],
  },
  {
    id: 'optionals',
    title: 'Popular Optional Subjects (Papers VI & VII · 500 Marks)',
    subtitle: 'Standard reference books for top-chosen UPSC Optional subjects.',
    badge: 'Optionals',
    books: [
      { subject: 'PSIR', bookName: 'Political Theory (O.P. Gauba), Western Political Thought (Nelson/Mukherjee), Indian Govt & Politics (B.L. Fadia), Does the Elephant Dance? (David Malone)', author: 'Gauba / Fadia / Malone', priority: 'Must-Read', notes: 'Pair Paper II with MEA & ORF current IR analyses.' },
      { subject: 'Sociology', bookName: 'Sociology (Haralambos & Holborn), Sociological Thinkers (George Ritzer), Indian Society (Nadeem Hasnain / Yogendra Singh)', author: 'Haralambos / Ritzer / Hasnain', priority: 'Must-Read', notes: 'Link Paper I thinkers with Paper II Indian social change.' },
      { subject: 'Geography', bookName: 'Physical Geography (Savindra Singh), Geographical Thought (R.D. Dikshit / Majid Husain), Human Geography (Majid Husain), India: A Comprehensive Geography (D.R. Khullar)', author: 'Savindra Singh / Majid Husain / Khullar', priority: 'Must-Read', notes: 'Practice 40+ India map entries & flowcharts.' },
      { subject: 'History', bookName: 'Ancient & Early Medieval India (Upinder Singh), Medieval India (Satish Chandra / J.L. Mehta), Plassey to Partition (Bandyopadhyay), Mastering Modern World History (Norman Lowe)', author: 'Upinder Singh / Satish Chandra / Lowe', priority: 'Must-Read', notes: 'Includes 20+ historical map sites in Paper I.' },
      { subject: 'Anthropology', bookName: 'Physical Anthropology (P. Nath), Social-Cultural Anthropology (Majumdar & Madan), Indian Anthropology (Nadeem Hasnain), Tribal India (Nadeem Hasnain)', author: 'P. Nath / Hasnain', priority: 'Must-Read', notes: 'High-scoring diagram & case-study driven optional.' },
      { subject: 'Public Administration', bookName: 'Administrative Thinkers (Prasad & Prasad), New Horizons of Public Administration (Mohit Bhattacharya), Indian Administration (Ramesh K. Arora & Rajni Goyal)', author: 'Prasad / Bhattacharya / Arora', priority: 'Must-Read', notes: 'Strong overlap with GS-2 Governance & GS-4 Ethics.' },
      { subject: 'Philosophy', bookName: 'Critical Survey of Indian Philosophy (C.D. Sharma), History of Western Philosophy (Frank Thilly / Y. Masih), Contemporary Political Philosophy (Will Kymlicka)', author: 'C.D. Sharma / Masih / Kymlicka', priority: 'Must-Read', notes: 'Shortest syllabus; high clarity & analytical precision.' },
    ],
  },
];
