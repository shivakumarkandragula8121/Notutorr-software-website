import { SubjectDetailedData, TopicItem, SubjectModule, SubSubjectOption } from '../types/learningSpace';

// Sample comprehensive seed data for "Art and Culture"
export const ART_AND_CULTURE_TOPICS: TopicItem[] = [
  {
    id: 'art-top-1',
    serialNumber: 1,
    title: 'Indus Valley Civilisation Architecture & Town Planning',
    subheading: 'Grid system, Great Bath, granaries, drainage network, and terracotta seals',
    estimatedMinutes: 45,
    isCompleted: true,
    video: {
      title: 'Harappan Architecture, Urban Planning & Material Culture Masterclass',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Ex-Civil Servant & Senior History Faculty',
      duration: '42:15 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Introduction & Geographic Spread of Harappa' },
        { time: '09:20', title: 'Citadel vs Lower Town & Fortifications' },
        { time: '18:45', title: 'Great Bath & Advanced Drainage Engineering' },
        { time: '29:10', title: 'Terracotta Figurines, Seals & Script Analysis' },
        { time: '38:00', title: 'Mains 2027 Value Addition & Comparative Matrix' },
      ],
    },
    notes: {
      title: 'Indus Valley Civilisation: Urban Architecture & Engineering Feats',
      subtitle: 'Complete Theoretical Foundation for UPSC CSE GS Paper 1',
      readTime: '15 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Indus_Valley_Architecture_Comprehensive_Notes.pdf',
      sections: [
        {
          heading: '1. Introduction & Chronological Framework',
          subheading: 'Mature Harappan Phase (c. 2600 – 1900 BCE)',
          content: [
            'The Indus Valley Civilisation (IVC), also known as the Harappan Civilisation, represents the zenith of Bronze Age urban planning in South Asia. Unlike contemporary Bronze Age civilisations in Egypt and Mesopotamia which emphasized monumental royal tombs and religious palaces, Harappan architecture was fundamentally civic, utilitarian, and deeply egalitarian in spirit.',
            'Major urban centers including Mohenjo-Daro, Harappa, Dholavira, Lothal, Kalibangan, and Rakhigarhi demonstrate remarkable standardization across brick proportions (1:2:4 ratio), municipal governance, and sanitation engineering.',
          ],
          keyTakeaway: 'Utility and egalitarian public welfare over monumental royal despotism distinguish Harappan urbanism from Egypt and Mesopotamia.',
        },
        {
          heading: '2. The Grid Iron Pattern & Urban Zonation',
          content: [
            'Most Harappan settlements were bifurcated into two distinct administrative segments: a raised Citadel (Upper Town) on the western periphery and a larger Lower Town to the east.',
            'Streets were laid out on a strict cardinal grid aligned north-south and east-west, intersecting at precise 90-degree right angles (chessboard pattern). Residential houses never opened their main doorways directly onto principal thoroughfares to maintain privacy and mitigate dust and noise.',
          ],
          table: {
            headers: ['Architectural Element', 'Engineering Features', 'Key Sites'],
            rows: [
              ['Citadel (Upper Town)', 'Built on mud-brick platforms; housed public structures & granaries', 'Harappa, Mohenjo-Daro, Kalibangan'],
              ['Great Bath', 'Water-tight bitumen gypsum mortar; flight of steps; dressing rooms', 'Mohenjo-Daro'],
              ['Tidal Dockyard', 'Trapezoidal basin connected to Bhogavo river; lock-gate system', 'Lothal (Gujarat)'],
              ['Reservoirs & Water Harvesting', 'Cut through rock; 16 cascading bunds and stone reservoirs', 'Dholavira (Kutch)'],
            ],
          },
        },
        {
          heading: '3. Underground Drainage System: An Ancient Marvel',
          content: [
            'Every residential house had an individual soak-pit and bathroom paved with tightly fitted burnt bricks. Wastewater flowed through concealed clay pipes into covered municipal drains running along every street.',
            'Drains were capped with limestone inspection slabs and fitted with sumps to collect solid waste, ensuring zero stagnation or contamination of drinking wells—an engineering standard unmatched until Roman antiquity.',
          ],
          keyTakeaway: 'Standardized burnt bricks (1:2:4) and subterranean inspection drains reflect strong municipal administration.',
        },
      ],
    },
    revisionNotes: {
      title: 'Harappan Architecture · High-Yield Micro Revision Synopsis',
      subtitle: 'Last-Mile Revision Sheet for UPSC Prelims & Mains',
      readTime: '4 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Harappan_Architecture_Revision_Notes.pdf',
      sections: [
        {
          heading: '⚡ Core Facts at a Glance',
          content: [
            '• Brick Ratio: 1 (depth) : 2 (width) : 4 (length). Standard across all IVC sites.',
            '• City Layout: 2 parts (Citadel + Lower Town). EXCEPTION: Dholavira is divided into 3 parts (Citadel, Middle Town, Lower Town).',
            '• Kalibangan: Evidence of furrowed agricultural fields, fire altars, and absence of standardized burnt drainage in early phases.',
            '• Lothal: World’s earliest known tidal dockyard; bead-making factory; joint burials.',
            '• Chanhudaro: Only IVC settlement WITHOUT a fortified Citadel; bead manufacturing capital.',
          ],
        },
        {
          heading: '🎯 Keywords to Insert in Mains GS Paper 1',
          content: [
            '1. "Cardo-Decumanus Grid Iron orientation" — streets intersecting at right angles.',
            '2. "Sanitary consciousness & public hygiene primacy" — covered drains with corbelled arches.',
            '3. "Secular utilitarianism" — lack of monumental temples, dynastic statues, or royal burial palaces.',
            '4. "Water stewardship" — Dholavira’s rock-cut stepwells and storm-water management.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'Consider the following statements regarding the urban architecture of the Indus Valley Civilisation:\n1. Almost all settlements followed a strict bipartite division into a western Citadel and an eastern Lower Town.\n2. Residential buildings routinely featured multiple windows directly facing principal commercial streets.\n3. Dholavira is unique among Harappan sites for having a tripartite urban division.\nWhich of the statements given above is/are correct?',
          options: [
            '(a) 1 and 2 only',
            '(b) 1 and 3 only',
            '(c) 3 only',
            '(d) 1, 2 and 3',
          ],
          correctOption: 1,
          explanation: 'Statements 1 and 3 are correct. Statement 2 is incorrect because Harappan residential houses maintained privacy by having no windows or doorways opening onto main streets; they opened into inner courtyards and private alleys.',
        },
        {
          id: 'mcq-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'With reference to the Great Bath discovered at Mohenjo-Daro, consider the following features:\n1. It was made water-tight by applying a thick layer of natural bitumen between baked bricks.\n2. It was flanked by porticoes and rooms on three sides, likely serving ritual purification purposes.\nWhich of the statements given above is/are correct?',
          options: [
            '(a) 1 only',
            '(b) 2 only',
            '(c) Both 1 and 2',
            '(d) Neither 1 nor 2',
          ],
          correctOption: 2,
          explanation: 'Both statements are correct. The Great Bath floor was made impermeable using gypsum plaster and bitumen (natural tar). Rooms surrounded the central pool, interpreted as changing rooms for ritual ablutions.',
        },
        {
          id: 'mcq-3',
          questionNumber: 3,
          difficulty: 'Moderate',
          question: 'Which one of the following Harappan sites has yielded the archaeological evidence of a dockyard?',
          options: [
            '(a) Kalibangan',
            '(b) Lothal',
            '(c) Banawali',
            '(d) Surkotada',
          ],
          correctOption: 1,
          explanation: 'Lothal in Gujarat features an engineering marvel: a tidal dockyard with a spillway and sluice gate built along the Sabarmati-Bhogavo river basin for maritime commerce with Mesopotamia.',
        },
        {
          id: 'mcq-4',
          questionNumber: 4,
          difficulty: 'Foundational',
          question: 'The standard ratio of Harappan baked bricks used across virtually all settlements was:',
          options: [
            '(a) 1 : 2 : 3',
            '(b) 1 : 2 : 4',
            '(c) 1 : 3 : 5',
            '(d) 2 : 3 : 4',
          ],
          correctOption: 1,
          explanation: 'Harappan bricks consistently adhered to the 1 : 2 : 4 thickness to width to length ratio (typically 7 × 14 × 28 cm), demonstrating rigorous civic standardization.',
        },
        {
          id: 'mcq-5',
          questionNumber: 5,
          difficulty: 'High-Yield',
          question: 'Evidence of ploughed agricultural fields and fire altars has been discovered at which of the following Harappan sites?',
          options: [
            '(a) Kalibangan',
            '(b) Chanhudaro',
            '(c) Alamgirpur',
            '(d) Sutkagan Dor',
          ],
          correctOption: 0,
          explanation: 'Kalibangan (Rajasthan), situated along the dried bed of the Ghaggar river, yielded distinct grid-pattern furrow marks of ploughed fields and series of clay fire altars indicating ritual sacrifices.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-1',
        question: 'Discuss the salient features of town planning in the Indus Valley Civilisation. How does the ancient concept of urban sanitation compare with contemporary municipal governance challenges in Indian metros? (250 Words, 15 Marks)',
        marks: '15 Marks',
        wordLimit: '250 Words',
        evaluationCriteria: [
          'Clarity on Harappan town planning (Citadel, grid pattern, drainage, building materials)',
          'Analytical comparison with modern Indian urban challenges (solid waste, urban floods, zoning)',
          'Specific site examples (Dholavira, Mohenjo-Daro, Lothal)',
          'Pragmatic policy suggestions aligned with Smart Cities & AMRUT missions',
        ],
        modelFramework: {
          introduction: 'Introduce the Indus Valley Civilisation as the torchbearer of scientific urbanism in antiquity (2600-1900 BCE), highlighting its utilitarian civic governance.',
          coreArguments: [
            'Architectural Prowess: Cardo-decumanus grid streets, standard burnt bricks (1:2:4), and dual zoning (Citadel vs Lower Town).',
            'Sanitary Engineering: Subterranean inspection sumps and domestic wastewater channels preventing open gutter overflows.',
            'Modern Parallels & Contrast: Contemporary Indian metros suffer from unplanned encroached wetlands, open stormwater drains, and civic apathy, contrasting with Harappan municipal discipline.',
            'Urban Flood Management: Dholavira’s cascading 16 reservoirs vs modern Bengaluru/Chennai recurrent urban flooding due to lake-bed concretization.',
          ],
          valueAdditionTip: 'Quote the High-Powered Expert Committee (HPEC) on Urban Infrastructure and cite Dholavira as an ancient prototype of Sponge Cities.',
          conclusion: 'Reiterate that sustainable urbanization requires integrating ancient civilizational wisdom of water conservation and sanitary discipline with modern geospatial planning.',
        },
      },
    },
  },
  {
    id: 'art-top-2',
    serialNumber: 2,
    title: 'Mauryan Art & Architecture: Pillars, Caves & Stupas',
    subheading: 'Ashokan monolithic pillars, Barabar rock-cut caves, and early Sanchi stupa architecture',
    estimatedMinutes: 50,
    isCompleted: true,
    video: {
      title: 'Mauryan Monolithic Pillars, Ashokan Edicts & Cave Architecture',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '48:30 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Court Art vs Popular Art Differentiation' },
        { time: '11:15', title: 'Ashokan Monolithic Pillars & Bell Capitals' },
        { time: '22:40', title: 'Barabar & Nagarjuni Caves for Ajivika Sect' },
        { time: '34:20', title: 'Stupa Evolution: Medhi, Anda, Harmika, Chhatra' },
        { time: '44:00', title: 'Persian (Achaemenian) Influence vs Indigenous Mastery' },
      ],
    },
    notes: {
      title: 'Mauryan Art: Court Art, Ashokan Pillars and Stupa Evolution',
      subtitle: 'Complete Guide to Mauryan Imperial Patronage and Buddhist Architecture',
      readTime: '14 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Mauryan_Art_and_Architecture_Notes.pdf',
      sections: [
        {
          heading: '1. Bifurcation: Court Art vs Popular Art',
          content: [
            'Mauryan art marks the monumental transition from timber to permanent stone architecture in India. Ananda Coomaraswamy classified Mauryan art into Court Art (state-sponsored imperial expressions) and Popular Art (individual craftsmen and folk worship).',
            'Court Art includes Ashokan monolithic pillars, royal palaces at Kumrahar, and imperial stupas. Popular Art includes monumental Yaksha and Yakshini sculptures (Didarganj Yakshini) and terracotta folk figurines.',
          ],
        },
        {
          heading: '2. Ashokan Monolithic Pillars',
          content: [
            'Carved from single blocks of buff-colored Chunar sandstone, Ashokan pillars served as moral beacons (Dhamma Lipi) across the empire.',
            'A typical pillar consists of: (1) Circular tapering Shaft (without base), (2) Inverted Bell or Lotus Capital, (3) Circular or square Abacus, and (4) Crowning Animal Figure (Lion, Bull, Elephant). All pillars feature the distinctive Mauryan Glass-like Mirror Polish.',
          ],
          keyTakeaway: 'Mauryan pillars are monolithic without separate bases, whereas Achaemenian pillars are composed of segments with carved bases.',
        },
      ],
    },
    revisionNotes: {
      title: 'Mauryan Art · High-Yield Micro Revision Synopsis',
      subtitle: 'Quick Flash Notes for UPSC CSE Revision',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Mauryan_Art_Revision_Sheet.pdf',
      sections: [
        {
          heading: '⚡ Core Pillars & Capitals Matrix',
          content: [
            '• Sarnath Pillar: 4 lions seated back-to-back; Abacus has Elephant, Horse, Bull, Lion separated by 24-spoke Dharma Chakras. Adopted as National Emblem.',
            '• Rampurva (Bihar): Lion Capital + Bull Capital (Bull now housed in Rashtrapati Bhavan).',
            '• Lauriya Nandangarh: Single lion capital with intact Ashokan Dhamma edict.',
            '• Barabar Caves: Lomas Rishi & Sudama caves gifted to Ajivika monks by Ashoka and Dasharatha.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-m-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The famous Didarganj Yakshini sculpture discovered near Patna is an exemplary masterpiece belonging to which artistic tradition?',
          options: [
            '(a) Kushana Mathura School',
            '(b) Mauryan Folk/Popular Art',
            '(c) Sunga Terracotta Tradition',
            '(d) Gupta Classical School',
          ],
          correctOption: 1,
          explanation: 'The life-size Didarganj Yakshini holding a fly-whisk (chauri) carved from polished Chunar sandstone is the pinnacle of Mauryan Popular Art, famous for its mirror-like polish and anatomical realism.',
        },
        {
          id: 'mcq-m-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'Which of the following animals is NOT depicted on the circular abacus of the Sarnath Lion Capital?',
          options: [
            '(a) Bull',
            '(b) Elephant',
            '(c) Deer',
            '(d) Horse',
          ],
          correctOption: 2,
          explanation: 'The abacus of the Sarnath capital features four galloping animals separated by Dharma Chakras: Elephant (East), Horse (South), Bull (West), and Lion (North). Deer is not on the abacus.',
        },
        {
          id: 'mcq-3-m',
          questionNumber: 3,
          difficulty: 'Moderate',
          question: 'The Lomas Rishi cave in the Barabar Hills of Bihar is celebrated architecturally for:',
          options: [
            '(a) The earliest known representation of the chaitya arch carved in stone imitating timber facade',
            '(b) First depiction of Ravana shaking Mount Kailash',
            '(c) Earliest surviving fresco murals in India',
            '(d) Greek Corinthian capitals',
          ],
          correctOption: 0,
          explanation: 'Lomas Rishi cave entrance features a carved semicircular Chaitya arch faithfully reproducing timber carpentry and a frieze of elephants bowing before stupas.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-2',
        question: 'Critically analyze the extent to which Mauryan pillar architecture was influenced by Persian (Achaemenian) traditions. (150 Words, 10 Marks)',
        marks: '10 Marks',
        wordLimit: '150 Words',
        evaluationCriteria: [
          'Identification of stylistic similarities (stone polish, bell capital, animal motifs)',
          'Clear articulation of indigenous differentiations (monolithic vs segmented, purpose, shaft design)',
          'Balanced conclusion acknowledging civilizational cross-pollination without diminishing indigenous craftsmanship',
        ],
        modelFramework: {
          introduction: 'Both empires utilized monumental stone pillars as symbols of imperial sovereignty, prompting debates on cultural diffusion vs indigenous genius.',
          coreArguments: [
            'Similarities: Lustrous mirror polish and bell-shaped inverted lotus capitals.',
            'Distinctive Differences: Ashokan pillars are monolithic single stones; Achaemenian pillars are composed of joined stone segments.',
            'Base Design: Ashokan shafts rise without a separate base; Persian pillars rest on elaborate fluted bases.',
            'Purpose: Ashokan pillars propagated pacifist ethical Dhamma edicts, whereas Persian pillars supported palace roofs at Persepolis.',
          ],
          valueAdditionTip: 'Draw a comparative side-by-side sketch distinguishing the tapering monolithic Ashokan shaft from the fluted Achaemenian column.',
          conclusion: 'Ashokan pillars were a triumph of indigenous Indian stoneworkers, creatively adapting international motifs into a distinct spiritual idiom.',
        },
      },
    },
  },
  {
    id: 'art-top-3',
    serialNumber: 3,
    title: 'Post-Mauryan Sculpture: Gandhara, Mathura & Amaravati Schools',
    subheading: 'Comparative stylistic analysis, material, patrons, and Buddha iconographic evolution',
    estimatedMinutes: 45,
    isCompleted: false,
    video: {
      title: 'Gandhara, Mathura and Amaravati Schools of Sculpture',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '40:00 mins',
      hasAccess: false, // User has NO access for this video
      chapters: [
        { time: '00:00', title: 'Origin of Buddha Anthropomorphic Representation' },
        { time: '12:00', title: 'Gandhara: Greco-Roman Influence & Apollo Features' },
        { time: '24:00', title: 'Mathura: Indigenous Fleshy Realism & Red Sandstone' },
        { time: '33:00', title: 'Amaravati: Narrative Reliefs & White Marble' },
      ],
    },
    notes: {
      title: 'Post-Mauryan Sculpture: The Triad of Gandhara, Mathura and Amaravati',
      subtitle: 'Comparative Matrix for UPSC CSE Prelims & Mains',
      readTime: '12 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Sculpture_Schools_Comparative_Study.pdf',
      sections: [
        {
          heading: '1. Genesis of Buddha’s Anthropomorphic Depiction',
          content: [
            'In early Buddhist art (Sanchi, Bharhut), the Buddha was represented solely through symbols: Footprints (Paduka), Bodhi Tree, Empty Throne, Wheel of Law (Chakra), and Stupa (Mahaparinirvana).',
            'With the advent of the Mahayana school during Kanishka’s reign (1st-2nd century CE), human (anthropomorphic) images of Buddha emerged simultaneously in Gandhara and Mathura.',
          ],
        },
        {
          heading: '2. Comparative Architectural Matrix',
          content: ['The three schools differed significantly in patronage, stone material, aesthetic ideals, and religious focus.'],
          table: {
            headers: ['Feature', 'Gandhara School', 'Mathura School', 'Amaravati School'],
            rows: [
              ['Geography', 'North-West Frontier (Peshawar, Taxila)', 'Yamuna Basin (Mathura, Sonkh)', 'Krishna-Godavari Valley (Amaravati, Nagarjunakonda)'],
              ['Patrons', 'Kushana Emperors', 'Kushana Emperors', 'Satavahana & Ikshvaku Rulers'],
              ['Material', 'Grey/Bluish-grey schist and stucco', 'Spotted red sandstone', 'White limestone / marble'],
              ['External Influence', 'Heavy Greco-Roman Hellenistic', 'Strictly indigenous Indian tradition', 'Strictly indigenous, narrative dynamism'],
              ['Buddha Features', 'Wavy hair, sharp nose, muscular torso, heavy drapery like Roman toga', 'Shaven head/curls, fleshy muscular warmth, smiling face, transparent clingy drapery', 'Dynamic crowd scenes, slender elongated feminine and masculine forms'],
            ],
          },
        },
      ],
    },
    revisionNotes: {
      title: 'Sculpture Schools · Quick Comparison Flashcard',
      subtitle: 'Key Prelims Memory Aids',
      readTime: '2 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Sculpture_Schools_Flashcards.pdf',
      sections: [
        {
          heading: '🔥 Quick Elimination Pointers',
          content: [
            '• Gandhara = Grey Schist + Greco-Buddhist + Meditative Apollo eyes.',
            '• Mathura = Red Spotted Sandstone + Multi-religious (Buddhism + Jainism + Hinduism). First image of Vishnu & Shiva also crafted here.',
            '• Amaravati = White Marble/Limestone + Jataka Narrative panels + Satavahana patronage.',
          ],
        },
      ],
    },
    hasPYQs: false, // Demonstrates empty PYQs handling
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-s-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'Which of the following sculpture schools used spotted red sandstone as its chief medium of expression?',
          options: [
            '(a) Gandhara School',
            '(b) Mathura School',
            '(c) Amaravati School',
            '(d) Sarnath School',
          ],
          correctOption: 1,
          explanation: 'The Mathura School flourished in Uttar Pradesh using locally quarried spotted red sandstone from Sikri and Rupbas.',
        },
        {
          id: 'mcq-s-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'The presence of curly hair, elongated earlobes, and a pronounced cranial protuberance (Ushnisha) in Buddha iconography originated primarily under the influence of:',
          options: [
            '(a) Persian Court Etiquette',
            '(b) Hellenistic Greek Sculptural Traditions',
            '(c) Dravidian Temple Vastu',
            '(d) Chinese Silk Route Silk Embroidery',
          ],
          correctOption: 1,
          explanation: 'Hellenistic Greco-Roman artisans in the Gandhara region modeled the Buddha after the Greek god Apollo, introducing realistic wavy hair, Apollo facial features, and heavy Roman togas.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-3',
        question: 'Differentiate between the Gandhara and Mathura schools of art with respect to their artistic influences, religious diversity, and aesthetic philosophy. (150 Words, 10 Marks)',
        marks: '10 Marks',
        wordLimit: '150 Words',
        evaluationCriteria: ['Material comparison', 'Foreign influence vs Indigenous roots', 'Multireligious scope of Mathura'],
        modelFramework: {
          introduction: 'Flourishing under the Kushana empire, Gandhara and Mathura established the canonical representations of the Buddha.',
          coreArguments: [
            'Aesthetic Ideals: Gandhara focused on Hellenistic realism, realistic drapery, and anatomical precision; Mathura prioritized internal spiritual grace (Prana) and warm vitality.',
            'Religious Scope: Gandhara was almost exclusively Buddhist; Mathura sculpted Hindu deities (Kartikeya, Vishnu, Shiva lingas) and Jain Tirthankaras (Ayagapatas).',
          ],
          valueAdditionTip: 'Mention the headless statue of Kanishka in Mathura as an example of royal portraiture in Indian art.',
          conclusion: 'Both schools synthesized into the classical Gupta aesthetic of Sarnath, creating the Golden Age of Indian sculpture.',
        },
      },
    },
  },
  {
    id: 'art-top-4',
    serialNumber: 4,
    title: 'Gupta Age: The Golden Age of Temple Architecture & Caves',
    subheading: 'Evolution of Nagara temple styles from flat roofs to Panchyatana sikhara, and Ajanta cave murals',
    estimatedMinutes: 50,
    isCompleted: false,
    video: {
      title: 'Gupta Architecture, Temple Evolution & Ajanta-Ellora Murals',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '45:00 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: '5 Stages of Gupta Temple Evolution' },
        { time: '14:20', title: 'Deogarh Dashavatara Temple: First Panchayatana Style' },
        { time: '26:40', title: 'Ajanta Cave Paintings: Fresco Secco Technique' },
        { time: '38:00', title: 'Sultanganj Bronze Buddha & Sarnath Standing Buddha' },
      ],
    },
    notes: {
      title: 'Gupta Architecture: The Birth of the Free-Standing Hindu Temple',
      subtitle: 'Structural Progression from Stage 1 to Stage 5',
      readTime: '15 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Gupta_Temple_Architecture_Notes.pdf',
      sections: [
        {
          heading: '1. Five Evolutionary Stages of Gupta Temple Architecture',
          content: [
            'Stage 1: Flat roof, square sanctum (Garbhagriha), shallow portico with four pillars. Example: Temple No. 17 at Sanchi.',
            'Stage 2: Addition of a covered ambulatory path (Pradakshina Patha) around the sanctum and two-storeyed structure. Example: Parvati Temple at Nachna Kuthara.',
            'Stage 3: Emergence of the low curvilinear spire (Shikhara) and the Panchayatana layout (one main temple surrounded by four subsidiary shrines). Example: Dashavatara Temple at Deogarh (Jhansi).',
            'Stage 4: Rectangular temples with barrel-vaulted roofs (Apsidal plan). Example: Ter temple (Maharashtra).',
            'Stage 5: Circular temples with projected cardinal shrines. Example: Maniyar Math at Rajgir.',
          ],
        },
      ],
    },
    revisionNotes: {
      title: 'Gupta Architecture · Revision Synopsis',
      subtitle: 'Key Highlights',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Gupta_Architecture_Revision.pdf',
      sections: [
        {
          heading: '🎯 High-Yield Sites to Remember',
          content: [
            '• Dashavatara Temple, Deogarh: Earliest Panchayatana temple; famous Sheshashayi Vishnu relief.',
            '• Bhitargaon Temple (Kanpur): Earliest surviving brick temple with true arch construction.',
            '• Ajanta Caves: 29 rock-cut Buddhist caves; famous Bodhisattva Padmapani and Vajrapani frescoes.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-g-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'Which of the following Gupta period temples is constructed entirely out of terracota bricks?',
          options: [
            '(a) Deogarh Dashavatara Temple',
            '(b) Bhitargaon Temple',
            '(c) Eran Varaha Temple',
            '(d) Tigawa Kankali Devi Temple',
          ],
          correctOption: 1,
          explanation: 'Bhitargaon Temple in Kanpur district, UP is the oldest surviving terracotta brick temple featuring a curvilinear shikhara and early pointed arches.',
        },
        {
          id: 'mcq-g-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'Consider the following statements regarding the Ajanta caves:\n1. All paintings in Ajanta were executed exclusively during the reign of Chandragupta II.\n2. The mural technique used is fresco-secco where paint was applied to a dry plaster surface.\nWhich of the statements given above is/are correct?',
          options: [
            '(a) 1 only',
            '(b) 2 only',
            '(c) Both 1 and 2',
            '(d) Neither 1 nor 2',
          ],
          correctOption: 1,
          explanation: 'Statement 1 is incorrect: Ajanta caves span two distinct phases—Satavahana period (2nd century BCE) and Vakataka period (5th century CE under King Harishena). Statement 2 is correct: pigments were applied onto dry clay-cow dung plaster.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-4',
        question: 'Trace the evolutionary stages of temple architecture during the Gupta period. How did it lay the foundation for classical Nagara architecture? (250 Words, 15 Marks)',
        marks: '15 Marks',
        wordLimit: '250 Words',
        evaluationCriteria: ['Systematic description of Stages 1 to 5', 'Diagrammatic representation of Panchayatana layout', 'Link to Nagara style elements (Amalaka, Shikhara, Mandapa)'],
        modelFramework: {
          introduction: 'The Gupta era witnessed the revolutionary departure from rock-cut caves to structural free-standing stone and brick temples.',
          coreArguments: [
            'Evolutionary Progression: From flat roof shrines (Sanchi Temple 17) to covered circumambulation (Nachna Kuthara) and Panchayatana towers (Deogarh).',
            'Nagara Lineage: The emergence of Shikhara, Garbhagriha, Antarala, and Mandapa directly crystallized into the classical North Indian Nagara temple architecture.',
          ],
          valueAdditionTip: 'Cite the iconic Sheshashayi Vishnu panel at Deogarh as an archetype of high-classical Gupta narrative sculpture.',
          conclusion: 'The Gupta temple served as the aesthetic incubator for India’s glorious architectural traditions over the subsequent millennium.',
        },
      },
    },
  },
  {
    id: 'art-top-5',
    serialNumber: 5,
    title: 'Dravidian Temple Architecture: Pallava, Chola & Vijayanagara',
    subheading: 'Rock-cut rathas, Vimana dominance, Raja Raja I Brihadeshwara temple, and Gopuram heights',
    estimatedMinutes: 55,
    isCompleted: false,
    video: {
      title: 'South Indian Temple Evolution: Pallavas, Cholas and Vijayanagara',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '52:10 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Pallava Rock-Cut Rathas at Mamallapuram' },
        { time: '14:30', title: 'Shore Temple: First Free-Standing Dravidian Temple' },
        { time: '28:15', title: 'Imperial Cholas & Brihadeshwara Vimana Engineering' },
        { time: '41:00', title: 'Vijayanagara Rayagopurams, Kalyana Mandapas & Yali Pillars' },
      ],
    },
    notes: {
      title: 'Dravidian Temple Architecture: From Pallava Shore to Vijayanagara Rayas',
      subtitle: 'Complete Guide to Dravidian Architectural Hierarchy and Engineering',
      readTime: '16 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Dravidian_Temple_Architecture_Notes.pdf',
      sections: [
        {
          heading: '1. Key Anatomical Components of Dravidian Architecture',
          content: [
            'Unlike Nagara temples where the Shikhara rises over the sanctum, Dravidian temples feature: (1) Vimana (pyramidal stepped tower over Garbhagriha crowned by a monolithic Shikhara cupola), (2) Gopuram (monumental gateway towers), (3) Mandapa (pillared assembly hall), (4) Temple Tank (Kalyani) within fortified compound walls, and (5) Dvarapalas (ferocious guardian figures guarding the shrine).',
          ],
        },
      ],
    },
    revisionNotes: {
      title: 'Dravidian Architecture · Quick Revision Notes',
      subtitle: 'Dynastic Hallmarks',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Dravidian_Architecture_Revision.pdf',
      sections: [
        {
          heading: '⚡ Dynastic Hallmarks in 1 Minute',
          content: [
            '• Pallavas: Pancha Pandava Rathas (monolithic rock cut) -> Shore Temple (structural stone).',
            '• Cholas: Vimana taller than Gopuram. Example: Brihadeshwara Temple, Thanjavur (66m Vimana with 80-tonne monolithic cupola).',
            '• Pandyas: Focus shifted to towering Gopurams dwarfing the Vimana.',
            '• Vijayanagara: Intricately carved Kalyana Mandapas, Yali (mythical lion-elephant) musical pillars, and towering Rayagopurams.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-d-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The massive 80-tonne monolithic granite dome resting atop the Vimana of the Brihadeshwara Temple at Thanjavur was engineered during the reign of which emperor?',
          options: [
            '(a) Rajendra Chola I',
            '(b) Raja Raja Chola I',
            '(c) Kulothunga Chola',
            '(d) Narasimhavarman I',
          ],
          correctOption: 1,
          explanation: 'Raja Raja Chola I completed the Brihadeshwara Temple (Peruvudaiyar Kovil) in 1010 CE, constructing an inclined ramp over 6 km long to hoist the 80-tonne granite cupola.',
        },
        {
          id: 'mcq-d-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'Monolithic pillars with rearing hippogryphs/Yalis and musical stone shafts producing distinct swaras are the signature architectural hallmark of:',
          options: [
            '(a) Rashtrakutas of Manyakheta',
            '(b) Hoysalas of Belur',
            '(c) Vijayanagara Empire',
            '(d) Kakatiyas of Warangal',
          ],
          correctOption: 2,
          explanation: 'The Vijayanagara style (e.g. Vittala Temple, Hampi) is celebrated for monolithic musical pillars and elaborate Kalyana Mandapas adorned with carved Yali figures.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-5',
        question: 'Chola temple architecture was not only a religious monument, but also the socio-economic epicenter of South Indian rural life. Elucidate. (250 Words, 15 Marks)',
        marks: '15 Marks',
        wordLimit: '250 Words',
        evaluationCriteria: ['Temple as landowner, employer, and treasury', 'Center for arts, Devadasis, and inscriptions', 'Vimana scale reflecting imperial hegemony'],
        modelFramework: {
          introduction: 'Imperial Chola temples transcend devotional sanctity to operate as urban magnets and administrative centers.',
          coreArguments: [
            'Economic Role: The temple was the largest regional employer, owning vast tax-free devadana lands and funding agrarian irrigation canals.',
            'Educational & Cultural Hub: Maintained Vedic pathashalas, libraries, and staged Bharatanatyam performances.',
            'Civic Record Keepers: Copper plate charters and stone inscriptions on temple plinths recorded local self-government (Uttiramerur inscriptions).',
          ],
          valueAdditionTip: 'Cite the Uttiramerur inscription of Parantaka I outlining Kudavolai (pot-ticket) village democracy.',
          conclusion: 'The Chola temple was an integrated institution fusing divinity, imperial prestige, and civic welfare.',
        },
      },
    },
  },
  {
    id: 'art-top-6',
    serialNumber: 6,
    title: 'Nagara & Vesara Styles: Khajuraho, Odisha & Hoysala Temples',
    subheading: 'Rekha-Deula, Pidha-Deula, erotic sculptures of Chandellas, and star-shaped stellate plans',
    estimatedMinutes: 50,
    isCompleted: false,
    video: {
      title: 'Nagara Sub-Schools & Vesara Stellate Temples Masterclass',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '46:00 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Nagara Features: Shikhara, Amalaka, Kalasha' },
        { time: '12:00', title: 'Odisha School: Jagamohana & Rekha Deula' },
        { time: '24:30', title: 'Khajuraho (Chandellas): Urushringa Turrets & Mithuna' },
        { time: '36:00', title: 'Vesara Hybrid Style: Hoysaleswara Temple at Halebidu' },
      ],
    },
    notes: {
      title: 'Nagara Sub-Schools and the Hybrid Vesara Tradition',
      subtitle: 'Comparative Study of Regional Variations Across India',
      readTime: '14 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Nagara_and_Vesara_Styles_Notes.pdf',
      sections: [
        {
          heading: '1. Regional Sub-Schools of Nagara Architecture',
          content: [
            'Odisha School: Characterized by towering Rekha Deula (sanctum spire) and Pidha Deula (pyramidal assembly hall/Jagamohana). Walls are lavishly carved on the exterior but plain on the interior. Examples: Lingaraja (Bhubaneswar), Sun Temple (Konark), Jagannath (Puri).',
            'Khajuraho School (Central India): Built by Chandella rulers out of sandstone on high platforms (Jagati). Marked by multiple miniature towers (Urushringas) clinging to the main Shikhara and intricate erotic Mithuna sculptures depicting the synthesis of Kama and Moksha. Example: Kandariya Mahadeva Temple.',
            'Solanki School (Gujarat/Rajasthan): Known for subterranean stepwells (Bavadi/Vav) and decorative torana arched entrances. Ceilings resemble inverted carved lotus rosettes. Example: Sun Temple at Modhera.',
          ],
        },
        {
          heading: '2. Vesara School: The Stellate Hybrid',
          content: [
            'Pioneered by Later Chalukyas and perfected by the Hoysalas of Belur and Halebidu.',
            'Stellate (star-shaped) plan built upon elevated platforms (Jagati). Sculpted from soft chloritic schist (soapstone) allowing lace-like filigree carving. Horizontally tiered miniature tiers replace single spires.',
          ],
        },
      ],
    },
    revisionNotes: {
      title: 'Nagara & Vesara · Quick Memory Cheat Sheet',
      subtitle: '3 Key Distinctions',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Nagara_Vesara_Cheat_Sheet.pdf',
      sections: [
        {
          heading: '📌 Must-Know Differences',
          content: [
            '• Konark Sun Temple: Conceived as a colossal stone chariot of Surya with 24 carved wheels pulled by 7 galloping horses. Declared UNESCO World Heritage.',
            '• Modhera Sun Temple: Features an expansive Surya Kund stepped water tank with 108 miniature shrines on the steps.',
            '• Halebidu Hoysaleswara: Star-shaped platform, intricate continuous horizontal friezes of elephants, horses, and floral scrolls.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-nv-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The celebrated Kandariya Mahadeva Temple at Khajuraho is dedicated to which deity and patronized by which dynasty?',
          options: [
            '(a) Lord Shiva; Chandellas',
            '(b) Lord Vishnu; Paramaras',
            '(c) Surya; Solankis',
            '(d) Mahavira; Rashtrakutas',
          ],
          correctOption: 0,
          explanation: 'Kandariya Mahadeva is the largest temple in Khajuraho dedicated to Lord Shiva, constructed by King Vidyadhara of the Chandella dynasty around 1030 CE.',
        },
        {
          id: 'mcq-nv-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'The term "Jagamohana" in traditional Odisha temple architecture refers to:',
          options: [
            '(a) The inner sanctum where the idol resides',
            '(b) The assembly hall or pillared porch adjacent to the sanctum',
            '(c) The monumental gateway tower',
            '(d) The water reservoir stepped tank',
          ],
          correctOption: 1,
          explanation: 'In Kalinga/Odisha architecture, the main sanctum is known as Deula and the adjoining pillared audience hall is known as Jagamohana (Pidha Deula).',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-6',
        question: 'Examine how the Hoysala temple architecture of Belur and Halebidu represents a creative departure from conventional Nagara and Dravida styles. (150 Words, 10 Marks)',
        marks: '10 Marks',
        wordLimit: '150 Words',
        evaluationCriteria: ['Soapstone medium', 'Stellate star-shaped plan', 'Intricate filigree narrative friezes'],
        modelFramework: {
          introduction: 'Hoysala architecture represents the zenith of the hybrid Vesara style in Karnataka (11th-14th century CE).',
          coreArguments: [
            'Stellate Geometry: Moving away from square layouts to multi-pointed star-shaped sanctums providing increased wall surface for sculpting.',
            'Soapstone Mastery: Soft chloritic schist enabled sculptors to carve lace-like jewellery, delicate celestial dancers (Madanikas), and complex friezes.',
            'Horizontal Narrative Bands: Temple basements feature tiered horizontal friezes depicting elephants (strength), lions (courage), and horses (speed).',
          ],
          valueAdditionTip: 'Note the recent inclusion of the "Sacred Ensembles of the Hoysalas" as a UNESCO World Heritage site in 2023.',
          conclusion: 'Hoysala monuments immortalize the confluence of regional Karnataka genius with pan-Indian sculptural traditions.',
        },
      },
    },
  },
  {
    id: 'art-top-7',
    serialNumber: 7,
    title: 'Indo-Islamic Architecture: Sultanate to Mughal Zenith',
    subheading: 'Arcuate system (true arch & dome), calligraphy, Pietra Dura, charbagh gardens, and Taj Mahal',
    estimatedMinutes: 50,
    isCompleted: false,
    video: {
      title: 'Indo-Islamic Architecture: True Arch, Domes and Mughal Splendour',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '47:15 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Arcuate vs Trabeate Architectural Principles' },
        { time: '12:30', title: 'Delhi Sultanate: Qutb Minar, Alai Darwaza, Tughlaq Sloping Walls' },
        { time: '26:00', title: 'Akbari Architecture: Fatehpur Sikri, Buland Darwaza' },
        { time: '39:00', title: 'Shah Jahan: Pietra Dura Inlay, White Marble, Double Dome' },
      ],
    },
    notes: {
      title: 'Indo-Islamic Architecture: The Synthesis of Trabeate and Arcuate Traditions',
      subtitle: 'From Delhi Sultanate Foundations to the Mughal Classical Pinnacle',
      readTime: '15 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Indo_Islamic_Architecture_Notes.pdf',
      sections: [
        {
          heading: '1. The Structural Shift: Trabeate vs Arcuate',
          content: [
            'Traditional Indian architecture was predominantly Trabeate (lintel-and-beam construction with corbelled brackets).',
            'Indo-Islamic architecture introduced the Arcuate system, utilizing the true keystone arch and radiating voussoirs to span vast spaces without obstructing interior pillars.',
            'Mortar: Use of high-grade lime mortar as an adhesive cementing agent enabled the erection of colossal hemispherical domes.',
          ],
          table: {
            headers: ['Feature', 'Indigenous Trabeate Style', 'Indo-Islamic Arcuate Style'],
            rows: [
              ['Roofing', 'Flat roofs, shikhara towers, corbelled ceilings', 'Hemispherical domes, bulbous double domes'],
              ['Openings', 'Horizontal stone lintels with brackets', 'True semicircular and pointed arches with keystones'],
              ['Decorative Motifs', 'Anthropomorphic figures, deities, flora/fauna', 'Arabesque floral patterns, geometric calligraphy, jali lattices'],
              ['Building Materials', 'Locally quarried granite/sandstone', 'Red sandstone, white marble, glazed ceramic tiles'],
            ],
          },
        },
      ],
    },
    revisionNotes: {
      title: 'Indo-Islamic · High-Yield Revision Matrix',
      subtitle: 'Monument Timeline',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Indo_Islamic_Revision_Sheet.pdf',
      sections: [
        {
          heading: '⚡ Dynastic Hallmarks in 30 Seconds',
          content: [
            '• Slave Dynasty: Quwwat-ul-Islam mosque (corbelled screens), Qutb Minar.',
            '• Khalji Dynasty: Alai Darwaza (earliest true arch with horseshoe profile).',
            '• Tughlaq Dynasty: Sloping battered walls (batter) for military fortification; tomb of Ghiyasuddin Tughlaq.',
            '• Lodi Dynasty: Introduction of the Double Dome and octagonal tombs.',
            '• Mughals: Charbagh four-quartered Persian garden layout, Pietra dura marble inlay, and colossal gateways.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-ii-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The decorative art technique known as "Pietra Dura", extensively utilized in Mughal monuments, involves:',
          options: [
            '(a) Carving miniature figures into ivory tusks',
            '(b) Inlaying precious and semi-precious colored stones into white marble grooves',
            '(c) Applying gold leaf enamel to bronze statues',
            '(d) Baking glazed clay tiles at high temperatures',
          ],
          correctOption: 1,
          explanation: 'Pietra Dura (Parchin Kari) is the lapidary technique of inlaying polished semi-precious stones (such as lapis lazuli, jasper, onyx, and jade) into marble surfaces to create floral arabesques.',
        },
        {
          id: 'mcq-ii-2',
          questionNumber: 2,
          difficulty: 'High-Yield',
          question: 'Which of the following architectural elements is characteristic of the Tughlaq style of architecture?',
          options: [
            '(a) Sloping external walls known as "Batter"',
            '(b) Multi-tiered rayagopurams',
            '(c) Erotic mithuna friezes',
            '(d) Star-shaped stellate platforms',
          ],
          correctOption: 0,
          explanation: 'Tughlaq architecture is recognized by its austere military aesthetic featuring heavy sloping battered walls (batter) that provide structural stability and fortress defense.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-7',
        question: 'Indo-Islamic architecture was not a simple replacement of indigenous idioms, but a harmonious aesthetic synthesis. Discuss with examples from Akbar and Shah Jahan’s monuments. (250 Words, 15 Marks)',
        marks: '15 Marks',
        wordLimit: '250 Words',
        evaluationCriteria: ['Synthesis of Trabeate and Arcuate systems', 'Akbari syncretism at Fatehpur Sikri', 'Shah Jahani perfection of symmetry and materials'],
        modelFramework: {
          introduction: 'The contact between Islamic patrons and indigenous Indian master stonemasons produced one of the world’s most sublime syncretic architectures.',
          coreArguments: [
            'Structural Synthesis: Gujarati bracketed balconies and Rajput chhatris integrated with Central Asian domes and minarets.',
            'Fatehpur Sikri: Panch Mahal utilizes five tiers of Buddhist-inspired open pillared pavilions; Jodha Bai Palace reflects Gujarati temple woodcarving executed in red sandstone.',
            'Shah Jahan’s Era: Pure white Makrana marble paired with symmetrical Persian charbagh water gardens and delicate Italian Pietra Dura.',
          ],
          valueAdditionTip: 'Reference the Tomb of Itimad-ud-Daulah in Agra as the stylistic bridge connecting Akbari sandstone to Shah Jahani marble.',
          conclusion: 'This synthesis mirrored India’s Ganga-Jamuni tehzeeb, enriching the architectural patrimony of humanity.',
        },
      },
    },
  },
  {
    id: 'art-top-8',
    serialNumber: 8,
    title: 'Indian Classical Dances & Sangeet Natak Akademi Traditions',
    subheading: 'Natya Shastra principles, 8 classical dance forms, Mudras, and Bhava-Raga-Tala matrix',
    estimatedMinutes: 45,
    isCompleted: false,
    video: {
      title: 'Indian Classical Dances: Bharatanatyam, Kathak, Kathakali & Odissi',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '44:00 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Bharata Muni’s Natya Shastra & Abhinaya Darpana' },
        { time: '12:00', title: 'Tandava vs Lasya & Nritta, Nritya, Natya' },
        { time: '22:00', title: 'Temple Origins: Bharatanatyam (Devadasi) & Odissi (Mahari)' },
        { time: '34:00', title: 'Kathakali Dramatic Make-up & Sattriya of Assam' },
      ],
    },
    notes: {
      title: 'The 8 Sangeet Natak Akademi Recognized Classical Dances',
      subtitle: 'Complete Theoretical Foundation and Performance Elements',
      readTime: '14 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Indian_Classical_Dances_Complete_Guide.pdf',
      sections: [
        {
          heading: '1. Foundations of Indian Classical Dance',
          content: [
            'All classical dance forms trace their genesis to Sage Bharata Muni’s ancient treatise Natya Shastra (5th Veda) and Nandikeshwara’s Abhinaya Darpana.',
            'Every classical dance comprises two foundational facets: (1) Tandava (masculine, vigorous, energetic representing cosmic destruction), and (2) Lasya (feminine, graceful, delicate representing love and devotion).',
            'Three performance tiers: Nritta (pure rhythmic dance), Nritya (expressive dance with facial emotions/mudras), and Natya (dramatic story narration).',
          ],
          table: {
            headers: ['Dance Form', 'State of Origin', 'Key Aesthetic Features', 'Famous Exponents'],
            rows: [
              ['Bharatanatyam', 'Tamil Nadu', 'Fire dance (Agni); Aramandi half-sit posture; Devadasi origin; Ekaharya single-dancer performance', 'Rukmini Devi Arundale, Balasaraswati'],
              ['Kathakali', 'Kerala', 'Sky/Ether dance; Green makeup (Paccha - noble), Red beard (Thadi - wicked); eye expressions; facial masks', 'Guru Kunchu Kurup, Kalamandalam Gopi'],
              ['Kathak', 'Uttar Pradesh', 'Court dance of Lucknow & Jaipur; intricate footwork (Tatkar); spins (Chakkars); Jugalbandi with tabla', 'Birju Maharaj, Sitara Devi'],
              ['Kuchipudi', 'Andhra Pradesh', 'Earth dance; brass plate balancing (Tarangam); singing dancer; Vachika abhinaya', 'Yamini Krishnamurthy, Raja-Radha Reddy'],
              ['Odissi', 'Odisha', 'Water dance; Tribhanga three-bend posture; silver filigree jewellery; Mahari origin', 'Kelucharan Mohapatra, Sonal Mansingh'],
              ['Kathak', 'Kerala', 'Air/Wind dance; solo female performance; gentle swaying movements like coconut fronds', 'Sunanda Nair, Bharati Shivaji'],
              ['Manipuri', 'Manipur', 'Rasleela of Radha-Krishna; Pung drum playing; stiff tubular skirt (Kumil); gentle footwork', 'Jhaveri Sisters, Guru Bipin Singh'],
              ['Sattriya', 'Assam', 'Founded by 15th-century Vaishnavite saint Srimanta Sankardev in monastic Sattras; Ankia Nat plays', 'Maniram Dutta, Bhabananda Barbayan'],
            ],
          },
        },
      ],
    },
    revisionNotes: {
      title: 'Classical Dances · Prelims Flash Notes',
      subtitle: '5 Cosmic Elements Association',
      readTime: '2 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Classical_Dances_Flash_Notes.pdf',
      sections: [
        {
          heading: '🔥 Five Elements (Pancha Maha Bhuta) Mapping',
          content: [
            '• Bharatanatyam = Fire (Agni)',
            '• Kathakali = Sky / Ether (Akasha)',
            '• Kuchipudi = Earth (Prithvi)',
            '• Odissi = Water (Jala)',
            '• Mohiniyattam = Air (Vayu)',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-cd-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The famous "Tribhanga" posture, wherein the body bends gracefully at the neck, torso, and knee, is the signature hallmark of which classical dance?',
          options: [
            '(a) Bharatanatyam',
            '(b) Odissi',
            '(c) Kathakali',
            '(d) Kuchipudi',
          ],
          correctOption: 1,
          explanation: 'The Tribhanga (three-bend) posture is the quintessential hallmark of Odissi dance, inspired by ancient temple sculptures at Konark and Bhubaneswar.',
        },
        {
          id: 'mcq-cd-2',
          questionNumber: 2,
          difficulty: 'Foundational',
          question: 'The traditional "Tarangam" dance, where the performer dances with feet balanced upon the rim of a brass plate while carrying a brass water pitcher, belongs to:',
          options: [
            '(a) Kuchipudi',
            '(b) Mohiniyattam',
            '(c) Kathak',
            '(d) Manipuri',
          ],
          correctOption: 0,
          explanation: 'Tarangam is the dramatic highlight of Kuchipudi performance wherein the dancer executes intricate rhythmic footwork perched on a brass plate.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-8',
        question: 'How did classical dance forms in India transition from sacred temple rituals to institutionalized secular stages in the 20th century? (150 Words, 10 Marks)',
        marks: '10 Marks',
        wordLimit: '150 Words',
        evaluationCriteria: ['Anti-Nautch movement and stigma', 'Revivalists like Rukmini Devi Arundale and Vallathol Narayana Menon', 'Modern institutional support via Sangeet Natak Akademi'],
        modelFramework: {
          introduction: 'Indian classical dance underwent a dramatic socio-cultural metamorphosis from ritual devotion to globally celebrated performance art.',
          coreArguments: [
            'Colonial Stigma & Decline: The British colonial Anti-Nautch movement criminalized the Devadasi system, causing classical arts to fall into societal disrepute.',
            'Renaissance & Institutionalization: Visionaries like Rukmini Devi Arundale (Kalakshetra) sanitized and reinvented Sadir into modern Bharatanatyam; Poet Vallathol founded Kerala Kalamandalam.',
            'Secularization: Shifting from temple sanctums to modern proscenium stages, dance evolved from exclusive caste domains into accessible art forms.',
          ],
          valueAdditionTip: 'Cite the creation of the Sangeet Natak Akademi in 1953 as the turning point for democratic preservation.',
          conclusion: 'The revival preserved civilizational soul while democratizing access for diverse practitioners.',
        },
      },
    },
  },
  {
    id: 'art-top-9',
    serialNumber: 9,
    title: 'Indian Miniature Painting Traditions: Mughal, Rajasthani & Pahari',
    subheading: 'Persian synthesis, Mewar, Kishangarh Bani Thani, Kangra lyricism, and natural pigments',
    estimatedMinutes: 45,
    isCompleted: false,
    video: {
      title: 'Indian Miniature Paintings: Mughal Atelier to Pahari Kangra Landscapes',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '41:30 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'Rules of Miniature Painting & Natural Mineral Pigments' },
        { time: '11:00', title: 'Mughal School: Hamzanama, Jahangir’s Naturalist Flora & Fauna' },
        { time: '23:00', title: 'Rajasthani Schools: Mewar, Marwar, Bundi, Kishangarh (Bani Thani)' },
        { time: '33:00', title: 'Pahari Schools: Basohli Bold Colors & Kangra Lyrical Grace' },
      ],
    },
    notes: {
      title: 'Indian Miniature Painting Traditions: Courtly Chronicles to Devotional Lyricism',
      subtitle: 'Complete Guide to Techniques, Schools and Distinctive Themes',
      readTime: '13 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Indian_Miniature_Painting_Guide.pdf',
      sections: [
        {
          heading: '1. Technical Essentials of Indian Miniatures',
          content: [
            'A miniature painting must not exceed 25 square inches in area and the subject must be depicted at no more than 1/6th of its actual human size.',
            'Executed on handmade Wasli paper using brushes made from the hairs of squirrels or kittens. Pigments were derived entirely from natural mineral sources (lapis lazuli for ultramarine blue, cinnabar for crimson, malachite for green, and crushed gold foil for embellishment).',
          ],
        },
      ],
    },
    revisionNotes: {
      title: 'Miniature Paintings · Quick Memory Map',
      subtitle: 'Schools at a Glance',
      readTime: '2 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Miniature_Painting_Memory_Map.pdf',
      sections: [
        {
          heading: '⚡ Iconic Masterpieces to Recall',
          content: [
            '• Kishangarh School: "Bani Thani" (Indian Mona Lisa) painted by Nihal Chand under King Sawant Singh. Pointed chin, lotus eyes.',
            '• Jahangir Atelier: Ustad Mansur’s famous paintings of Siberian Crane, Dodo, and Zebra.',
            '• Basohli (Pahari): Bold flaming red colors, large expressive eyes, beetle-wing fragments for jewellery.',
            '• Kangra (Pahari): Lyrical depiction of Gita Govinda, soft pastoral greenery, feminine delicacy.',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-mp-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'During the reign of which Mughal emperor did the royal atelier shift emphasis from manuscript illustration to individual portraiture and naturalist flora-fauna studies?',
          options: [
            '(a) Babur',
            '(b) Akbar',
            '(c) Jahangir',
            '(d) Aurangzeb',
          ],
          correctOption: 2,
          explanation: 'Emperor Jahangir was a naturalist and aesthetic connoisseur whose royal atelier under artists like Ustad Mansur, Abul Hasan, and Bishandas excelled in individual psychological portraits and rare wildlife paintings.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-9',
        question: 'Compare and contrast the thematic priorities of Mughal court painting with the Rajasthani and Pahari painting traditions. (150 Words, 10 Marks)',
        marks: '10 Marks',
        wordLimit: '150 Words',
        evaluationCriteria: ['Secular courtly realism vs Devotional Vaishnavite romanticism', 'Naturalism vs Stylization'],
        modelFramework: {
          introduction: 'While sharing miniature techniques, Mughal and indigenous Rajput-Pahari ateliers served fundamentally distinct cultural purposes.',
          coreArguments: [
            'Mughal Themes: Aristocratic, secular, and historical—recording court durbars, imperial hunts, battles, and scientific botanical studies.',
            'Rajput & Pahari Themes: Deeply spiritual, devotional, and romantic—revolving around Bhagavata Purana, Gita Govinda, and the eternal love of Radha-Krishna.',
            'Stylistic Treatment: Mughal art employed European foreshortening and atmospheric depth; Rajput schools celebrated bold primary colors and emotional intensity.',
          ],
          valueAdditionTip: 'Contrast Ustad Mansur’s courtly wildlife realism with Nihal Chand’s divine romanticism in Kishangarh.',
          conclusion: 'Both schools enriched Indian visual consciousness with indelible artistic masterpieces.',
        },
      },
    },
  },
  {
    id: 'art-top-10',
    serialNumber: 10,
    title: 'Bhakti & Sufi Movements: Literary & Cultural Impact',
    subheading: 'Nayanars, Alvars, Kabir, Guru Nanak, Chishti silsila, and regional vernacular languages',
    estimatedMinutes: 50,
    isCompleted: false,
    video: {
      title: 'Bhakti & Sufi Traditions: Syncretism, Vernaculars & Social Reform',
      faculty: 'Dr. Siddharth Rao',
      facultyDesignation: 'Senior Faculty & Historian',
      duration: '49:00 mins',
      hasAccess: true,
      chapters: [
        { time: '00:00', title: 'South Indian Genesis: Alvars (Vaishnava) & Nayanars (Shaiva)' },
        { time: '13:00', title: 'Saguna vs Nirguna Bhakti: Kabir, Mirabai, Surdas, Nanak' },
        { time: '27:00', title: 'Sufi Silsilas: Chishti Hospitality, Sama Music & Qawwali' },
        { time: '39:00', title: 'Rise of Vernacular Regional Literatures' },
      ],
    },
    notes: {
      title: 'Bhakti and Sufi Movements: The Great Egalitarian Cultural Wave',
      subtitle: 'Socio-Religious Reformation and Linguistic Democratization of India',
      readTime: '15 min read',
      lastUpdated: 'November 2025',
      pdfFileName: 'Bhakti_and_Sufi_Movements_Notes.pdf',
      sections: [
        {
          heading: '1. Genesis & Core Philosophy of Bhakti',
          content: [
            'Originating in 6th-century Tamil Nadu led by the Alvars (12 Vaishnava saints) and Nayanars (63 Shaiva saints), Bhakti democratized devotion by rejecting Brahminical ritual hegemony and caste barriers.',
            'Bifurcation into Nirguna (formless divine without attributes; Kabir, Guru Nanak) and Saguna (manifest divine with human incarnations; Tulsidas, Chaitanya Mahaprabhu, Mirabai).',
          ],
        },
      ],
    },
    revisionNotes: {
      title: 'Bhakti & Sufi · Quick Revision Matrix',
      subtitle: 'Saintly Philosophy Cheat Sheet',
      readTime: '3 min quick glance',
      lastUpdated: 'November 2025',
      pdfFileName: 'Bhakti_Sufi_Cheat_Sheet.pdf',
      sections: [
        {
          heading: '⚡ Saint Philosophies in 1 Sentence',
          content: [
            '• Shankaracharya: Advaita (Monism / Non-Dualism). World is Maya.',
            '• Ramanujacharya: Vishishtadvaita (Qualified Non-Dualism). Devotion to personal Vishnu leads to salvation.',
            '• Madhvacharya: Dvaita (Strict Dualism between God and individual soul).',
            '• Nimbarkacharya: Dvaitadvaita (Dualistic Non-Dualism).',
            '• Vallabhacharya: Shuddhadvaita (Pure Non-Dualism / Pushtimarg).',
          ],
        },
      ],
    },
    hasPYQs: false,
    pyqs: {
      prelims: [],
      mains: [],
    },
    mcqs: {
      prelimsQuestions: [
        {
          id: 'mcq-bs-1',
          questionNumber: 1,
          difficulty: 'Moderate',
          question: 'The philosophical doctrine of "Vishishtadvaita" (Qualified Non-Dualism) was propounded by which medieval Bhakti philosopher?',
          options: [
            '(a) Adi Shankaracharya',
            '(b) Sri Ramanujacharya',
            '(c) Madhvacharya',
            '(d) Basaveshwara',
          ],
          correctOption: 1,
          explanation: 'Sri Ramanujacharya propounded Vishishtadvaita Vedanta, asserting that the soul and physical matter are distinct qualities of Brahman.',
        },
      ],
      mainsPractice: {
        id: 'mains-prac-10',
        question: 'Explain how the Bhakti and Sufi movements accelerated the growth of regional vernacular literature across medieval India. (250 Words, 15 Marks)',
        marks: '15 Marks',
        wordLimit: '250 Words',
        evaluationCriteria: ['Shift away from elitist Sanskrit and Persian', 'Specific regional languages and poets', 'Popular folk engagement'],
        modelFramework: {
          introduction: 'The greatest linguistic contribution of Bhakti and Sufi saints was breaking the monopolistic hegemony of classical Sanskrit and Persian.',
          coreArguments: [
            'Hindi & Braj Bhasha: Kabir’s Bijak, Tulsidas’s Ramcharitmanas, and Surdas’s Sursagar transformed local dialects into literary classics.',
            'Marathi: Saint Dnyaneshwar’s Dnyaneshwari, Tukaram’s Abhangas, and Eknath’s hymns.',
            'Bengali: Chaitanya Mahaprabhu’s Vaishnavite songs and Krittibas Ojha’s Bengali Ramayana.',
            'Sufi Syntheses: Amir Khusrau’s blending of Persian and Hindavi into Qawwali and early Rekhta/Urdu poetry.',
          ],
          valueAdditionTip: 'Highlight how vernacular literature democratized constitutional and ethical values among common masses.',
          conclusion: 'Bhakti and Sufi movements laid the bedrock of India’s linguistic diversity and pluralistic composite culture.',
        },
      },
    },
  },
];

// Modules for "Art and Culture"
export const ART_AND_CULTURE_MODULES: SubjectModule[] = [
  {
    id: 'art-mod-1',
    moduleNumber: '01',
    title: 'Indian Architecture, Sculptures & Cave Traditions',
    description: 'Foundational study of Harappan town planning, Mauryan monoliths, rock-cut caves, and temple styles.',
    topicsCount: 10,
    estimatedHours: 32,
    completedTopicsCount: 2,
    topics: ART_AND_CULTURE_TOPICS,
  },
  {
    id: 'art-mod-2',
    moduleNumber: '02',
    title: 'Visual Arts, Classical & Folk Painting Traditions',
    description: 'Comprehensive analysis of prehistoric rock art, Ajanta murals, Mughal ateliers, and regional miniature schools.',
    topicsCount: 8,
    estimatedHours: 24,
    completedTopicsCount: 0,
    topics: ART_AND_CULTURE_TOPICS.slice(3, 9),
  },
  {
    id: 'art-mod-3',
    moduleNumber: '03',
    title: 'Performing Arts, Classical Music & Folk Dances',
    description: 'Hindustani and Carnatic musical systems, Gharana lineages, musical instruments, and theatrical traditions.',
    topicsCount: 7,
    estimatedHours: 20,
    completedTopicsCount: 0,
    topics: ART_AND_CULTURE_TOPICS.slice(6, 10),
  },
  {
    id: 'art-mod-4',
    moduleNumber: '04',
    title: 'Literature, Philosophy, Religions & UNESCO Heritage',
    description: 'Six classical schools of Indian philosophy (Shad-Darshana), Buddhist councils, Bhakti-Sufi synthesis, and UNESCO sites.',
    topicsCount: 9,
    estimatedHours: 26,
    completedTopicsCount: 0,
    topics: [ART_AND_CULTURE_TOPICS[9], ...ART_AND_CULTURE_TOPICS.slice(0, 5)],
  },
];

// Helper to generate dynamic full dataset for any subject
export function getSubjectDetailedData(
  subjectId: string,
  subjectName: string,
  paperCode: string,
  weightage: string,
  estimatedHours: number
): SubjectDetailedData {
  if (subjectId === 'art-and-culture') {
    return {
      subjectId,
      subjectName,
      paperCode,
      weightage,
      estimatedHours,
      userProgressPercent: 20, // 2 out of 10 completed = 20%
      modules: ART_AND_CULTURE_MODULES,
    };
  }

  if (subjectId.startsWith('ncert-')) {
    const stageConfigs = [
      {
        suffix: 'c6-8',
        moduleNumber: '01',
        title: `Class VI – VIII · Foundational NCERT Modules`,
        description: `Beginner conceptual clarity from Class 6 to Class 8 NCERT textbooks for ${subjectName}.`,
        count: 4,
        hours: Math.max(4, Math.round(estimatedHours * 0.25)),
        stageLabel: 'Class 6–8 NCERT',
      },
      {
        suffix: 'c9-10',
        moduleNumber: '02',
        title: `Class IX – X · Core NCERT Books`,
        description: `Intermediate syllabus coverage and NCERT back-exercise fundamentals for ${subjectName}.`,
        count: 4,
        hours: Math.max(5, Math.round(estimatedHours * 0.35)),
        stageLabel: 'Class 9–10 NCERT',
      },
      {
        suffix: 'c11-12',
        moduleNumber: '03',
        title: `Class XI – XII · Advanced UPSC Standard NCERTs`,
        description: `High-yield UPSC CSE Prelims & Mains textbooks from Class 11 and Class 12 NCERTs.`,
        count: 5,
        hours: Math.max(6, Math.round(estimatedHours * 0.4)),
        stageLabel: 'Class 11–12 NCERT',
      },
    ];

    const ncertModules: SubjectModule[] = stageConfigs.map((stage) => {
      const topics: TopicItem[] = Array.from({ length: stage.count }, (_, idx) => {
        const chapNum = idx + 1;
        const serial = chapNum < 10 ? `0${chapNum}` : `${chapNum}`;
        const baseTopic = ART_AND_CULTURE_TOPICS[idx % ART_AND_CULTURE_TOPICS.length];
        return {
          id: `${subjectId}-${stage.suffix}-ch${chapNum}`,
          serialNumber: chapNum,
          title: `${stage.stageLabel} · Chapter ${serial}: Foundational Concepts & Summary`,
          subheading: `Structured ${subjectName} NCERT chapter breakdown tailored for UPSC CSE Prelims & Mains.`,
          estimatedMinutes: 35,
          isCompleted: false,
          video: {
            title: `${subjectName} (${stage.stageLabel}) · Chapter ${serial} Video Lecture`,
            faculty: 'Notutorr IAS NCERT Faculty',
            facultyDesignation: 'Foundation NCERT Mentor',
            duration: '35:00 mins',
            hasAccess: true,
            chapters: [
              { time: '00:00', title: 'NCERT Chapter Context & Key Terms' },
              { time: '12:00', title: 'Line-by-Line Concept Explanation' },
              { time: '25:00', title: 'UPSC Prelims & Mains Linkage' },
            ],
          },
          notes: {
            title: `${subjectName} (${stage.stageLabel}) · Chapter ${serial} Summary`,
            subtitle: `Complete NCERT Synopsis & Key Definitions (${paperCode})`,
            readTime: '10 min read',
            lastUpdated: 'December 2026',
            pdfFileName: `${subjectName.replace(/\s+/g, '_')}_${stage.suffix}_Ch${serial}.pdf`,
            sections: [
              {
                heading: '1. NCERT Core Concepts & Glossary',
                content: [
                  `Chapter ${serial} summary for ${subjectName} (${stage.stageLabel}). Covers every box item, diagram takeaway, and conceptual definition highlighted in the official NCERT textbook.`,
                ],
                keyTakeaway: 'NCERT terminology is frequently tested directly in UPSC Prelims statement-based questions.',
              },
            ],
          },
          revisionNotes: {
            title: `${subjectName} (${stage.stageLabel}) · Chapter ${serial} Quick Revision`,
            subtitle: `1-Page Rapid NCERT Flash Points`,
            readTime: '3 min read',
            lastUpdated: 'December 2026',
            pdfFileName: `${subjectName.replace(/\s+/g, '_')}_${stage.suffix}_Ch${serial}_Rev.pdf`,
            sections: [
              {
                heading: 'Quick NCERT Highlights',
                content: [
                  `• Key NCERT Facts & Glossary terms for ${subjectName} (${stage.stageLabel}) Chapter ${serial}.`,
                  '• Cross-reference with Standard GS Paper concepts for Mains enrichment.',
                ],
              },
            ],
          },
          hasPYQs: false,
          pyqs: { prelims: [], mains: [] },
          mcqs: {
            prelimsQuestions: baseTopic.mcqs.prelimsQuestions,
            mainsPractice: {
              id: `${subjectId}-${stage.suffix}-mains-${serial}`,
              question: `Explain the foundational significance of ${subjectName} (${stage.stageLabel} Chapter ${serial}) in understanding contemporary Indian developments. (150 Words, 10 Marks)`,
              marks: '10 Marks',
              wordLimit: '150 Words',
              evaluationCriteria: [
                'Clarity of basic NCERT definitions',
                'Relevant examples and diagrams',
                'Concise structured conclusion',
              ],
              modelFramework: baseTopic.mcqs.mainsPractice.modelFramework,
            },
          },
        };
      });

      return {
        id: `${subjectId}-${stage.suffix}`,
        moduleNumber: stage.moduleNumber,
        title: stage.title,
        description: stage.description,
        topicsCount: topics.length,
        estimatedHours: stage.hours,
        completedTopicsCount: 0,
        topics,
      };
    });

    return {
      subjectId,
      subjectName,
      paperCode,
      track: 'ncert',
      weightage,
      estimatedHours,
      userProgressPercent: 0,
      modules: ncertModules,
    };
  }

  // Create a customized 10-topic set for any other subject based on its name and paper code
  const customTopics: TopicItem[] = Array.from({ length: 10 }, (_, i) => {
    const topicNumber = i + 1;
    const serial = topicNumber < 10 ? `0${topicNumber}` : `${topicNumber}`;
    const baseTopic = ART_AND_CULTURE_TOPICS[i % ART_AND_CULTURE_TOPICS.length];

    return {
      id: `${subjectId}-top-${topicNumber}`,
      serialNumber: topicNumber,
      title: `${subjectName} · Core Topic ${serial}: Essential Concepts, Theoretical Framework & Contemporary Linkages`,
      subheading: `High-yield syllabus domain covering analytical principles, empirical data, and official committee recommendations.`,
      estimatedMinutes: 45,
      isCompleted: topicNumber <= 2,
      video: {
        title: `${subjectName} Topic ${serial} Masterclass · Faculty Deep-Dive`,
        faculty: 'Prof. Ananya Varma & Dr. Siddharth Rao',
        facultyDesignation: 'Senior Domain Faculty & Former Civil Servants',
        duration: '45:00 mins',
        hasAccess: topicNumber !== 3, // topic 3 demonstrates no access
        chapters: [
          { time: '00:00', title: 'Conceptual Genesis & Foundational Context' },
          { time: '12:30', title: 'Constitutional, Statutory & Institutional Framework' },
          { time: '26:00', title: 'Critical Evaluation, Global Comparisons & Case Studies' },
          { time: '38:00', title: 'Mains 2027 Value Addition & Model Answers' },
        ],
      },
      notes: {
        title: `${subjectName} Topic ${serial}: Comprehensive Syllabus Notes`,
        subtitle: `Complete Standard Study Document for UPSC CSE ${paperCode}`,
        readTime: '15 min read',
        lastUpdated: 'November 2025',
        pdfFileName: `${subjectName.replace(/\s+/g, '_')}_Topic_${serial}_Notes.pdf`,
        sections: [
          {
            heading: '1. Foundational Overview & Core Conceptual Framework',
            content: [
              `This comprehensive module provides exhaustive conceptual clarity on ${subjectName} Topic ${serial}. In recent UPSC CSE Prelims and Mains examinations, questions from this domain demand deep interlinkages between static constitutional/theoretical tenets and dynamic contemporary developments.`,
              `Aspirants are strongly advised to internalize standard definitions, statutory backing, landmark judicial precedents, and international best practice benchmarks outlined below.`,
            ],
            keyTakeaway: 'Mastering conceptual definitions and contemporary empirical data is decisive for scoring above 110+ marks in Mains.',
          },
          {
            heading: '2. Multi-Dimensional Structural Dimensions',
            content: [
              'Dimension A: Historical evolution, legislative genesis, and primary administrative bottlenecks.',
              'Dimension B: Socio-economic ramifications on marginalized groups, federal balance, and inclusive governance goals.',
              'Dimension C: Technological intervention, digital public infrastructure integration, and global multilateral treaty compliance.',
            ],
          },
        ],
      },
      revisionNotes: {
        title: `${subjectName} Topic ${serial}: High-Yield Revision Flash Sheet`,
        subtitle: `Quick Memory Synopsis for Last-Minute Revision`,
        readTime: '4 min quick glance',
        lastUpdated: 'November 2025',
        pdfFileName: `${subjectName.replace(/\s+/g, '_')}_Topic_${serial}_Revision.pdf`,
        sections: [
          {
            heading: '⚡ High-Yield Key Takeaways for Quick Memory',
            content: [
              `• Core Definition: Standard definition applicable in introductory paragraphs for ${subjectName}.`,
              '• Must-Cite Reports: 2nd Administrative Reforms Commission (ARC), NITI Aayog Strategy Reports, Law Commission recommendations.',
              '• Analytical Keywords: Institutional parity, democratic decentralization, strategic autonomy, evidence-based policy making.',
            ],
          },
        ],
      },
      hasPYQs: false, // topic 4 demonstrates empty PYQs
      pyqs: {
        prelims: [],
        mains: [],
      },
      mcqs: {
        prelimsQuestions: baseTopic.mcqs.prelimsQuestions,
        mainsPractice: {
          id: `${subjectId}-mains-${serial}`,
          question: `Analyze the contemporary relevance of ${subjectName} in strengthening institutional governance in India. Highlight major operational challenges and suggest actionable reforms. (250 Words, 15 Marks)`,
          marks: '15 Marks',
          wordLimit: '250 Words',
          evaluationCriteria: [
            'Clear introduction with contextual definitions',
            'Multi-dimensional body addressing legal, institutional, and socio-economic facets',
            'Substantiation with relevant committee reports and case studies',
            'Forward-looking, balanced conclusion with visionary roadmap',
          ],
          modelFramework: baseTopic.mcqs.mainsPractice.modelFramework,
        },
      },
    };
  });

  const modules: SubjectModule[] = [
    {
      id: `${subjectId}-mod-1`,
      moduleNumber: '01',
      title: `${subjectName} · Core Foundations & Basic Principles`,
      description: `Comprehensive foundational syllabus coverage, historical origins, and core conceptual theories.`,
      topicsCount: 10,
      estimatedHours: Math.round(estimatedHours * 0.4),
      completedTopicsCount: 2,
      topics: customTopics,
    },
    {
      id: `${subjectId}-mod-2`,
      moduleNumber: '02',
      title: `${subjectName} · Advanced Thematic Deep Dive & Interlinkages`,
      description: `Contemporary policy frameworks, empirical research, landmark judicial pronouncements, and case studies.`,
      topicsCount: 8,
      estimatedHours: Math.round(estimatedHours * 0.35),
      completedTopicsCount: 0,
      topics: customTopics.slice(2, 10),
    },
    {
      id: `${subjectId}-mod-3`,
      moduleNumber: '03',
      title: `${subjectName} · Mains Answer-Writing & PYQ Masterclass`,
      description: `Analytical question decoding, value-addition diagrams, and 10-year trend analyses.`,
      topicsCount: 6,
      estimatedHours: Math.round(estimatedHours * 0.25),
      completedTopicsCount: 0,
      topics: customTopics.slice(4, 10),
    },
  ];

  return {
    subjectId,
    subjectName,
    paperCode,
    weightage,
    estimatedHours,
    userProgressPercent: 20,
    modules,
  };
}

// Helper to create 10 syllabus topics for any optional or language
function createSubSubjectTopics(
  subId: string,
  subName: string,
  paperCode: string,
  topicTitles: string[]
): TopicItem[] {
  return topicTitles.map((title, idx) => {
    const topicNum = idx + 1;
    const serial = topicNum < 10 ? `0${topicNum}` : `${topicNum}`;
    const baseTopic = ART_AND_CULTURE_TOPICS[idx % ART_AND_CULTURE_TOPICS.length];

    return {
      id: `${subId}-topic-${topicNum}`,
      serialNumber: topicNum,
      title: `${subName} · Topic ${serial}: ${title}`,
      subheading: `Detailed curriculum syllabus coverage for ${paperCode}. Essential analytical concepts, standard definitions & exam frameworks.`,
      estimatedMinutes: 45,
      isCompleted: topicNum <= 2,
      video: {
        title: `${subName} Masterclass · Topic ${serial}: ${title}`,
        faculty: 'Prof. S. R. Varma & Senior Subject Board',
        facultyDesignation: 'Ex-Civil Servants & Senior Optional Faculty',
        duration: '45:00 mins',
        hasAccess: topicNum !== 3,
        chapters: [
          { time: '00:00', title: 'Conceptual Foundations & Key Thinkers' },
          { time: '14:00', title: 'Theoretical Frameworks & Textual Citations' },
          { time: '28:00', title: 'Comparative Analysis & Contemporary Relevance' },
          { time: '38:00', title: 'Mains 2027 Value Addition & Answer Writing' },
        ],
      },
      notes: {
        title: `${subName}: Topic ${serial} Comprehensive Study Dossier`,
        subtitle: `Complete Standard Study Document for UPSC CSE ${paperCode}`,
        readTime: '15 min read',
        lastUpdated: 'November 2025',
        pdfFileName: `${subName.replace(/\s+/g, '_')}_Topic_${serial}_Notes.pdf`,
        sections: [
          {
            heading: `1. Foundational Doctrine & Historical Genesis of ${title}`,
            content: [
              `This comprehensive academic dossier examines the core intellectual, theoretical, and empirical foundations of ${title} in the context of UPSC CSE ${paperCode}.`,
              `Candidates must develop an authoritative command over foundational concepts, primary literature, seminal scholarly debates, and contemporary applications.`,
            ],
            keyTakeaway: 'Integrating scholarly citations with contemporary empirical case studies is the key to 300+ marks.',
          },
          {
            heading: '2. Multi-Dimensional Analytical Dimensions',
            content: [
              'Dimension 1: Classical paradigms, foundational axioms, and primary disciplinary frameworks.',
              'Dimension 2: Critical commentaries, alternative scholarly perspectives, and contemporary empirical research.',
              'Dimension 3: Strategic integration into UPSC Mains Paper 1 and Paper 2 answers.',
            ],
          },
        ],
      },
      revisionNotes: {
        title: `${subName} · Topic ${serial} Quick Revision Flash Sheet`,
        subtitle: 'Last-Mile Revision Sheet for UPSC Examination',
        readTime: '3 min quick glance',
        lastUpdated: 'November 2025',
        pdfFileName: `${subName.replace(/\s+/g, '_')}_Topic_${serial}_Revision.pdf`,
        sections: [
          {
            heading: '⚡ Core Concepts & Must-Remember Keywords',
            content: [
              `• Core Paradigm: Foundational concept of ${title} for rapid introductory paragraphs.`,
              '• Must-Cite Thinkers & Scholars: Canonical theorists, seminal publications, and landmark models.',
              '• Value Addition Diagram: Multi-dimensional conceptual matrix to include in Mains answer scripts.',
            ],
          },
        ],
      },
      hasPYQs: false,
      pyqs: {
        prelims: [],
        mains: [],
      },
      mcqs: {
        prelimsQuestions: baseTopic.mcqs.prelimsQuestions,
        mainsPractice: {
          id: `${subId}-mains-${serial}`,
          question: `Critically examine the theoretical and practical dimensions of ${title} in the context of contemporary developments. Substantiate with appropriate scholarly arguments and empirical examples. (250 Words, 20 Marks)`,
          marks: '20 Marks',
          wordLimit: '250 Words',
          evaluationCriteria: [
            'Precise introduction defining core terms and scholarly lineage',
            'Rigorous conceptual argumentation with multiple perspectives',
            'Substantiation with relevant case studies and empirical data',
            'Balanced and insightful concluding synthesis',
          ],
          modelFramework: baseTopic.mcqs.mainsPractice.modelFramework,
        },
      },
    };
  });
}

// 1. OPTIONAL SUBJECTS CATALOG
export const OPTIONAL_SUBJECTS_LIST: SubSubjectOption[] = [
  {
    id: 'psir',
    name: 'Political Science & International Relations (PSIR)',
    shortName: 'PSIR',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 90,
    description: 'Western and Indian political thought, political theory, Indian government, global order, and foreign policy.',
    modules: [
      {
        id: 'psir-mod-1',
        moduleNumber: '01',
        title: 'Western & Indian Political Thought (Plato to Gandhi)',
        description: 'Comprehensive study of classical political thinkers, ideologies, justice, rights, and sovereignty.',
        topicsCount: 10,
        estimatedHours: 28,
        completedTopicsCount: 2,
        topics: createSubSubjectTopics('psir', 'PSIR', 'Optional Paper 1', [
          'Plato: Theory of Justice, Ideal State & Philosopher King',
          'Aristotle: Theory of State, Citizenship, Justice & Revolution',
          'Machiavelli: Renaissance Realism, Secular Statecraft & Virtue',
          'Hobbes, Locke & Rousseau: Social Contract Theories & Sovereignty',
          'J.S. Mill & Karl Marx: Liberty, Equality & Historical Materialism',
          'Indian Political Thought: Kautilya’s Arthashastra & Mandala Theory',
          'B.R. Ambedkar & M.K. Gandhi: Social Democracy, Annihilation of Caste & Swaraj',
          'Theories of the State: Liberal, Neo-Liberal, Marxist & Pluralist',
          'Concepts of Justice: Rawlsian Distributive Justice & Amartya Sen Capability Approach',
          'Democracy & Power: Classical, Pluralist, Elitist & Deliberative Models',
        ]),
      },
      {
        id: 'psir-mod-2',
        moduleNumber: '02',
        title: 'Indian Government & Politics (IGP)',
        description: 'Constitutional framework, federalism, party systems, caste, religion, and social movements.',
        topicsCount: 10,
        estimatedHours: 24,
        completedTopicsCount: 0,
        topics: createSubSubjectTopics('psir-igp', 'PSIR', 'Optional Paper 1 Section B', [
          'Constituent Assembly Debates & Philosophical Foundation of the Constitution',
          'Fundamental Rights vs Directive Principles: The Judicial Balance',
          'Federal Dynamics: Asymmetric Federalism, Finance Commission & Inter-State Council',
          'Union Executive: Parliamentary Hegemony vs Presidential Prerogatives',
          'Judicial Review, PIL & Judicial Activism vs Overreach',
          'Electoral Behaviour & Party System Evolution (One-Party Hegemony to Coalition)',
          'Caste & Communal Identity Politics in Contemporary India',
          'Social Movements: Environmental, Women’s & Farmers’ Mobilizations',
          'Planning Commission to NITI Aayog: Cooperative & Competitive Federalism',
          'Grassroots Democracy: 73rd and 74th Amendments & Decentralization Pitfalls',
        ]),
      },
      {
        id: 'psir-mod-3',
        moduleNumber: '03',
        title: 'Comparative Politics & International Relations Theory',
        description: 'Realism, liberalism, constructivism, global power shifts, nuclear order, and multilateralism.',
        topicsCount: 10,
        estimatedHours: 22,
        completedTopicsCount: 0,
        topics: createSubSubjectTopics('psir-ir', 'PSIR', 'Optional Paper 2 Section A', [
          'Theories of IR: Classical Realism, Structural Realism & Liberal Institutionalism',
          'Marxist & Dependency Perspectives: Immanuel Wallerstein World Systems Theory',
          'Constructivism, Post-Modernism & Feminist Approaches to Security',
          'Cold War to Multipolarity: Hegemonic Stability Theory & Global South Agency',
          'Nuclear Non-Proliferation: NPT, CTBT, Deterrence & Strategic Stability',
          'United Nations Reforms: Security Council Veto & Global Governance Deficits',
          'Bretton Woods System, WTO, De-Dollarization & New Development Bank',
          'Transnational Challenges: Climate Diplomacy, Cybersecurity & Global Pandemics',
          'Regionalism: European Union Crises, ASEAN Centrality, SCO & BRICS Expansion',
          'Changing Character of Warfare: Hybrid Wars, Autonomous Weapons & Gray Zone Tactics',
        ]),
      },
      {
        id: 'psir-mod-4',
        moduleNumber: '04',
        title: 'India and the World: Foreign Policy & Bilateral Ties',
        description: 'Strategic autonomy, Neighborhood First, Indo-Pacific quad, and major power relations.',
        topicsCount: 10,
        estimatedHours: 16,
        completedTopicsCount: 0,
        topics: createSubSubjectTopics('psir-ifp', 'PSIR', 'Optional Paper 2 Section B', [
          'Determinants & Evolution of Indian Foreign Policy: Non-Alignment to Strategic Autonomy',
          'India-US Strategic Partnership: iCET, Defense Tech & Indo-Pacific Convergence',
          'India-China Relations: Border Friction, Economic Asymmetry & Geopolitical Competition',
          'India-Russia Special Relationship: Defense Lineage, Energy Ties & Eurasian Balance',
          'Neighborhood First Policy: Managing Ties with Bangladesh, Sri Lanka, Nepal & Bhutan',
          'West Asia Outreach: I2U2, Abraham Accords & Balancing Iran, Saudi Arabia and Israel',
          'Indo-Pacific Strategic Architecture: Quad, AUKUS & Malacca Straits Security',
          'Act East Policy: Comprehensive Strategic Partnership with ASEAN & South Korea',
          'India in Multilateral Fora: G20 Presidency Legacy, Voice of Global South & UNSC Bid',
          'Diaspora Diplomacy, Soft Power, Cultural Heritage & International Solar Alliance',
        ]),
      },
    ],
  },
  {
    id: 'sociology',
    name: 'Sociology',
    shortName: 'Sociology',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 85,
    description: 'Sociological thinkers, stratification, family, religion, caste in India, and modern transformations.',
    modules: [
      {
        id: 'soc-mod-1',
        moduleNumber: '01',
        title: 'Sociological Thinkers (Foundations of Discipline)',
        description: 'Detailed analysis of Karl Marx, Emile Durkheim, Max Weber, Talcott Parsons, Merton, and Mead.',
        topicsCount: 10,
        estimatedHours: 25,
        completedTopicsCount: 2,
        topics: createSubSubjectTopics('soc', 'Sociology', 'Optional Paper 1', [
          'Karl Marx: Historical Materialism, Alienation & Mode of Production',
          'Emile Durkheim: Division of Labour, Social Fact, Anomie & Suicide',
          'Max Weber: Social Action, Ideal Types, Protestant Ethic & Rationality',
          'Talcott Parsons: Social System, AGIL Framework & Pattern Variables',
          'Robert K. Merton: Latent and Manifest Functions, Reference Groups & Anomie',
          'George Herbert Mead: Self and Identity, Mind, and Symbolic Interactionism',
          'Stratification & Mobility: Davis-Moore Functionalist Theory vs Conflict Perspectives',
          'Work and Economic Life: Fordism, Post-Fordism & Precarious Gig Labour',
          'Politics and Society: Power Elite, Citizenship Rights & Civil Society Mobilization',
          'Religion and Society: Secularization Thesis, Religious Revivalism & Fundamentalism',
        ]),
      },
      {
        id: 'soc-mod-2',
        moduleNumber: '02',
        title: 'Indian Society: Structure and Change',
        description: 'Perspectives of Ghurye, Srinivas, Dumont, caste system, agrarian social classes, and tribal dynamics.',
        topicsCount: 10,
        estimatedHours: 25,
        completedTopicsCount: 0,
        topics: createSubSubjectTopics('soc-ind', 'Sociology', 'Optional Paper 2', [
          'Perspectives on Indian Society: Indology (Ghurye), Structural-Functional (Srinivas) & Marxist (A.R. Desai)',
          'Caste System in India: Varna vs Jati, Sanskritization & Dominant Caste Dynamics',
          'Agrarian Social Structure: Evolution of Land Tenures, Green Revolution Class Polarization',
          'Tribal Communities: Colonial Encroachment, Assimilation vs Integration Debate & PESA',
          'Social Classes in India: Agrarian, Industrial Working Class & Expanding Middle Class',
          'Kinship Systems, Joint Family Disintegration & Emerging Alternative Family Forms',
          'Religion in India: Pluralism, Communal Politics & Secularism in Practice',
          'Social Movements: Dalit Mobilization, Peasant Unrest & Environmental Protection Movements',
          'Population Dynamics: Demographic Dividend, Urban Slums & Internal Distress Migration',
          'Challenges of Social Transformation: Violence Against Women, Regionalism & Sub-Nationalism',
        ]),
      },
    ],
  },
  {
    id: 'geography',
    name: 'Geography',
    shortName: 'Geography',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 95,
    description: 'Geomorphology, climatology, oceanography, human geography, economic resources, and contemporary India.',
    modules: [
      {
        id: 'geo-mod-1',
        moduleNumber: '01',
        title: 'Physical Geography & Earth Systems',
        description: 'Plate tectonics, volcanism, atmospheric circulation, ocean dynamics, and biogeography.',
        topicsCount: 10,
        estimatedHours: 30,
        completedTopicsCount: 2,
        topics: createSubSubjectTopics('geo', 'Geography', 'Optional Paper 1', [
          'Geomorphology: Plate Tectonics, Sea Floor Spreading & Mountain Building Models',
          'Fluvial, Aeolian, Karst & Glacial Geomorphic Cycles and Landform Evolution',
          'Climatology: Planetary Heat Budget, Jet Streams & Walker Circulation Dynamics',
          'Tropical & Temperate Cyclones: Air Masses, Fronts & Koppen-Thornthwaite Climates',
          'Oceanography: Ocean Bottom Topography, Salinity, Tides & Thermohaline Currents',
          'Coral Reef Formations: Darwin Subsidence Theory vs Daly Glacial Control Theory',
          'Biogeography & Global Soil Profiles: Pedogenesis, Zonal Soils & Land Degradation',
          'Ecosystems & Biodiversity Conservation: Global Biomes, Threats & Rewilding Strategies',
          'Environmental Hazards: Cloudbursts, Earthquakes, Tsunamis & Climate Adaptation',
          'Contemporary Planetary Crises: Anthropocene Epoch, Desertification & Carbon Sinks',
        ]),
      },
      {
        id: 'geo-mod-2',
        moduleNumber: '02',
        title: 'Geography of India: Physical & Economic Fabric',
        description: 'Physiography, monsoons, agricultural resources, industrial corridors, and urbanization.',
        topicsCount: 10,
        estimatedHours: 30,
        completedTopicsCount: 0,
        topics: createSubSubjectTopics('geo-ind', 'Geography', 'Optional Paper 2', [
          'Physiographic Framework: Himalayan Orogeny, Indo-Gangetic Alluvium & Peninsular Shield',
          'Indian Monsoon Mechanisms: Tropical Easterly Jet, Tibetan Plateau Heating & IOD',
          'River Systems: Himalayan vs Peninsular Drainage, Inter-Linking of Rivers (NRLP)',
          'Mineral & Energy Resources: Chota Nagpur Mining Belt & Green Hydrogen Transitions',
          'Agriculture: Cropping Intensity, Green Revolution Second Phase & Millets Mission',
          'Industrial Geography: New Industrial Policies, Special Economic Zones & Logistics Parks',
          'Transport Corridors: Dedicated Freight Corridors (DFC), Bharatmala & Sagarmala Port Grid',
          'Demographic Attributes: Census 2011 Patterns, Age-Sex Pyramids & Distress Migration',
          'Urbanization in India: Smart Cities Mission, Slum Redevelopment & Peri-Urban Sprawl',
          'Regional Disparities: Special Category States, Aspirational Districts & Hill Area Planning',
        ]),
      },
    ],
  },
  {
    id: 'history',
    name: 'History',
    shortName: 'History',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 95,
    description: 'Archaeology, ancient polities, medieval agrarian systems, modern freedom struggle, and world revolutions.',
    modules: [
      {
        id: 'hist-mod-1',
        moduleNumber: '01',
        title: 'Ancient & Early Medieval India',
        description: 'Archaeological sources, Indus civilization, Vedic era, Mauryas, Guptas, and temple polities.',
        topicsCount: 10,
        estimatedHours: 30,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('hist', 'History', 'Optional Paper 1', [
          'Archaeological Sources: Paleolithic to Chalcolithic Cultures, Carbon Dating & Inscriptions',
          'Indus Valley Civilisation: Urban Morphology, Agrarian Base & Debates on Decline',
          'Vedic Society & Economy: Pastoralism, Iron Age Urbanization & Janapadas Evolution',
          'Mahajanapadas & Heterodox Movements: Rise of Magadha, Buddhism & Jainism Social Base',
          'Mauryan Imperial Polity: Ashoka’s Dhamma, Administrative Centralization & Arthashastra',
          'Post-Mauryan Synthesis: Indo-Greeks, Kushanas, Satavahanas & Maritime Trade with Rome',
          'Gupta Classical Era: Land Grants, Agrarian Expansion, Art, Literature & Feudalism Debate',
          'Harshavardhana, Chalukyas of Badami & Pallavas of Kanchipuram',
          'Chola Imperial Maritime Dominion, Village Autonomy & Brihadeshwara Architecture',
          'Early Medieval Transitions: Tripartite Struggle, Rajput States & Temple Agrarian Economy',
        ]),
      },
    ],
  },
  {
    id: 'public-administration',
    name: 'Public Administration',
    shortName: 'Public Ad',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 80,
    description: 'Administrative theory, organizational behavior, public policy, civil services, and district administration.',
    modules: [
      {
        id: 'pub-mod-1',
        moduleNumber: '01',
        title: 'Administrative Theory & Institutional Behavior',
        description: 'Taylor, Fayol, Weber, Simon, New Public Administration, Good Governance, and E-Governance.',
        topicsCount: 10,
        estimatedHours: 25,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('pub', 'Public Administration', 'Optional Paper 1', [
          'Evolution of Public Administration: Wilsonian Dichotomy to New Public Governance',
          'Scientific Management: F.W. Taylor Principles, Time-Motion Studies & Critiques',
          'Classical Organization Theory: Henri Fayol, Luther Gulick & POSDCORB Principles',
          'Bureaucratic Model: Max Weber Rational-Legal Authority, Hierarchy & Dysfunctions',
          'Human Relations Movement: Elton Mayo Hawthorne Experiments & Informal Groups',
          'Behavioral Science: Chester Barnard Acceptance Theory & Herbert Simon Decision Making',
          'Participative Management: Douglas McGregor Theory X/Y & Chris Argyris Immaturity Continuum',
          'New Public Administration (NPA): Minnowbrook Conferences (I, II, III) & Public Value',
          'Public Choice Theory & New Public Management (NPM): 3Es (Economy, Efficiency, Effectiveness)',
          'Good Governance & Citizen Charters: Right to Public Services, Sevottam Model & Social Audit',
        ]),
      },
    ],
  },
  {
    id: 'anthropology',
    name: 'Anthropology',
    shortName: 'Anthropology',
    paperCode: 'Optional Papers 1 & 2',
    weightage: '500 Marks (250 + 250)',
    estimatedHours: 75,
    description: 'Physical & biological evolution, socio-cultural institutions, tribal cultures of India, and development.',
    modules: [
      {
        id: 'anth-mod-1',
        moduleNumber: '01',
        title: 'Physical & Socio-Cultural Anthropology',
        description: 'Primate evolution, human genetics, kinship theories, religion, and economic anthropology.',
        topicsCount: 10,
        estimatedHours: 25,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('anth', 'Anthropology', 'Optional Paper 1', [
          'Human Evolution: Australopithecus, Homo erectus, Neanderthal & Homo sapiens Fossils',
          'Primate Taxonomy: Morphological & Behavioral Adaptations, Bipedalism Evolution',
          'Human Genetics: Mendelian Inheritance, DNA Polymorphism & Population Genetics',
          'Concept of Culture & Society: Cultural Relativism, Ethnocentrism & Universals',
          'Marriage, Family & Kinship Systems: Lineage, Descent Groups & Structural-Functional Rules',
          'Economic Anthropology: Formalist vs Substantivist Debate, Kula Ring & Potlatch',
          'Political Systems & Social Control: Band, Tribe, Chiefdom & Early State Formations',
          'Religion & Magic: Animism, Animatism, Totemism, Shamanism & Ritual Rites of Passage',
          'Anthropological Theories: Classical Evolutionism, Historical Particularism & Functionalism',
          'Research Methods: Fieldwork Tradition, Participant Observation, Genealogies & Ethics',
        ]),
      },
    ],
  },
];

// 2. COMPULSORY & REGIONAL LANGUAGES CATALOG
export const LANGUAGES_LIST: SubSubjectOption[] = [
  {
    id: 'english',
    name: 'Compulsory English (Paper B)',
    shortName: 'English (Compulsory)',
    paperCode: 'Qualifying Paper B',
    weightage: '300 Marks (25% Qualifying = 75 Marks)',
    estimatedHours: 18,
    description: 'Reading comprehension, high-scoring precis writing, short essay writing, and functional grammar.',
    modules: [
      {
        id: 'eng-mod-1',
        moduleNumber: '01',
        title: 'Comprehension & Precis Writing Mastery',
        description: 'Detailed techniques for eliminating traps in comprehension and mastering the one-third precis rule.',
        topicsCount: 10,
        estimatedHours: 10,
        completedTopicsCount: 2,
        topics: createSubSubjectTopics('eng', 'Compulsory English', 'Qualifying Paper B', [
          'Reading Comprehension: Structural Reading & Identifying Main Assertions',
          'Comprehension Traps: Elimination Strategies for Inferred vs Explicit Statements',
          'Precis Writing Core Rules: Strict One-Third Reduction & Avoiding Personal Commentary',
          'Precis Drafting Workshop: Title Selection, Rough Drafts & Coherence Checks',
          'Short Essay Composition: Crafting High-Scoring Structured Essays (600 Words)',
          'Essay Themes: Socio-Economic, Environmental & Philosophical Prompt Frameworks',
          'Applied Functional Grammar: Subject-Verb Concord, Tenses & Active-Passive Voice',
          'Direct and Indirect Speech: Sentence Transformation & Reported Speech Precision',
          'High-Yield Vocabulary: Prepositions, Phrasal Verbs, Collocations & Idiomatic Usage',
          'Antonyms, Synonyms, One-Word Substitutions & Sentence Error Correction',
        ]),
      },
    ],
  },
  {
    id: 'hindi',
    name: 'Hindi (हिंदी - Paper A)',
    shortName: 'Hindi (हिंदी)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks (25% Qualifying = 75 Marks)',
    estimatedHours: 20,
    description: 'गद्यांश बोधगम्यता, संक्षेपण, हिंदी-अंग्रेजी अनुवाद, एवं व्यावहारिक व्याकरण।',
    modules: [
      {
        id: 'hin-mod-1',
        moduleNumber: '01',
        title: 'गद्यांश, संक्षेपण एवं अनुवाद कौशल',
        description: 'बोधगम्यता गद्यांश, संक्षेपण कला, द्विभाषी अनुवाद तकनीक एवं व्याकरणिक शुद्धि।',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 2,
        topics: createSubSubjectTopics('hin', 'Hindi (हिंदी)', 'Qualifying Paper A', [
          'अपठित गद्यांश बोधगम्यता: मुख्य विचार की पहचान एवं सटीक प्रश्नोत्तर शैली',
          'गद्यांश विश्लेषण: कठिन शब्दावली का संदर्भगत अर्थ एवं त्वरित निष्कर्ष',
          'संक्षेपण के मूलभूत नियम: एक-तिहाई शब्द सीमा, मूल भाव की रक्षा एवं उपयुक्त शीर्षक',
          'संक्षेपण अभ्यास: अनावश्यक विवरणों का निष्कासन एवं प्रवाहपूर्ण वाक्य रचना',
          'अंग्रेजी से हिंदी अनुवाद: प्रशासनिक एवं वैधानिक शब्दावली का सटीक रूपांतरण',
          'हिंदी से अंग्रेजी अनुवाद: काल, कारक एवं मुहावरेदार भाषा का उचित प्रयोग',
          'निबंध लेखन कला: सामाजिक, आर्थिक एवं समसामयिक विषयों पर संतुलित प्रस्तुति (600 शब्द)',
          'व्यावहारिक व्याकरण: सन्धि, समास, उपसर्ग-प्रत्यय एवं वर्तनी शुद्धि',
          'मुहावरे एवं लोकोक्तियाँ: वाक्य प्रयोग एवं लाक्षणिक अर्थ बोध',
          'पर्यायवाची, विलोम, युग्म शब्द एवं अनेक शब्दों के लिए एक शब्द',
        ]),
      },
    ],
  },
  {
    id: 'telugu',
    name: 'Telugu (తెలుగు - Paper A)',
    shortName: 'Telugu (తెలుగు)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks (25% Qualifying = 75 Marks)',
    estimatedHours: 20,
    description: 'పఠన గ్రహణ శక్తీ, సంక్షిప్తీకరణ, అనువాదం, మరియు ప్రామాణిక వ్యాకరణం.',
    modules: [
      {
        id: 'tel-mod-1',
        moduleNumber: '01',
        title: 'గ్రహణ శక్తీ, సంక్షిప్తీకరణ & అనువాద నైపుణ్యాలు',
        description: 'తెలుగు గద్య భావగ్రహణ, సంక్షిప్త రచన, ఆంగ్ల-తెలుగు అనువాదం మరియు వ్యాకరణం.',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('tel', 'Telugu (తెలుగు)', 'Qualifying Paper A', [
          'పఠన గ్రహణ శక్తీ (Comprehension Passages & Analytical Answering)',
          'సంక్షిప్తీకరణ కళ (Precis Writing: One-Third Rule & Coherent Titles)',
          'ఆంగ్లం నుండి తెలుగు అనువాదం (English to Telugu Official Translation)',
          'తెలుగు నుండి ఆంగ్లం అనువాదం (Telugu to English Idiomatic Translation)',
          'వ్యాసరచన శైలి (Essay Composition on Social & Contemporary Themes)',
          'సంధులు & సమాసాలు (Standard Grammatical Sandhi & Samasa Rules)',
          'జాతీయాలు & సామెతలు (Traditional Telugu Idioms & Proverbs Usage)',
          'పర్యాయపదాలు & నానార్థాలు (Synonyms & Polysemic Words Mastery)',
          'వాక్య దోష నిర్మూలన (Sentence Correction & Standard Spelling Rules)',
          'గత 10 సంవత్సరాల ప్రశ్నపత్ర విశ్లేషణ (Previous 10 Years Papers Review)',
        ]),
      },
    ],
  },
  {
    id: 'tamil',
    name: 'Tamil (தமிழ் - Paper A)',
    shortName: 'Tamil (தமிழ்)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks (25% Qualifying = 75 Marks)',
    estimatedHours: 20,
    description: 'வாசித்துப் புரிந்து கொள்ளுதல், சுருக்கி வரைதல், மொழிபெயர்ப்பு, மற்றும் இலக்கணம்.',
    modules: [
      {
        id: 'tam-mod-1',
        moduleNumber: '01',
        title: 'பத்தி வாசிப்பு, சுருக்கி வரைதல் & மொழிபெயர்ப்பு',
        description: 'தமிழ் பத்தி புரிதல், சுருக்கம், மொழிபெயர்ப்பு மற்றும் நடைமுறை இலக்கணம்.',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('tam', 'Tamil (தமிழ்)', 'Qualifying Paper A', [
          'வாசித்துப் புரிந்து கொள்ளுதல் (Reading Comprehension & Question Decoding)',
          'சுருக்கி வரைதல் விதிகள் (Precis Writing: One-Third Reduction & Headings)',
          'ஆங்கிலத்திலிருந்து தமிழ் மொழிபெயர்ப்பு (English to Tamil Translation)',
          'தமிழிலிருந்து ஆங்கில மொழிபெயர்ப்பு (Tamil to English Translation)',
          'கட்டுரை எழுதும் முறை (Essay Writing on Contemporary Themes)',
          'இலக்கண அடிப்படைகள்: வல்லினம் மிகும் இடங்கள் & மிகா இடங்கள்',
          'மரபுத்தொடர்கள் & பழமொழிகள் (Idiomatic Phrases & Usage in Sentences)',
          'சொல்வளம்: ஒருபொருட் பன்மொழி & எதிர்ப் பதங்கள்',
          'எழுத்துப் பிழை திருத்தம் (Sentence Error Correction & Orthography)',
          'முந்தைய ஆண்டு வினாத்தாள் தீர்வுகள் (10 Years PYQs Comprehensive Review)',
        ]),
      },
    ],
  },
  {
    id: 'kannada',
    name: 'Kannada (ಕನ್ನಡ - Paper A)',
    shortName: 'Kannada (ಕನ್ನಡ)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks',
    estimatedHours: 20,
    description: 'ಗದ್ಯ ಗ್ರಹಿಕೆ, ಸಂಕ್ಷಿಪ್ತ ಲೇಖನ, ಭಾಷಾಂತರ, ಮತ್ತು ವ್ಯಾಕರಣ ನಿಯಮಗಳು.',
    modules: [
      {
        id: 'kan-mod-1',
        moduleNumber: '01',
        title: 'ಗದ್ಯ ಗ್ರಹಿಕೆ, ಸಂಕ್ಷೇಪಣ ಮತ್ತು ಭಾಷಾಂತರ',
        description: 'ಕನ್ನಡ ಪಠಣ ಗ್ರಹಿಕೆ, ಸಂಕ್ಷಿಪ್ತ ಲೇಖನ, ಭಾಷಾಂತರ ಮತ್ತು ವ್ಯಾಕರಣ ಕಲೆ.',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('kan', 'Kannada (ಕನ್ನಡ)', 'Qualifying Paper A', [
          'ಗದ್ಯ ಗ್ರಹಿಕೆ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ (Reading Comprehension & Analysis)',
          'ಸಂಕ್ಷಿಪ್ತ ಲೇಖನ ಕಲೆ (Precis Writing: Strict Reduction Rules & Title)',
          'ಇಂಗ್ಲಿಷ್‌ನಿಂದ ಕನ್ನಡಕ್ಕೆ ಭಾಷಾಂತರ (English to Kannada Translation)',
          'ಕನ್ನಡದಿಂದ ಇಂಗ್ಲಿಷ್‌ಗೆ ಭಾಷಾಂತರ (Kannada to English Translation)',
          'ಪ್ರಬಂಧ ರಚನೆ (Essay Writing on Contemporary Socio-Economic Issues)',
          'ಸಂಧಿ ಮತ್ತು ಸಮಾಸ ನಿಯಮಗಳು (Grammatical Sandhi & Compound Words)',
          'ಗಾದೆ ಮಾತುಗಳು ಮತ್ತು ನಾಣ್ನುಡಿಗಳು (Proverbs & Idiomatic Usage)',
          'ಸಮಾನಾರ್ಥಕ ಮತ್ತು ವಿರುದ್ಧಾರ್ಥಕ ಪದಗಳು (Synonyms & Antonyms)',
          'ವಾಕ್ಯ ದೋಷ ಪರಿಹಾರ (Sentence Correction & Grammatical Accuracy)',
          'ಹಿಂದಿನ ವರ್ಷಗಳ ಪ್ರಶ್ನೆ ಪತ್ರಿಕೆಗಳ ಸಮಗ್ರ ಅಧ್ಯಯನ (10 Years Question Bank)',
        ]),
      },
    ],
  },
  {
    id: 'marathi',
    name: 'Marathi (मराठी - Paper A)',
    shortName: 'Marathi (मराठी)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks',
    estimatedHours: 20,
    description: 'आकलन व उतारे, सारांश लेखन, भाषांतर, आणि व्याकरण नियम.',
    modules: [
      {
        id: 'mar-mod-1',
        moduleNumber: '01',
        title: 'उतारा आकलन, सारांश व भाषांतर तंत्र',
        description: 'मराठी उतारा आकलन, सारांश लेखन, भाषांतर व व्यावहारिक व्याकरण.',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('mar', 'Marathi (मराठी)', 'Qualifying Paper A', [
          'उतारा आकलन व अचूक उत्तरे (Reading Comprehension Techniques)',
          'सारांश लेखन कला (Precis Writing: One-Third Rule & Key Assertions)',
          'इंग्रजीतून मराठी भाषांतर (English to Marathi Official Translation)',
          'मराठीतून इंग्रजी भाषांतर (Marathi to English Translation)',
          'निबंध लेखन कौशल्य (Socio-Economic Essay Composition in Marathi)',
          'संधी व समास विचार (Grammatical Sandhi & Samas Rules)',
          'म्हणी व वाक्प्रचार (Marathi Idioms, Proverbs & Sentence Usage)',
          'समानार्थी व विरुद्धार्थी शब्द (Synonyms & Antonyms Collection)',
          'शुद्धलेखन व वाक्य शुद्धीकरण (Sentence Correction & Orthography)',
          'मागील १० वर्षांच्या प्रश्नपत्रिकांचे विश्लेषण (PYQ Analysis)',
        ]),
      },
    ],
  },
  {
    id: 'bengali',
    name: 'Bengali (বাংলা - Paper A)',
    shortName: 'Bengali (বাংলা)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks',
    estimatedHours: 20,
    description: 'বোধপরীক্ষণ, সারসংক্ষেপ রচনা, ইংরেজি থেকে বাংলা অনুবাদ, ও ব্যাকরণ।',
    modules: [
      {
        id: 'ben-mod-1',
        moduleNumber: '01',
        title: 'বোধপরীক্ষণ, সারসংক্ষেপ ও অনুবাদ শৈলী',
        description: 'বাংলা গদ্যাংশ বোধ, সারসংক্ষেপ রচনা, অনুবাদ এবং প্রয়োগমূলক ব্যাকরণ।',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('ben', 'Bengali (বাংলা)', 'Qualifying Paper A', [
          'বোধপরীক্ষণ কৌশল ও উত্তর লিখন (Reading Comprehension & Analysis)',
          'সারসংক্ষেপ রচনার নিয়মাবলী (Precis Writing: One-Third Reduction & Title)',
          'ইংরেজি থেকে বাংলা অনুবাদ (English to Bengali Official Translation)',
          'বাংলা থেকে ইংরেজি অনুবাদ (Bengali to English Idiomatic Translation)',
          'প্রবন্ধ রচনা শৈলী (Essay Composition on Contemporary & Cultural Themes)',
          'সন্ধি ও সমাস বিধি (Grammatical Rules of Sandhi & Compound Formations)',
          'বাগধারা ও প্রবাদ-প্রবচন (Bengali Idioms & Phrase Application)',
          'সমার্থক ও বিপরীতার্থক শব্দ (Synonyms, Antonyms & Rich Vocabulary)',
          'বাক্য সংশোধন ও বানান বিধি (Sentence Correction & Standard Spelling Rules)',
          'পূর্ববর্তী ১০ বছরের প্রশ্নপত্র অনুশীলন (Previous 10 Years Question Bank)',
        ]),
      },
    ],
  },
  {
    id: 'urdu',
    name: 'Urdu (اردو - Paper A)',
    shortName: 'Urdu (اردو)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks',
    estimatedHours: 20,
    description: 'فہم و ادراک، تلخیص نگاری، انگریزی سے اردو ترجمہ، اور قواعد و محاورات۔',
    modules: [
      {
        id: 'urd-mod-1',
        moduleNumber: '01',
        title: 'تفہیم عبارات، تلخیص نگاری اور ترجمہ',
        description: 'اردو نثری اقتباسات، تلخیص نگاری، ترجمہ نگاری اور عملی قواعد۔',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('urd', 'Urdu (اردو)', 'Qualifying Paper A', [
          'فہم و ادراک اقتباسات (Reading Comprehension Passages & Answers)',
          'تلخیص نگاری کے رہنما اصول (Precis Writing: Reduction to One-Third)',
          'انگریزی سے اردو ترجمہ (English to Urdu Official Translation)',
          'اردو سے انگریزی ترجمہ (Urdu to English Idiomatic Translation)',
          'مضمون نگاری کا فن (Essay Composition on Socio-Economic Themes)',
          'اردو قواعد: اسم، فعل، ضمیر اور حروف کے استعمال (Grammar Rules)',
          'محاورات اور ضرب الامثال کا جملوں میں استعمال (Idioms & Proverbs)',
          'مترادفات، متضادات اور واحد جمع (Synonyms, Antonyms & Plurals)',
          'املا اور جملوں کی تصحیح (Sentence Correction & Orthography)',
          'پچھلے 10 سال کے پرچوں کا تجزیہ (Previous 10 Years Question Bank)',
        ]),
      },
    ],
  },
  {
    id: 'sanskrit',
    name: 'Sanskrit (संस्कृतम् - Paper A)',
    shortName: 'Sanskrit (संस्कृतम्)',
    paperCode: 'Qualifying Paper A (Eighth Schedule)',
    weightage: '300 Marks',
    estimatedHours: 20,
    description: 'अपठित गद्यांश बोधः, संक्षेपणम्, अनुवादः, एवं सन्धि-समास व्याकरणम्।',
    modules: [
      {
        id: 'san-mod-1',
        moduleNumber: '01',
        title: 'अपठित गद्यांश, संक्षेपणम् एवं अनुवादः',
        description: 'संस्कृत गद्यांश बोध, संक्षेपण कला, आङ्ग्ल-संस्कृत अनुवाद एवं व्याकरणम्।',
        topicsCount: 10,
        estimatedHours: 12,
        completedTopicsCount: 1,
        topics: createSubSubjectTopics('san', 'Sanskrit (संस्कृतम्)', 'Qualifying Paper A', [
          'अपठित गद्यांश बोधः एवं प्रश्नानाम् उत्तराणि (Comprehension Passages)',
          'संक्षेपण कला (Precis Writing: One-Third Reduction & Title Selection)',
          'आङ्ग्लभाषायाः संस्कृते अनुवादः (English to Sanskrit Translation)',
          'संस्कृतस्य आङ्ग्लभाषायाम् अनुवादः (Sanskrit to English Translation)',
          'संस्कृत निबन्ध रचना (Essay Composition on Ethical & Cultural Themes)',
          'सन्धि प्रकरणम्: स्वर, व्यञ्जन एवं विसर्ग सन्धि (Grammatical Sandhi)',
          'समास प्रकरणम्: तत्पुरुष, कर्मधारय, बहुव्रीहि एवं द्वन्द्व (Compound Words)',
          'कारक एवं विभक्ति प्रयोगः (Cases & Grammatical Prepositions)',
          'प्रत्यय एवं शब्दरूप-धातुरूप अभ्यासः (Affixes, Nominal & Verbal Stems)',
          'विगत दशाब्दानां प्रश्नपत्र विमर्शः (Previous 10 Years Papers Review)',
        ]),
      },
    ],
  },
];

// Helper to get detailed data for a selected optional subject
export function getOptionalSubjectDetailedData(optionalId: string): SubjectDetailedData {
  const opt = OPTIONAL_SUBJECTS_LIST.find((o) => o.id === optionalId) || OPTIONAL_SUBJECTS_LIST[0];
  return {
    subjectId: opt.id,
    subjectName: opt.name,
    paperCode: opt.paperCode,
    weightage: opt.weightage,
    estimatedHours: opt.estimatedHours,
    userProgressPercent: 20,
    modules: opt.modules,
  };
}

// Helper to get detailed data for a selected language paper
export function getLanguageDetailedData(languageId: string): SubjectDetailedData {
  const lang = LANGUAGES_LIST.find((l) => l.id === languageId) || LANGUAGES_LIST[0];
  return {
    subjectId: lang.id,
    subjectName: lang.name,
    paperCode: lang.paperCode,
    weightage: lang.weightage,
    estimatedHours: lang.estimatedHours,
    userProgressPercent: 20,
    modules: lang.modules,
  };
}
