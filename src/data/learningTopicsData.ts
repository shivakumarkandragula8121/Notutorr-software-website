import { SubjectDetailedData, TopicItem, SubjectModule } from '../types/learningSpace';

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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-p-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2021',
          difficulty: 'High-Yield',
          question: 'Which one of the following ancient towns is well-known for its elaborate system of water harvesting and management by building a series of dams and channelizing water into connected reservoirs?',
          options: [
            '(a) Dholavira',
            '(b) Kalibangan',
            '(c) Rakhigarhi',
            '(d) Ropar',
          ],
          correctOption: 0,
          explanation: 'Dholavira in Kutch district, Gujarat is renowned for its sophisticated water harvesting system comprising 16 rock-cut reservoirs, check dams, and feeder channels connected to the Manhar and Mansar seasonal streams.',
        },
        {
          id: 'pyq-p-2',
          questionNumber: 2,
          year: 'UPSC CSE Prelims 2019',
          difficulty: 'Moderate',
          question: 'Which of the following is NOT a Harappan site?',
          options: [
            '(a) Chanhudaro',
            '(b) Kot Diji',
            '(c) Sohgaura',
            '(d) Desalpur',
          ],
          correctOption: 2,
          explanation: 'Sohgaura is a Mauryan era site in Gorakhpur district, Uttar Pradesh, famous for the earliest known Mauryan copper-plate inscription mentioning state drought relief granary policies.',
        },
      ],
      mains: [
        {
          id: 'pyq-m-1',
          year: 'UPSC CSE Mains 2020 · GS Paper 1',
          marks: '15 Marks',
          wordLimit: '250 Words',
          question: 'To what extent has the urban planning and culture of the Indus Valley Civilisation provided inputs to the present-day urbanisation in India? Discuss.',
          directive: 'Discuss & evaluate contemporary inputs',
          demandOfQuestion: 'Link ancient IVC spatial planning, drainage, and building standardization with modern Smart City missions and urban flood mitigation.',
          modelAnswerFramework: {
            introduction: 'Define IVC as South Asia’s first urban revolution (2600-1900 BCE) characterized by gridiron planning, standardized sanitation, and civic resilience.',
            dimensions: [
              {
                heading: '1. Spatial Layout & Zoning Inputs',
                points: [
                  'Segregation of commercial, civic, and residential spaces mirrored in modern city zoning masterplans.',
                  'Grid-iron orientation reducing traffic gridlock, adopted in planned cities like Chandigarh and Gandhinagar.',
                ],
              },
              {
                heading: '2. Sanitation & Solid Waste Management',
                points: [
                  'Covered subterranean drainage with inspection sumps directly inspires the Swachh Bharat Mission (Urban).',
                  'Individual household soak-pits preventing community groundwater contamination.',
                ],
              },
              {
                heading: '3. Climate Resilience & Water Stewardship',
                points: [
                  'Dholavira’s check dams and interconnected reservoirs offer vital lessons for combating modern urban heat islands and flash floods.',
                  'Use of locally available terracotta and kiln-fired bricks for sustainable thermal insulation.',
                ],
              },
            ],
            valueAddition: 'Draw a comparative flowchart comparing IVC drainage sumps with modern stormwater separation chambers under AMRUT 2.0.',
            conclusion: 'Concluding that reviving IVC’s core ethos of "utilitarian public welfare over vanity monuments" is imperative for realizing inclusive and disaster-resilient Smart Cities in Amrit Kaal.',
          },
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-p-m-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2020',
          difficulty: 'High-Yield',
          question: 'With reference to the history of Indian rock-cut architecture, consider the following statements:\n1. The caves at Badami are the oldest surviving rock-cut caves in India.\n2. The Barabar rock-cut caves were originally made for Ajivikas by Emperor Chandragupta Maurya.\n3. At Ellora, caves were made for different faiths.\nWhich of the statements given above is/are correct?',
          options: [
            '(a) 1 only',
            '(b) 2 and 3 only',
            '(c) 3 only',
            '(d) 1, 2 and 3',
          ],
          correctOption: 2,
          explanation: 'Only statement 3 is correct. The Barabar caves are the oldest surviving rock-cut caves (dating back to Mauryan era, 3rd century BCE), built by Emperor Ashoka and his grandson Dasharatha for Ajivikas, NOT Chandragupta Maurya. Ellora has 34 caves representing Buddhism, Hinduism, and Jainism.',
        },
      ],
      mains: [
        {
          id: 'pyq-m-2',
          year: 'UPSC CSE Mains 2022 · GS Paper 1',
          marks: '10 Marks',
          wordLimit: '150 Words',
          question: 'How will you explain that medieval Indian temple sculptures represent the social life of those days?',
          directive: 'Explain with artistic examples',
          modelAnswerFramework: {
            introduction: 'Temple sculptures functioned not merely as devotional icons, but as visual chronicles reflecting secular realities, attire, music, dance, and societal norms.',
            dimensions: [
              {
                heading: 'Secular Life & Occupations',
                points: ['Sculptures depicting battle formations, royal hunts, and maritime merchants (Konark & Khajuraho).'],
              },
              {
                heading: 'Performing Arts & Costumes',
                points: ['Apsaras and dancers showcasing classical mudras, instruments like mridangam and veena.'],
              },
            ],
            valueAddition: 'Cite Sun Temple Konark stone relief of giraffes indicating international maritime trade with East Africa.',
            conclusion: 'Temple walls functioned as open-air pedagogical galleries encapsulating medieval Indian civilization.',
          },
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-g-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2014',
          difficulty: 'High-Yield',
          question: 'With reference to the cultural history of India, the term "Panchayatana" refers to:',
          options: [
            '(a) An assembly of village elders',
            '(b) A religious sect',
            '(c) A style of temple architecture',
            '(d) An administrative functionary',
          ],
          correctOption: 2,
          explanation: 'Panchayatana is an architectural layout in Hindu temple design where the principal temple is built on an elevated plinth surrounded by four smaller subsidiary shrines at four corners.',
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-d-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2016',
          difficulty: 'High-Yield',
          question: 'What is/are common to the two historical places known as Ajanta and Mahabalipuram?\n1. Both were built in the same period.\n2. Both belong to the same religious denomination.\n3. Both have rock-cut monuments.\nSelect the correct answer using the code given below:',
          options: [
            '(a) 1 and 2 only',
            '(b) 3 only',
            '(c) 1 and 3 only',
            '(d) None',
          ],
          correctOption: 1,
          explanation: 'Only statement 3 is correct. Both have rock-cut monuments. Statement 1 is incorrect because Ajanta dates from 2nd BCE to 5th CE, while Mahabalipuram is 7th-8th century CE Pallava. Statement 2 is incorrect because Ajanta is exclusively Buddhist while Mahabalipuram is predominantly Hindu.',
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-ii-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2022',
          difficulty: 'Moderate',
          question: 'With reference to Indian history, which of the following is the first monument in India to incorporate a double dome?',
          options: [
            '(a) Tomb of Sikandar Lodi',
            '(b) Humayun’s Tomb',
            '(c) Taj Mahal',
            '(d) Gol Gumbaz',
          ],
          correctOption: 0,
          explanation: 'The Tomb of Sikandar Lodi (1517-18 CE) in Delhi is the earliest monument in India to feature a true double dome. It was later perfected on a grand imperial scale in Humayun’s Tomb and the Taj Mahal.',
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-cd-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2014',
          difficulty: 'High-Yield',
          question: 'With reference to the famous Sattriya dance, consider the following statements:\n1. Sattriya is a combination of music, dance and drama.\n2. It is a centuries-old living tradition of Vaishnavites of Assam.\n3. It is based on classical Ragas and Talas of devotional songs composed by Tulsidas.\nWhich of the statements given above is/are correct?',
          options: [
            '(a) 1 and 2 only',
            '(b) 1 and 3 only',
            '(c) 2 and 3 only',
            '(d) 1, 2 and 3',
          ],
          correctOption: 0,
          explanation: 'Statements 1 and 2 are correct. Statement 3 is incorrect because Sattriya songs (Borgeet) were composed by Mahapurusha Srimanta Sankardev and his disciple Madhavdev, NOT Tulsidas.',
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-mp-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2018',
          difficulty: 'High-Yield',
          question: 'The well-known painting "Bani Thani" belongs to which of the following schools?',
          options: [
            '(a) Bundi School',
            '(b) Jaipur School',
            '(c) Kangra School',
            '(d) Kishangarh School',
          ],
          correctOption: 3,
          explanation: 'Bani Thani was a poetess-singer portrayed by master artist Nihal Chand under patron Raja Sawant Singh of the Kishangarh School (Rajasthan).',
        },
      ],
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
    hasPYQs: true,
    pyqs: {
      prelims: [
        {
          id: 'pyq-bs-1',
          questionNumber: 1,
          year: 'UPSC CSE Prelims 2014',
          difficulty: 'Moderate',
          question: 'Consider the following Bhakti saints:\n1. Dadu Dayal\n2. Guru Nanak\n3. Tyagaraja\nWho among the above was/were preaching when the Lodi dynasty fell and Babur took over?',
          options: [
            '(a) 1 and 3',
            '(b) 2 only',
            '(c) 2 and 3',
            '(d) 1 and 2',
          ],
          correctOption: 1,
          explanation: 'Guru Nanak (1469–1539) witnessed the invasion of Babur and the fall of the Lodi dynasty in the First Battle of Panipat (1526). Dadu Dayal lived 1544–1603, and Tyagaraja lived 1767–1847.',
        },
      ],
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
      hasPYQs: topicNumber !== 4, // topic 4 demonstrates empty PYQs
      pyqs: {
        prelims: topicNumber !== 4 ? baseTopic.pyqs.prelims : [],
        mains: topicNumber !== 4 ? baseTopic.pyqs.mains : [],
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
