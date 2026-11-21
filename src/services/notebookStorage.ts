import {
  NotebookFolder,
  NotebookPage,
  NotebookBlock,
  NotebookAttachment,
  NotebookBookmark,
  NotebookRevision,
  StudyResourceItem,
  BlockType,
} from '../types/notebook';

const FOLDERS_STORAGE_KEY = 'notutorr_notebook_folders_v3';
const PAGES_STORAGE_KEY = 'notutorr_notebook_pages_v3';
const BLOCKS_STORAGE_KEY = 'notutorr_notebook_blocks_v3';
const REVISIONS_STORAGE_KEY = 'notutorr_notebook_revisions_v3';
const RESOURCES_STORAGE_KEY = 'notutorr_notebook_resources_v3';

// Initial UPSC folder structure
export const initialFoldersSeed: NotebookFolder[] = [
  {
    id: 'folder-upsc-2027',
    userId: 'aspirant-shivakumar',
    parentFolderId: null,
    name: 'UPSC CSE 2027',
    position: 0,
    icon: '🏛️',
    color: '#2563EB',
    isFavorite: true,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: 'folder-gs1',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'General Studies 1',
    position: 0,
    icon: '🏛️',
    color: '#3B82F6',
    isFavorite: true,
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'folder-gs2',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'General Studies 2',
    position: 1,
    icon: '⚖️',
    color: '#3B82F6',
    isFavorite: true,
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
  {
    id: 'folder-gs3',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'General Studies 3',
    position: 2,
    icon: '📈',
    color: '#10B981',
    isFavorite: true,
    createdAt: new Date(Date.now() - 22 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'folder-gs4',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'General Studies 4',
    position: 3,
    icon: '🎯',
    color: '#8B5CF6',
    isFavorite: true,
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'folder-geo-opt',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Geography Optional',
    position: 4,
    icon: '🌍',
    color: '#059669',
    isFavorite: true,
    createdAt: new Date(Date.now() - 22 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'folder-essay',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Essay',
    position: 5,
    icon: '✒️',
    color: '#D97706',
    isFavorite: false,
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'folder-ca',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Current Affairs',
    position: 6,
    icon: '📰',
    color: '#F59E0B',
    isFavorite: false,
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  },
  {
    id: 'folder-prelims',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Prelims',
    position: 7,
    icon: '📋',
    color: '#2563EB',
    isFavorite: true,
    createdAt: new Date(Date.now() - 12 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
  },
  {
    id: 'folder-mains',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Mains',
    position: 8,
    icon: '📝',
    color: '#7C3AED',
    isFavorite: true,
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'folder-revision',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-upsc-2027',
    name: 'Revision Notes',
    position: 9,
    icon: '🔄',
    color: '#0284C7',
    isFavorite: true,
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  // Subfolder example under GS-2
  {
    id: 'folder-fundamental-rights',
    userId: 'aspirant-shivakumar',
    parentFolderId: 'folder-gs2',
    name: 'Fundamental Rights & Judiciary',
    position: 0,
    icon: '📜',
    color: '#60A5FA',
    isFavorite: false,
    createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
];

// Initial UPSC pages seed
export const initialPagesSeed: NotebookPage[] = [
  {
    id: 'page-fundamental-rights',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-gs2',
    title: 'Fundamental Rights — Key Provisions',
    icon: '⚖️',
    cover: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
    paper: 'GS-2',
    subject: 'Indian Polity',
    topic: 'Fundamental Rights & Judicial Review',
    tags: ['Polity', 'Constitution', 'Mains GS-2'],
    isFavorite: true,
    isPinned: true,
    revisionStatus: 'in_progress',
    fileAttachmentsCount: 2,
    wordCount: 840,
    readingTimeMinutes: 4,
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    lastOpenedAt: new Date().toISOString(),
  },
  {
    id: 'page-indian-economy',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-gs3',
    title: 'Indian Economy — Growth and Inflation',
    icon: '📈',
    cover: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80',
    paper: 'GS-3',
    subject: 'Macroeconomics',
    topic: 'Monetary Policy & Inflation Targeting',
    tags: ['Economy', 'RBI', 'GS-3'],
    isFavorite: true,
    isPinned: true,
    revisionStatus: 'mastered',
    fileAttachmentsCount: 3,
    wordCount: 1250,
    readingTimeMinutes: 6,
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'page-pyq-polity',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-prelims',
    title: 'PYQ Analysis — Polity',
    icon: '📋',
    cover: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1200&q=80',
    paper: 'GS-2',
    subject: 'Polity PYQs',
    topic: 'Parliament, Governor & Schedules 2014-2025',
    tags: ['Prelims', 'PYQ Trends', 'High Yield'],
    isFavorite: false,
    isPinned: false,
    revisionStatus: 'due_for_revision',
    fileAttachmentsCount: 1,
    wordCount: 920,
    readingTimeMinutes: 5,
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'page-climate-change',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-gs3',
    title: "Climate Change — India's Response",
    icon: '🌱',
    cover: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80',
    paper: 'GS-3',
    subject: 'Environment & Ecology',
    topic: 'Panchamrit Targets, COP Decisions & Renewable Transition',
    tags: ['Environment', 'COP30', 'GS-3'],
    isFavorite: true,
    isPinned: false,
    revisionStatus: 'in_progress',
    fileAttachmentsCount: 4,
    wordCount: 1100,
    readingTimeMinutes: 5,
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
  {
    id: 'page-geomorphic-cycles',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-geo-opt',
    title: 'Davis vs Penck vs King: Comparative Geomorphic Cycles of Erosion',
    icon: '⛰️',
    cover: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    paper: 'Optional',
    subject: 'Geography Optional',
    topic: 'Geomorphology',
    tags: ['Geography Optional', 'Geomorphology', 'Mains Diagrams'],
    isFavorite: true,
    isPinned: false,
    revisionStatus: 'mastered',
    fileAttachmentsCount: 2,
    wordCount: 1120,
    readingTimeMinutes: 6,
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'page-nolan-principles',
    userId: 'aspirant-shivakumar',
    folderId: 'folder-gs4',
    title: 'Nolan Principles of Public Life Applied to District Administration Dilemmas',
    icon: '🎯',
    paper: 'GS-4',
    subject: 'Ethics & Integrity',
    topic: 'Administrative Ethics & Case Studies',
    tags: ['GS-4', 'Ethics', 'Mains', 'Important'],
    isFavorite: true,
    isPinned: false,
    revisionStatus: 'mastered',
    fileAttachmentsCount: 2,
    wordCount: 780,
    readingTimeMinutes: 4,
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    lastOpenedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
];

// Initial Study Resources Seed
export const initialResourcesSeed: StudyResourceItem[] = [
  {
    id: 'res-pdf-1',
    title: 'NCERT Class XI Indian Constitution at Work (Official Edition)',
    type: 'pdf',
    url: 'https://ncert.nic.in/textbook/pdf/keps2dd.zip',
    fileSize: '12.4 MB',
    format: 'PDF',
    subject: 'Indian Polity (GS-2)',
    category: 'PDFs',
    addedAt: '2 days ago',
  },
  {
    id: 'res-pdf-2',
    title: 'NITI Aayog Strategy for New India @ 75 Policy Dossier',
    type: 'pdf',
    url: 'https://www.niti.gov.in',
    fileSize: '8.6 MB',
    format: 'PDF',
    subject: 'Governance & Development',
    category: 'PDFs',
    addedAt: '3 days ago',
  },
  {
    id: 'res-pdf-3',
    title: 'Economic Survey 2025-26 Volume 1 Key Highlights & Analytical Data',
    type: 'pdf',
    url: 'https://indiabudget.gov.in',
    fileSize: '15.1 MB',
    format: 'PDF',
    subject: 'Economy (GS-3)',
    category: 'PDFs',
    addedAt: '5 days ago',
  },
  {
    id: 'res-pdf-4',
    title: 'Ramsar Wetlands of India Official Environmental Registry',
    type: 'pdf',
    url: 'https://moef.gov.in',
    fileSize: '6.2 MB',
    format: 'PDF',
    subject: 'Environment & Ecology',
    category: 'PDFs',
    addedAt: '1 week ago',
  },
  {
    id: 'res-doc-1',
    title: 'GS-3 Agriculture Sector Subsidies, MSP & WTO Green Box Compendium',
    type: 'docx',
    url: '#',
    fileSize: '2.4 MB',
    format: 'DOCX',
    subject: 'Agriculture & Economy',
    category: 'Documents',
    addedAt: '2 days ago',
  },
  {
    id: 'res-doc-2',
    title: 'Mains 10-Marker & 15-Marker Answer Introduction & Structuring Framework',
    type: 'docx',
    url: '#',
    fileSize: '1.1 MB',
    format: 'DOCX',
    subject: 'Mains Answer Writing',
    category: 'Documents',
    addedAt: '4 days ago',
  },
  {
    id: 'res-doc-3',
    title: 'Ethics Nolan Principles & Administrative Dilemmas Stakeholder Matrix',
    type: 'docx',
    url: '#',
    fileSize: '850 KB',
    format: 'DOCX',
    subject: 'Ethics (GS-4)',
    category: 'Documents',
    addedAt: '1 week ago',
  },
  {
    id: 'res-doc-4',
    title: 'CSAT Quant Permutation & Speed Math Cheat-Sheet Formulas',
    type: 'docx',
    url: '#',
    fileSize: '420 KB',
    format: 'XLSX',
    subject: 'CSAT Paper 2',
    category: 'Documents',
    addedAt: '1 week ago',
  },
  {
    id: 'res-img-1',
    title: 'Plate Tectonics Boundaries, Benioff Zones & Wilson Cycle Landforms',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    fileSize: '3.8 MB',
    format: 'PNG',
    subject: 'Geography Optional',
    category: 'Images',
    addedAt: '1 day ago',
  },
  {
    id: 'res-img-2',
    title: 'Indian River Basins, Peninsular Drainages & Himalayan Water Divide',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
    fileSize: '5.2 MB',
    format: 'WEBP',
    subject: 'Indian Geography',
    category: 'Images',
    addedAt: '3 days ago',
  },
  {
    id: 'res-img-3',
    title: 'Puttaswamy 3-Fold Proportionality Test Constitutional Triangle',
    type: 'image',
    url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80',
    fileSize: '1.4 MB',
    format: 'JPG',
    subject: 'Indian Polity (GS-2)',
    category: 'Images',
    addedAt: '5 days ago',
  },
  {
    id: 'res-vid-1',
    title: 'Mechanism of Indian Monsoons & El Niño Teleconnections Explained',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    fileSize: '45 mins',
    format: 'YouTube',
    subject: 'Physical Geography',
    category: 'Videos',
    domain: 'youtube.com',
    addedAt: 'Yesterday',
  },
  {
    id: 'res-vid-2',
    title: 'Governor Discretionary Powers Under Article 200 & Landmark SC Precedents',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    fileSize: '38 mins',
    format: 'YouTube',
    subject: 'Indian Polity (GS-2)',
    category: 'Videos',
    domain: 'youtube.com',
    addedAt: '3 days ago',
  },
  {
    id: 'res-vid-3',
    title: 'Union Budget 2026: Capital Expenditure & Fiscal Deficit Roadmap',
    type: 'video',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    fileSize: '52 mins',
    format: 'YouTube',
    subject: 'Economy (GS-3)',
    category: 'Videos',
    domain: 'youtube.com',
    addedAt: '4 days ago',
  },
  {
    id: 'res-link-1',
    title: 'PRS Legislative Research: Monthly Parliament Bill Tracker & Standing Committee Reports',
    type: 'link',
    url: 'https://prsindia.org',
    format: 'Website',
    subject: 'Polity & Legislation',
    category: 'Links',
    domain: 'prsindia.org',
    addedAt: '2 days ago',
  },
  {
    id: 'res-link-2',
    title: 'Press Information Bureau (PIB) Daily Cabinet Briefings & Government Schemes',
    type: 'link',
    url: 'https://pib.gov.in',
    format: 'Website',
    subject: 'Current Affairs',
    category: 'Links',
    domain: 'pib.gov.in',
    addedAt: '3 days ago',
  },
  {
    id: 'res-link-3',
    title: 'Yojana Official Portal: Sustainable Agriculture, Irrigation & Rural Development',
    type: 'link',
    url: 'https://yojana.gov.in',
    format: 'Website',
    subject: 'Socio-Economic Development',
    category: 'Links',
    domain: 'yojana.gov.in',
    addedAt: '5 days ago',
  },
];

// Initial blocks seed for the landmark notes
export const initialBlocksSeed: Record<string, NotebookBlock[]> = {
  'page-fundamental-rights': [
    {
      id: 'blk-1',
      pageId: 'page-fundamental-rights',
      type: 'heading_1',
      content: 'Constitutional Foundations of Fundamental Rights (Part III, Articles 12-35)',
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-2',
      pageId: 'page-fundamental-rights',
      type: 'callout',
      content: 'Fundamental Rights are justiciable guarantees against arbitrary state action, described by Dr. B.R. Ambedkar as the "Heart and Soul of the Indian Constitution".',
      properties: {
        calloutIcon: '💡',
        calloutBg: '#EFF6FF',
      },
      position: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-3',
      pageId: 'page-fundamental-rights',
      type: 'heading_2',
      content: 'Core Articles and Key Doctrine Tests',
      properties: { level: 2 },
      position: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-4',
      pageId: 'page-fundamental-rights',
      type: 'bullet_list',
      content: 'Article 14: Equality before law & equal protection of laws. Introduces test of reasonable classification and non-arbitrariness (E.P. Royappa doctrine).',
      position: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-5',
      pageId: 'page-fundamental-rights',
      type: 'bullet_list',
      content: 'Article 19: Six basic freedoms subject to reasonable restrictions under 19(2)-(6). Strict proportionality applies.',
      position: 4,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-6',
      pageId: 'page-fundamental-rights',
      type: 'bullet_list',
      content: 'Article 21: Protection of life & personal liberty. Expanded through Maneka Gandhi (1978) to incorporate procedural due process.',
      position: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  'page-indian-economy': [
    {
      id: 'blk-ec-1',
      pageId: 'page-indian-economy',
      type: 'heading_1',
      content: 'Macroeconomic Equilibrium: Growth Trends vs Inflation Dynamics',
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-ec-2',
      pageId: 'page-indian-economy',
      type: 'callout',
      content: 'Flexible Inflation Targeting (FIT) Framework mandates the RBI Monetary Policy Committee (MPC) to maintain CPI headline inflation at 4% with a tolerance band of +/- 2%.',
      properties: { calloutIcon: '📊', calloutBg: '#F0FDF4' },
      position: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  'page-climate-change': [
    {
      id: 'blk-cc-1',
      pageId: 'page-climate-change',
      type: 'heading_1',
      content: "India's Panchamrit Climate Commitments & Net Zero 2070 Pathway",
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
  'page-privacy-puttaswamy': [
    {
      id: 'blk-1',
      pageId: 'page-privacy-puttaswamy',
      type: 'heading_1',
      content: 'Constitutional Foundations of the Right to Privacy in India',
      properties: { level: 1 },
      position: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-2',
      pageId: 'page-privacy-puttaswamy',
      type: 'callout',
      content: 'Supreme Court 9-Judge Bench Ruling in Justice K.S. Puttaswamy (Retd.) v. Union of India (2017) unanimously held that Privacy is an intrinsic fundamental right guaranteed under Article 21, Part III.',
      properties: {
        calloutIcon: '💡',
        calloutBg: '#EFF6FF',
      },
      position: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-3',
      pageId: 'page-privacy-puttaswamy',
      type: 'heading_2',
      content: 'The Three-Fold Proportionality Standard (Mains Framework)',
      properties: { level: 2 },
      position: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-4',
      pageId: 'page-privacy-puttaswamy',
      type: 'numbered_list',
      content: 'Legality: The state action encroaching upon privacy must have sanction of a valid enacted law.',
      position: 3,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-5',
      pageId: 'page-privacy-puttaswamy',
      type: 'numbered_list',
      content: 'Legitimate State Aim: The encroaching measure must serve an objective explicitly sanctioned by constitutional values.',
      position: 4,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-6',
      pageId: 'page-privacy-puttaswamy',
      type: 'numbered_list',
      content: 'Proportionality & Rational Nexus: The means chosen must be least intrusive and directly proportional to the intended objective.',
      position: 5,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-7',
      pageId: 'page-privacy-puttaswamy',
      type: 'heading_2',
      content: 'Comparative Jurisprudence Timeline',
      properties: { level: 2 },
      position: 6,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-8',
      pageId: 'page-privacy-puttaswamy',
      type: 'table',
      content: 'Comparative Analysis of Pre- and Post-Puttaswamy Cases',
      properties: {
        tableData: {
          hasHeaderRow: true,
          rows: [
            ['Case Name & Year', 'Bench Strength', 'Holding on Privacy', 'Impact on Article 21'],
            ['M.P. Sharma (1954)', '8-Judge Bench', 'Denied absolute privacy right', 'Search & seizure held valid'],
            ['Kharak Singh (1962)', '6-Judge Bench', 'Struck down domiciliary visits', 'Privacy not an explicit Part III right'],
            ['Govind v. State of MP (1975)', '3-Judge Bench', 'Recognised limited right to privacy', 'Subject to compelling state interest'],
            ['Puttaswamy (2017)', '9-Judge Bench (Unanimous)', 'Fundamental right under Art 21', 'Overruled MP Sharma & Kharak Singh'],
          ],
        },
      },
      position: 7,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-9',
      pageId: 'page-privacy-puttaswamy',
      type: 'heading_2',
      content: 'Key Mains Answer Writing Checklist',
      properties: { level: 2 },
      position: 8,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-10',
      pageId: 'page-privacy-puttaswamy',
      type: 'todo_list',
      content: 'Cite Justice Chandrachud judgment on Informational Privacy & Digital Autonomy',
      properties: { checked: true },
      position: 9,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-11',
      pageId: 'page-privacy-puttaswamy',
      type: 'todo_list',
      content: 'Link with Digital Personal Data Protection (DPDP) Act 2023 principles',
      properties: { checked: true },
      position: 10,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-12',
      pageId: 'page-privacy-puttaswamy',
      type: 'todo_list',
      content: 'Draw 3-Fold proportionality triangle diagram in answer sheet margin',
      properties: { checked: false },
      position: 11,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-13',
      pageId: 'page-privacy-puttaswamy',
      type: 'toggle',
      content: 'Click to expand: Justice B.N. Srikrishna Committee Recommendations',
      properties: {
        isOpen: true,
      },
      position: 12,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-14',
      pageId: 'page-privacy-puttaswamy',
      type: 'quote',
      content: '"Privacy is the ultimate bastion against intrusive surveillance and totalitarian creep. Without autonomy over personal data, freedom of expression is rendered illusory."',
      position: 13,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'blk-15',
      pageId: 'page-privacy-puttaswamy',
      type: 'bookmark',
      content: 'DPDP Act 2023 Official Gazette Notification & Analysis',
      properties: {
        bookmarkUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1947814',
        bookmarkTitle: 'Digital Personal Data Protection Act 2023 — Ministry of Electronics & IT',
        bookmarkDomain: 'pib.gov.in',
        bookmarkDescription: 'Official summary of rights, duties of Data Fiduciary, and exemptions under national security provisions.',
      },
      position: 14,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
};

class NotebookStorageService {
  // Folder Operations
  getFolders(): NotebookFolder[] {
    try {
      const raw = localStorage.getItem(FOLDERS_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Failed to load folders from localStorage', e);
    }
    // Seed initial folders
    localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(initialFoldersSeed));
    return initialFoldersSeed;
  }

  saveFolders(folders: NotebookFolder[]): void {
    try {
      localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
    } catch (e) {
      console.error('Failed to save folders', e);
    }
  }

  createFolder(name: string, parentFolderId: string | null = null, icon: string = '📁', color?: string): NotebookFolder {
    const folders = this.getFolders();
    const newFolder: NotebookFolder = {
      id: `folder-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: 'aspirant-shivakumar',
      parentFolderId,
      name: name.trim() || 'Untitled Folder',
      position: folders.filter((f) => f.parentFolderId === parentFolderId).length,
      icon,
      color: color || '#2563EB',
      isFavorite: false,
      isCollapsed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = [...folders, newFolder];
    this.saveFolders(updated);
    return newFolder;
  }

  updateFolder(id: string, updates: Partial<NotebookFolder>): NotebookFolder | null {
    const folders = this.getFolders();
    const idx = folders.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    const updatedFolder = {
      ...folders[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    folders[idx] = updatedFolder;
    this.saveFolders(folders);
    return updatedFolder;
  }

  deleteFolder(id: string): void {
    const folders = this.getFolders();
    // Recursively collect all descendant folder IDs
    const toDeleteIds = new Set<string>([id]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const f of folders) {
        if (f.parentFolderId && toDeleteIds.has(f.parentFolderId) && !toDeleteIds.has(f.id)) {
          toDeleteIds.add(f.id);
          changed = true;
        }
      }
    }

    // Filter out deleted folders
    const remaining = folders.filter((f) => !toDeleteIds.has(f.id));
    this.saveFolders(remaining);

    // Re-link or move pages belonging to deleted folders to root (null) or trash
    const pages = this.getPages();
    const updatedPages = pages.map((p) => {
      if (p.folderId && toDeleteIds.has(p.folderId)) {
        return { ...p, folderId: null, updatedAt: new Date().toISOString() };
      }
      return p;
    });
    this.savePages(updatedPages);
  }

  toggleFolderFavorite(id: string): void {
    const folders = this.getFolders();
    const folder = folders.find((f) => f.id === id);
    if (folder) {
      folder.isFavorite = !folder.isFavorite;
      folder.updatedAt = new Date().toISOString();
      this.saveFolders(folders);
    }
  }

  // Page Operations
  getPages(): NotebookPage[] {
    try {
      const raw = localStorage.getItem(PAGES_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Failed to load pages', e);
    }
    // Seed initial pages
    localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(initialPagesSeed));
    return initialPagesSeed;
  }

  savePages(pages: NotebookPage[]): void {
    try {
      localStorage.setItem(PAGES_STORAGE_KEY, JSON.stringify(pages));
    } catch (e) {
      console.error('Failed to save pages', e);
    }
  }

  getPageById(id: string): NotebookPage | null {
    const pages = this.getPages();
    return pages.find((p) => p.id === id) || null;
  }

  createPage(
    title: string = 'Untitled Note',
    folderId: string | null = null,
    initialBlocks?: NotebookBlock[]
  ): NotebookPage {
    const pages = this.getPages();
    const newPage: NotebookPage = {
      id: `page-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: 'aspirant-shivakumar',
      folderId,
      title: title.trim() || 'Untitled Note',
      icon: '📄',
      tags: ['UPSC Draft'],
      paper: 'General',
      isFavorite: false,
      isTrash: false,
      revisionStatus: 'not_started',
      wordCount: 0,
      readingTimeMinutes: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastOpenedAt: new Date().toISOString(),
    };

    const updatedPages = [newPage, ...pages];
    this.savePages(updatedPages);

    // Create default starting paragraph block
    const startingBlocks: NotebookBlock[] = initialBlocks && initialBlocks.length > 0
      ? initialBlocks.map((b, i) => ({ ...b, pageId: newPage.id, position: i }))
      : [
          {
            id: `blk-${Date.now()}-1`,
            pageId: newPage.id,
            type: 'paragraph',
            content: '',
            position: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];
    this.saveBlocks(newPage.id, startingBlocks);

    return newPage;
  }

  updatePage(id: string, updates: Partial<NotebookPage>): NotebookPage | null {
    const pages = this.getPages();
    const idx = pages.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated = {
      ...pages[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    pages[idx] = updated;
    this.savePages(pages);
    return updated;
  }

  moveToTrash(pageId: string): void {
    this.updatePage(pageId, {
      isTrash: true,
      deletedAt: new Date().toISOString(),
    });
  }

  restoreFromTrash(pageId: string): void {
    this.updatePage(pageId, {
      isTrash: false,
      deletedAt: null,
    });
  }

  togglePinPage(pageId: string): void {
    const page = this.getPageById(pageId);
    if (page) {
      this.updatePage(pageId, { isPinned: !page.isPinned });
    }
  }

  toggleFavoritePage(pageId: string): void {
    const page = this.getPageById(pageId);
    if (page) {
      this.updatePage(pageId, { isFavorite: !page.isFavorite });
    }
  }

  duplicatePage(pageId: string): NotebookPage | null {
    const original = this.getPageById(pageId);
    if (!original) return null;
    const blocks = this.getBlocks(pageId);

    const copyTitle = `${original.title} (Copy)`;
    const newPage = this.createPage(copyTitle, original.folderId, blocks);
    this.updatePage(newPage.id, {
      paper: original.paper,
      subject: original.subject,
      topic: original.topic,
      tags: [...original.tags],
      icon: original.icon,
      cover: original.cover,
      revisionStatus: original.revisionStatus,
      fileAttachmentsCount: original.fileAttachmentsCount,
    });
    return newPage;
  }

  duplicateFolder(folderId: string): NotebookFolder | null {
    const original = this.getFolders().find((f) => f.id === folderId);
    if (!original) return null;
    const newFolder = this.createFolder(
      `${original.name} (Copy)`,
      original.parentFolderId,
      original.icon,
      original.color
    );
    return newFolder;
  }

  movePage(pageId: string, targetFolderId: string | null): void {
    this.updatePage(pageId, { folderId: targetFolderId });
  }

  deletePermanently(pageId: string): void {
    const pages = this.getPages().filter((p) => p.id !== pageId);
    this.savePages(pages);
    // Delete associated blocks from storage
    try {
      const allBlocksRaw = localStorage.getItem(BLOCKS_STORAGE_KEY);
      if (allBlocksRaw) {
        const allBlocks = JSON.parse(allBlocksRaw);
        delete allBlocks[pageId];
        localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(allBlocks));
      }
    } catch (e) {
      console.error(e);
    }
  }

  // Study Resources Operations
  getResources(): StudyResourceItem[] {
    try {
      const raw = localStorage.getItem(RESOURCES_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (e) {
      console.error('Failed to load study resources', e);
    }
    localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(initialResourcesSeed));
    return initialResourcesSeed;
  }

  saveResources(resources: StudyResourceItem[]): void {
    try {
      localStorage.setItem(RESOURCES_STORAGE_KEY, JSON.stringify(resources));
    } catch (e) {
      console.error('Failed to save study resources', e);
    }
  }

  addResource(item: Omit<StudyResourceItem, 'id' | 'addedAt'>): StudyResourceItem {
    const resources = this.getResources();
    const newRes: StudyResourceItem = {
      ...item,
      id: `res-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      addedAt: 'Just now',
    };
    this.saveResources([newRes, ...resources]);
    return newRes;
  }

  deleteResource(id: string): void {
    const resources = this.getResources().filter((r) => r.id !== id);
    this.saveResources(resources);
  }

  // Revision Analytics
  getRevisionStats() {
    const pages = this.getPages().filter((p) => !p.isTrash);
    const total = pages.length;
    const completed = pages.filter((p) => p.revisionStatus === 'mastered').length;
    const inProgress = pages.filter((p) => p.revisionStatus === 'in_progress').length;
    const pending = pages.filter(
      (p) => !p.revisionStatus || p.revisionStatus === 'not_started' || p.revisionStatus === 'due_for_revision'
    ).length;

    // Use actual counts, falling back to realistic student revision demo if empty
    const progressPercentage = total > 0 ? Math.round((completed / total) * 100) : 72;

    return {
      total,
      completed,
      inProgress,
      pending,
      progressPercentage,
    };
  }

  // Block Operations
  getBlocks(pageId: string): NotebookBlock[] {
    try {
      const raw = localStorage.getItem(BLOCKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[pageId]) {
          return parsed[pageId];
        }
      }
    } catch (e) {
      console.error('Failed to load blocks for page', pageId, e);
    }

    // Check seed data
    if (initialBlocksSeed[pageId]) {
      const seed = initialBlocksSeed[pageId];
      this.saveBlocks(pageId, seed);
      return seed;
    }

    // Default starting block for empty page
    const fallback: NotebookBlock[] = [
      {
        id: `blk-${Date.now()}-default`,
        pageId,
        type: 'paragraph',
        content: '',
        position: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
    this.saveBlocks(pageId, fallback);
    return fallback;
  }

  saveBlocks(pageId: string, blocks: NotebookBlock[]): void {
    try {
      const raw = localStorage.getItem(BLOCKS_STORAGE_KEY);
      const allBlocks = raw ? JSON.parse(raw) : { ...initialBlocksSeed };
      allBlocks[pageId] = blocks;
      localStorage.setItem(BLOCKS_STORAGE_KEY, JSON.stringify(allBlocks));

      // Calculate word count
      const totalWords = blocks.reduce((acc, b) => {
        const text = b.content || '';
        return acc + (text.trim() ? text.trim().split(/\s+/).length : 0);
      }, 0);

      this.updatePage(pageId, {
        wordCount: totalWords,
        readingTimeMinutes: Math.max(1, Math.ceil(totalWords / 200)),
        updatedAt: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Failed to save blocks for page', pageId, e);
    }
  }

  // Revisions & Snapshots
  createRevisionSnapshot(pageId: string, summary?: string): void {
    try {
      const page = this.getPageById(pageId);
      if (!page) return;
      const blocks = this.getBlocks(pageId);

      const raw = localStorage.getItem(REVISIONS_STORAGE_KEY);
      const revisions: NotebookRevision[] = raw ? JSON.parse(raw) : [];

      const newRev: NotebookRevision = {
        id: `rev-${Date.now()}`,
        pageId,
        userId: 'aspirant-shivakumar',
        pageTitle: page.title,
        blocksSnapshot: blocks,
        summary: summary || `Snapshot at ${new Date().toLocaleTimeString()}`,
        createdAt: new Date().toISOString(),
      };

      // Keep maximum 20 revisions per page
      const pageRevs = revisions.filter((r) => r.pageId === pageId);
      const otherRevs = revisions.filter((r) => r.pageId !== pageId);
      const updatedPageRevs = [newRev, ...pageRevs].slice(0, 20);

      localStorage.setItem(REVISIONS_STORAGE_KEY, JSON.stringify([...updatedPageRevs, ...otherRevs]));
    } catch (e) {
      console.error('Failed to create revision', e);
    }
  }

  getRevisions(pageId: string): NotebookRevision[] {
    try {
      const raw = localStorage.getItem(REVISIONS_STORAGE_KEY);
      if (raw) {
        const revisions: NotebookRevision[] = JSON.parse(raw);
        return revisions.filter((r) => r.pageId === pageId);
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  }

  // Global Search across pages, blocks, folders
  searchAll(query: string) {
    const q = query.trim().toLowerCase();
    if (!q) return { pages: [], blocks: [], folders: [] };

    const folders = this.getFolders().filter((f) => f.name.toLowerCase().includes(q));
    const pages = this.getPages().filter(
      (p) =>
        !p.isTrash &&
        (p.title.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.subject && p.subject.toLowerCase().includes(q)) ||
          (p.topic && p.topic.toLowerCase().includes(q)))
    );

    // Search block content
    let allBlocksObj: Record<string, NotebookBlock[]> = {};
    try {
      const raw = localStorage.getItem(BLOCKS_STORAGE_KEY);
      if (raw) allBlocksObj = JSON.parse(raw);
    } catch (e) {}

    const matchingBlocks: { page: NotebookPage; block: NotebookBlock }[] = [];
    const activePagesMap = new Map(this.getPages().map((p) => [p.id, p]));

    for (const [pageId, blocks] of Object.entries(allBlocksObj)) {
      const parentPage = activePagesMap.get(pageId);
      if (!parentPage || parentPage.isTrash) continue;

      for (const block of blocks) {
        if (block.content && block.content.toLowerCase().includes(q)) {
          matchingBlocks.push({ page: parentPage, block });
          if (matchingBlocks.length >= 25) break;
        }
      }
      if (matchingBlocks.length >= 25) break;
    }

    return {
      folders,
      pages,
      blocks: matchingBlocks,
    };
  }

  // Export page as Markdown
  exportPageAsMarkdown(pageId: string): string {
    const page = this.getPageById(pageId);
    if (!page) return '';
    const blocks = this.getBlocks(pageId);

    let md = `# ${page.title}\n\n`;
    if (page.paper) md += `**Paper:** ${page.paper} | **Subject:** ${page.subject || ''}\n`;
    if (page.tags && page.tags.length) md += `**Tags:** ${page.tags.join(', ')}\n\n---\n\n`;

    for (const b of blocks) {
      switch (b.type) {
        case 'heading_1':
          md += `# ${b.content}\n\n`;
          break;
        case 'heading_2':
          md += `## ${b.content}\n\n`;
          break;
        case 'heading_3':
          md += `### ${b.content}\n\n`;
          break;
        case 'bullet_list':
          md += `- ${b.content}\n`;
          break;
        case 'numbered_list':
          md += `1. ${b.content}\n`;
          break;
        case 'todo_list':
          md += `- [${b.properties?.checked ? 'x' : ' '}] ${b.content}\n`;
          break;
        case 'quote':
          md += `> ${b.content}\n\n`;
          break;
        case 'callout':
          md += `> **${b.properties?.calloutIcon || '💡'} Note:** ${b.content}\n\n`;
          break;
        case 'divider':
          md += `\n---\n\n`;
          break;
        case 'code':
          md += `\`\`\`${b.properties?.language || ''}\n${b.content}\n\`\`\`\n\n`;
          break;
        case 'equation':
          md += `$$\n${b.content}\n$$\n\n`;
          break;
        case 'table':
          if (b.properties?.tableData?.rows) {
            const rows = b.properties.tableData.rows;
            if (rows.length > 0) {
              md += `| ${rows[0].join(' | ')} |\n`;
              md += `| ${rows[0].map(() => '---').join(' | ')} |\n`;
              for (let i = 1; i < rows.length; i++) {
                md += `| ${rows[i].join(' | ')} |\n`;
              }
              md += '\n';
            }
          }
          break;
        case 'bookmark':
          md += `[${b.properties?.bookmarkTitle || b.content}](${b.properties?.bookmarkUrl})\n\n`;
          break;
        default:
          md += `${b.content}\n\n`;
      }
    }

    return md;
  }
}

export const notebookStorage = new NotebookStorageService();
