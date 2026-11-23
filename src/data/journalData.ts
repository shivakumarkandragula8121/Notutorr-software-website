import {
  JournalCollection,
  StickerItem,
  JournalEntryFull,
  JournalEvent,
  MemoryItem,
} from '../types/journal';

export const initialCollections: JournalCollection[] = [
  { id: 'col-study', name: 'Study & UPSC', icon: '📚', color: '#80563E' },
  { id: 'col-growth', name: 'Personal Growth', icon: '🌱', color: '#5B8266' },
  { id: 'col-travel', name: 'Travel & Solitude', icon: '✈️', color: '#3E6B89' },
  { id: 'col-family', name: 'Family & Home', icon: '🏡', color: '#895B72' },
  { id: 'col-health', name: 'Health & Fitness', icon: '⚡', color: '#D97736' },
];

export const stickerLibrary: StickerItem[] = [
  // Flowers & Nature
  { id: 'st-1', name: 'Sakura Blossom', category: 'Flowers', emoji: '🌸' },
  { id: 'st-2', name: 'Sunflower', category: 'Flowers', emoji: '🌻' },
  { id: 'st-3', name: 'Lotus', category: 'Flowers', emoji: '🪷' },
  { id: 'st-4', name: 'Four Leaf Clover', category: 'Nature', emoji: '🍀' },
  { id: 'st-5', name: 'Green Seedling', category: 'Nature', emoji: '🌱' },
  { id: 'st-6', name: 'Eucalyptus Leaf', category: 'Nature', emoji: '🌿' },
  // Stars & Hearts
  { id: 'st-7', name: 'Sparkles', category: 'Stars', emoji: '✨' },
  { id: 'st-8', name: 'Golden Star', category: 'Stars', emoji: '⭐' },
  { id: 'st-9', name: 'Shooting Star', category: 'Stars', emoji: '🌠' },
  { id: 'st-10', name: 'Warm Heart', category: 'Hearts', emoji: '🤎' },
  { id: 'st-11', name: 'Red Heart', category: 'Hearts', emoji: '❤️' },
  { id: 'st-12', name: 'Sparkling Heart', category: 'Hearts', emoji: '💖' },
  // Study & Focus
  { id: 'st-13', name: 'Open Book', category: 'Study', emoji: '📖' },
  { id: 'st-14', name: 'Coffee Cup', category: 'Study', emoji: '☕' },
  { id: 'st-15', name: 'Fountain Pen', category: 'Study', emoji: '✒️' },
  { id: 'st-16', name: 'Hourglass', category: 'Study', emoji: '⏳' },
  // Travel & Memories
  { id: 'st-17', name: 'Camera', category: 'Travel', emoji: '📷' },
  { id: 'st-18', name: 'Snow Mountain', category: 'Travel', emoji: '🏔️' },
  { id: 'st-19', name: 'Vintage Map', category: 'Travel', emoji: '🗺️' },
  // Washi Tape & Labels
  { id: 'st-20', name: 'Beige Tape', category: 'Washi Tape', emoji: '🎗️' },
  { id: 'st-21', name: 'Celebration Confetti', category: 'Celebrations', emoji: '🎉' },
  { id: 'st-22', name: 'Candle Light', category: 'Emotions', emoji: '🕯️' },
];

export const initialJournalEntriesFull: JournalEntryFull[] = [
  {
    id: 'entry-2026-11-22',
    date: '2026-11-22',
    title: 'Silent Mornings and the Architecture of Clarity',
    subtitle: 'Reflections after completing GS-2 Polity mock series',
    snippet:
      'Woke up early before dawn. The mist over the balcony reminded me of why quiet dedication matters more than anxious haste. Completed four 15-marker answers on Article 200 before the city woke up...',
    coverImage:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop',
    mood: 'peaceful',
    moodEmoji: '☕',
    collectionId: 'col-growth',
    tags: ['Mindfulness', 'GS-2', 'Daily Routine'],
    isFavorite: true,
    isImportant: true,
    createdAt: '2026-11-22T06:30:00Z',
    updatedAt: '2026-11-22T21:40:00Z',
    lastSavedAt: '9:40 PM',
    blocks: [
      {
        id: 'b-1',
        type: 'heading',
        content: 'Finding Stillness in the Process',
      },
      {
        id: 'b-2',
        type: 'paragraph',
        content:
          'There is a quiet rhythm that settles in once the morning tea is brewed and the notebooks are opened. Today was about synthesis—connecting Supreme Court rulings on federalism with institutional checks and balances.',
      },
      {
        id: 'b-3',
        type: 'quote',
        content:
          '“We do not rise to the level of our expectations, we fall to the level of our training.” — Archilochus',
      },
      {
        id: 'b-4',
        type: 'image',
        content:
          'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=1000&auto=format&fit=crop',
        caption: 'The study desk at 06:15 AM with fresh notes.',
      },
      {
        id: 'b-5',
        type: 'checklist',
        content: 'Daily Intentions',
        checklistItems: [
          { id: 'ci-1', text: 'Revise Article 200 & Article 142 judicial precedents', checked: true },
          { id: 'ci-2', text: 'Drink 2.5L water and take 20 min evening walk', checked: true },
          { id: 'ci-3', text: 'Write down 3 things I am deeply grateful for', checked: true },
        ],
      },
      {
        id: 'b-6',
        type: 'paragraph',
        content:
          'Evening ended with a conversation with grandfather. He spoke about patience during his civil service days in Andhra Pradesh. Some lessons never change with time.',
      },
    ],
  },
  {
    id: 'entry-2026-11-18',
    date: '2026-11-18',
    title: 'The Breakthrough in Speed and Structuring',
    subtitle: 'Answer writing drill milestones',
    snippet:
      'Reduced introduction formulation time to 80 seconds. Structuring with the 3-pillar format is becoming second nature. Celebrated with evening filter coffee...',
    coverImage:
      'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop',
    mood: 'inspired',
    moodEmoji: '💡',
    collectionId: 'col-study',
    tags: ['Mains Writing', 'Breakthrough'],
    isFavorite: false,
    isImportant: false,
    createdAt: '2026-11-18T14:00:00Z',
    updatedAt: '2026-11-18T20:15:00Z',
    lastSavedAt: '8:15 PM',
    blocks: [
      {
        id: 'b-11',
        type: 'heading',
        content: 'Small Wins Compound Over Months',
      },
      {
        id: 'b-12',
        type: 'paragraph',
        content:
          'A month ago, writing a 15-marker took me nearly 16 minutes with frequent pauses. Today, I finished four full questions in 42 minutes without sacrificing handwriting legibility or diagram accuracy.',
      },
    ],
  },
  {
    id: 'entry-2026-11-12',
    date: '2026-11-12',
    title: 'Autumn Rain, Old Books, and Quiet resolve',
    subtitle: 'A rainy Sunday afternoon at the local library',
    snippet:
      'The scent of rain on dry leaves outside the bay window. Read Bipan Chandra’s chapters on the freedom struggle while rain tapped against the glass...',
    coverImage:
      'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=1200&auto=format&fit=crop',
    mood: 'reflective',
    moodEmoji: '🌧️',
    collectionId: 'col-travel',
    tags: ['Solitude', 'Reading', 'Rainy Day'],
    isFavorite: true,
    isImportant: false,
    createdAt: '2026-11-12T16:00:00Z',
    updatedAt: '2026-11-12T19:30:00Z',
    lastSavedAt: '7:30 PM',
    blocks: [
      {
        id: 'b-21',
        type: 'paragraph',
        content:
          'Spent three hours listening to the rain and reading primary source letters from 1920. It puts personal struggles into perspective when you realize what generations before us weathered.',
      },
    ],
  },
];

export const initialEvents: JournalEvent[] = [
  {
    id: 'evt-1',
    title: 'UPSC CSE 2027 Prelims Notification',
    date: '2026-12-01',
    time: '10:00 AM',
    description: 'Official notification release on upsc.gov.in. Verify document readiness and photo specifications.',
    category: 'Education',
    reminderEnabled: true,
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'evt-2',
    title: "Mom & Dad's 30th Wedding Anniversary",
    date: '2026-12-14',
    time: '07:30 PM',
    description: 'Family dinner and surprise photo album presentation.',
    category: 'Family',
    reminderEnabled: true,
    createdAt: '2026-11-10T10:00:00Z',
  },
  {
    id: 'evt-3',
    title: 'All India Full Syllabus Prelims Mock #01',
    date: '2026-12-20',
    time: '09:30 AM',
    description: 'Offline exam center simulation. Paper 1 GS + Paper 2 CSAT.',
    category: 'Career',
    reminderEnabled: true,
    createdAt: '2026-11-15T10:00:00Z',
  },
];

export const initialMemories: MemoryItem[] = [
  {
    id: 'mem-1',
    title: 'Sunset over Western Ghats Trek',
    date: '2026-10-15',
    imageUrl:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
    caption: 'Reaching the summit before sunset. Pure stillness and fresh mountain breeze.',
    location: 'Coorg, Karnataka',
    stickers: ['🏔️', '✨'],
    createdAt: '2026-10-15T18:00:00Z',
  },
  {
    id: 'mem-2',
    title: 'Morning Brew & Constitution Notes',
    date: '2026-11-05',
    imageUrl:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop',
    caption: 'Pour-over coffee and DD Basu textbook at the wooden study table.',
    location: 'Study Room',
    stickers: ['☕', '📖'],
    createdAt: '2026-11-05T07:30:00Z',
  },
  {
    id: 'mem-3',
    title: 'Old Town Heritage Library',
    date: '2026-11-12',
    imageUrl:
      'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop',
    caption: 'Archways and century-old teakwood book stacks on a rainy Sunday.',
    location: 'State Central Library',
    stickers: ['🏛️', '🌧️'],
    createdAt: '2026-11-12T15:00:00Z',
  },
  {
    id: 'mem-4',
    title: 'Diwali Lights with Family',
    date: '2026-11-01',
    imageUrl:
      'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?q=80&w=800&auto=format&fit=crop',
    caption: 'Diyas lighting the courtyard. Warm sweets, laughter and blessings.',
    location: 'Hometown',
    stickers: ['🪔', '🏡'],
    createdAt: '2026-11-01T20:00:00Z',
  },
];
