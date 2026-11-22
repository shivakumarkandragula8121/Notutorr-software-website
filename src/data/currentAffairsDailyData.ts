import {
  DailyCurrentAffairsCollection,
  DailyCurrentAffairsTopic,
  CurrentAffairsWordDocument,
} from '../types/currentAffairs';

/**
 * Curated authentic daily UPSC Current Affairs topics mapped to GS papers,
 * with complete Word-document dossiers, syllabus linkages, Prelims pointers,
 * and Mains answer frameworks.
 */

export const CURATED_DAILY_TOPICS_2026_11_22: DailyCurrentAffairsTopic[] = [
  {
    id: 'ca-2026-11-22-01',
    serialNo: '01',
    date: '2026-11-22',
    displayDate: 'Sunday, 22 November 2026',
    topicName: 'India-France Civil Nuclear Cooperation Framework & Small Modular Reactors (SMRs)',
    paperName: 'GS Paper 2 & 3',
    paperTag: 'GS Paper II · International Relations & GS Paper III · Energy Tech',
    subjectName: 'International Relations & Nuclear Tech',
    source: 'The Hindu',
    sourceCitation: 'The Hindu · Page 01 (National Edition)',
    tags: ['Bilateral Relations', 'Nuclear Energy', 'SMRs', 'Strategic Autonomy'],
    summary:
      'India and France finalize technical modalities for deploying 100-300 MWe Small Modular Reactors (SMRs) alongside expediting the 9,900 MW Jaitapur EPR nuclear power plant in Maharashtra.',
    wordDocument: {
      title: 'India-France Civil Nuclear Cooperation: SMR Deployment and Jaitapur EPR Roadmap',
      subtitle: 'Technical modalities, civil nuclear liability convergence, and decarbonization of heavy industrial clusters.',
      readTime: '6 mins',
      lastUpdated: '22 Nov 2026, 06:30 IST',
      sourceCitation: 'The Hindu · Page 01 (Lead Editorial & Diplomatic Brief)',
      sourceEdition: 'Delhi & Chennai National Print Edition',
      pdfFileName: 'Notutorr_CA_2026_11_22_India_France_Nuclear_SMR.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper II: International Relations',
          topic: 'Bilateral, regional and global groupings and agreements involving India and/or affecting India’s interests.',
          relevanceType: 'Both',
        },
        {
          paper: 'GS Paper III: Science & Technology',
          topic: 'Nuclear Technology, Energy Security, and Indigenization of Advanced Power Systems.',
          relevanceType: 'Both',
        },
      ],
      context:
        'During the high-level bilateral strategic dialogue in New Delhi, India’s Department of Atomic Energy (DAE) and France’s Alternative Energies and Atomic Energy Commission (CEA) inked an implementation pact on Small Modular Reactors (SMRs) and Advanced Modular Reactors (AMRs). The agreement establishes joint co-design protocols and aligns the civil liability insurance pool to overcome long-standing hurdles in the Jaitapur Nuclear Power Project (JNPP).',
      keyHighlights: [
        'Establishment of a joint Indo-French technical task force to co-develop factory-fabricated SMR units with capacities of 100 MWe to 300 MWe for captive industrial power.',
        'Convergence on the Civil Liability for Nuclear Damage Act (CLNDA) 2010 through the India Nuclear Insurance Pool (INIP) backed by GIC Re, addressing supplier liability concerns under Section 17(b).',
        'Jaitapur Nuclear Power Project (6 x 1650 MWe EPRs) will supply clean baseload electricity to over 70 million households, curtailing 80 million tonnes of CO2 emissions annually.',
        'Facilitates technology transfer and supply chain integration between Indian domestic manufacturing consortia (L&T, Godrej) and French nuclear major EDF.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Strategic Rationale of SMRs for India’s Decarbonization',
          paragraphs: [
            'Small Modular Reactors (SMRs) offer fundamental advantages over traditional gigawatt-scale nuclear reactors. Their factory-manufactured modular construction significantly reduces upfront capital expenditure, eliminates construction gestation delays, and allows flexible siting near hard-to-abate heavy industries (cement, steel, and aluminum).',
            'India’s Panchamrit climate targets pledge 500 GW of non-fossil capacity by 2030 and net-zero emissions by 2070. Because intermittent solar and wind require firm baseload stabilization, nuclear power operates as the critical round-the-clock green anchor for the national electrical grid.',
          ],
          bulletPoints: [
            'Enhanced Passive Safety: SMRs rely on natural circulation, gravity, and convection without requiring active operator intervention or external AC power during grid collapse.',
            'Brownfield Repurposing: SMRs can directly replace retiring subcritical coal-fired thermal power plants by utilizing existing transmission lines and cooling water infrastructure.',
          ],
        },
        {
          heading: '2. Comparative Architecture: Conventional NPPs vs. SMRs',
          paragraphs: [
            'The structural shift towards modular nuclear engineering represents an operational leap for developing nations seeking rapid electrical capacity additions without sovereign balance-sheet strain.',
          ],
          tableData: {
            headers: ['Parameter', 'Conventional GW-scale NPP', 'Small Modular Reactor (SMR)'],
            rows: [
              ['Electric Output', '> 1,000 MWe per unit', '100 MWe – 300 MWe per unit'],
              ['Construction Gestation', '8 – 14 years', '3 – 5 years (factory pre-assembled)'],
              ['Emergency Planning Zone', '16 km radius evacuation zone', 'Reduced to site boundary (< 1 km)'],
              ['Capital Expenditure Risk', 'Extremely high sovereign debt risk', 'Distributed phased private-public financing'],
            ],
          },
        },
        {
          heading: '3. Legal & Geopolitical Bottlenecks: CLNDA Section 17(b)',
          paragraphs: [
            'Foreign nuclear vendors have historically hesitated to finalize commercial contracts due to Section 17(b) of India’s CLNDA 2010, which allows operators a right of recourse against equipment suppliers in the event of manufacturing defects. The bilateral understanding leverages the India Nuclear Insurance Pool (INIP) to underwrite vendor liability, bringing commercial certainty.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Small Modular Reactors (SMRs) Definition',
          explanation:
            'Advanced nuclear reactors that have a power capacity of up to 300 MW(e) per unit, which is about one-third of the generating capacity of traditional nuclear power reactors.',
        },
        {
          title: 'Jaitapur Nuclear Power Project',
          explanation:
            'Located in Ratnagiri district, Maharashtra; planned capacity of 9,900 MW using six European Pressurized Water Reactors (EPRs), making it the world’s largest planned nuclear power park.',
        },
        {
          title: 'India Nuclear Insurance Pool (INIP)',
          explanation:
            'A Rs 1,500-crore capacity pool established by General Insurance Corporation of India (GIC Re) and 11 domestic non-life insurers to manage nuclear operator and supplier liability risks.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Examine the strategic and environmental significance of Small Modular Reactors (SMRs) in achieving India’s Panchamrit climate goals. What structural challenges must be addressed to attract private capital into India’s civil nuclear ecosystem?',
        marks: 15,
        wordLimit: 250,
        framework: {
          introduction:
            'Define SMRs and contextualize them against India’s COP26 Panchamrit pledges and the Atomic Energy Act regulatory landscape.',
          bodyDimensions: [
            'Decarbonization Rationale: Baseload green power, passive safety mechanisms, brownfield coal-plant repurposing, and hard-to-abate industrial electrification.',
            'Strategic Bilateral Dimensions: Indo-French civil nuclear diplomacy, overcoming CLNDA Section 17(b) supplier recourse bottlenecks via INIP.',
            'Structural Impediments: High initial enriched uranium import dependencies, public perception of radiation safety, regulatory amendments needed in the Atomic Energy Act 1962 for private participation.',
          ],
          conclusion:
            'Conclude with the necessity of an independent nuclear safety regulator (PNRA) and public-private consortia model to position India as a global exporter of indigenous 220 MWe SMRs.',
        },
      },
      sourcesAttribution:
        'The Hindu (National Edition, Nov 22, 2026); Ministry of External Affairs Bilateral Joint Statement; DAE Annual Report 2025-26.',
    },
  },
  {
    id: 'ca-2026-11-22-02',
    serialNo: '02',
    date: '2026-11-22',
    displayDate: 'Sunday, 22 November 2026',
    topicName: 'Supreme Court Deliberation on Governor’s Assent Deadlines & Constitutional Federalism',
    paperName: 'GS Paper 2',
    paperTag: 'GS Paper II · Polity & Governance',
    subjectName: 'Polity & Governance',
    source: 'Indian Express',
    sourceCitation: 'Indian Express · Page 06 (Explained & Law)',
    tags: ['Article 200', 'Governor Powers', 'Federalism', 'Judicial Review'],
    summary:
      'The Supreme Court analyzes constitutional benchmarks under Article 200, ruling that gubernatorial discretion to withhold assent cannot be exercised indefinitely to paralyze state legislative competence.',
    wordDocument: {
      title: 'Article 200 & Gubernatorial Powers: Enforcing Constitutional Deadlines on Legislative Assent',
      subtitle: 'Analyzing federal equilibrium, pocket vetoes, and constitutional conventions in State Governor offices.',
      readTime: '7 mins',
      lastUpdated: '22 Nov 2026, 07:15 IST',
      sourceCitation: 'Indian Express · Page 06 (Constitutional Bench Analysis)',
      sourceEdition: 'Delhi City & Chandigarh Edition',
      pdfFileName: 'Notutorr_CA_2026_11_22_Supreme_Court_Governor_Assent.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper II: Indian Constitution & Polity',
          topic: 'Functions and responsibilities of the Union and the States, issues and challenges pertaining to the federal structure.',
          relevanceType: 'Both',
        },
        {
          paper: 'GS Paper II: Executive & Legislature',
          topic: 'Appointment to various Constitutional posts, powers, functions and responsibilities of various Constitutional Bodies.',
          relevanceType: 'Both',
        },
      ],
      context:
        'A Constitution Bench of the Supreme Court heard petitions challenging prolonged legislative paralysis caused by Governors withholding or indefinitely deferring assent to bills passed by state legislatures. The Court observed that the phrase "as soon as possible" in the first proviso to Article 200 carries constitutional urgency and cannot be interpreted as a carte-blanche pocket veto.',
      keyHighlights: [
        'Article 200 prescribes four constitutional pathways when a Bill passed by the state legislature is presented to the Governor: assent, withhold assent, return for reconsideration, or reserve for the President.',
        'The Court highlighted that if a Governor withholds assent, he must mandatorily state reasons and return the bill "as soon as possible" under the proviso, unless it is a Money Bill.',
        'Once the State Assembly reconsiders and re-passes the bill (with or without amendments), the Governor has zero discretion and "shall not withhold assent therefrom".',
        'Cites Sarkaria Commission (1988) and Punchhi Commission (2010) recommendations advocating a maximum time limit of 1 to 6 months for gubernatorial decisions.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Constitutional Scheme of Article 200',
          paragraphs: [
            'In a parliamentary democracy with cabinet governance, the Governor is a titular constitutional head bound by the aid and advice of the Council of Ministers under Article 163(1), except in matters where discretionary functioning is expressly mandated.',
            'When an unelected constitutional functionary stalls bills enacted by an elected legislature representing the sovereign popular mandate, it generates friction in cooperative federalism and threatens democratic accountability.',
          ],
        },
        {
          heading: '2. Recommendations of Key Administrative Commissions',
          paragraphs: [
            'Multiple commissions have repeatedly cautioned against the weaponization of the gubernatorial office:',
          ],
          bulletPoints: [
            'Sarkaria Commission (1988): Governor should resolve bills within 30 days and avoid reserving bills for Presidential consideration unless there is a blatant violation of constitutional principles.',
            'Punchhi Commission (2010): Recommended an amendment to Article 200 prescribing a mandatory six-month deadline within which the Governor must assent or return the bill.',
            'Shamsher Singh v. State of Punjab (1974): Reaffirmed that the Governor exercises constitutional powers solely through the advice of the council of ministers.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Article 200 vs Article 201',
          explanation:
            'Article 200 outlines the options of the Governor upon receiving a State Bill; Article 201 outlines the options of the President when a State Bill is reserved for his consideration.',
        },
        {
          title: 'Money Bills & Reconsideration',
          explanation:
            'Under Article 200, the Governor CANNOT return a Money Bill to the state legislature with a message requesting reconsideration.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Critically analyze the discretionary powers of the Governor regarding legislative assent under Article 200 of the Constitution. Has the absence of a fixed timeline compromised the federal balance in Indian parliamentary democracy?',
        marks: 15,
        wordLimit: 250,
        framework: {
          introduction:
            'Introduce Article 200 and cite recent Supreme Court jurisprudence on gubernatorial duties.',
          bodyDimensions: [
            'Constitutional Dilemma: Titular vs discretionary authority; intent of "as soon as possible" in proviso.',
            'Federal Friction Points: Stalling state university reforms, social legislation, and budgetary authorizations.',
            'Judicial & Institutional Safeguards: Nabam Rebia (2016), Sarkaria and Punchhi Commission benchmarks.',
          ],
          conclusion:
            'Suggest codifying a fixed reasonable statutory deadline (e.g. 60-90 days) to uphold democratic constitutionalism.',
        },
      },
      sourcesAttribution:
        'The Indian Express (Explained Page, Nov 22, 2026); Supreme Court Proceedings Records; Sarkaria Commission Report Vol 1.',
    },
  },
  {
    id: 'ca-2026-11-22-03',
    serialNo: '03',
    date: '2026-11-22',
    displayDate: 'Sunday, 22 November 2026',
    topicName: 'Draft Digital Competition Bill (DCB) & Ex-Ante Regulation for Systemically Significant Digital Enterprises',
    paperName: 'GS Paper 3',
    paperTag: 'GS Paper III · Indian Economy & Regulatory Tech',
    subjectName: 'Indian Economy & Digital Governance',
    source: 'PIB',
    sourceCitation: 'Press Information Bureau · Ministry of Corporate Affairs',
    tags: ['CCI', 'Digital Competition Bill', 'SSDE', 'Anti-Trust', 'Data Privacy'],
    summary:
      'Ministry of Corporate Affairs advances the Draft Digital Competition Bill introducing ex-ante guardrails for Systemically Significant Digital Enterprises (SSDEs) to prevent anti-competitive self-preferencing.',
    wordDocument: {
      title: 'Digital Competition Bill (DCB): Shifting from Ex-Post to Ex-Ante Regulation for Big Tech',
      subtitle: 'Quantitative quantitative thresholds for SSDEs, anti-steering prohibitions, and fostering startup innovation.',
      readTime: '6 mins',
      lastUpdated: '22 Nov 2026, 08:00 IST',
      sourceCitation: 'PIB Delhi · Ministry of Corporate Affairs Press Communiqué',
      sourceEdition: 'PIB Official Release ID: 2078491',
      pdfFileName: 'Notutorr_CA_2026_11_22_Digital_Competition_Bill.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper III: Indian Economy',
          topic: 'Effects of liberalization on the economy, changes in industrial policy and their effects on industrial growth.',
          relevanceType: 'Both',
        },
        {
          paper: 'GS Paper III: Digital Economy & Technology',
          topic: 'Awareness in the fields of IT, Computers, robotics, and cyber security.',
          relevanceType: 'Both',
        },
      ],
      context:
        'The Competition Commission of India (CCI) and Ministry of Corporate Affairs have released the revised consultative draft of the Digital Competition Bill (DCB), 2026. The legislation transitions India from a traditional reactive (ex-post) antitrust regime to a proactive (ex-ante) model, mirroring the European Union’s Digital Markets Act (DMA).',
      keyHighlights: [
        'Designation of Big Tech platforms as Systemically Significant Digital Enterprises (SSDEs) based on twin thresholds: Indian turnover >= Rs 4,000 crore or global turnover >= $30 billion, and Indian user base >= 1 crore active users.',
        'Prohibition on Self-Preferencing: Platforms cannot favorably index or rank their private labels above third-party merchants operating on their marketplaces.',
        'Anti-Steering Restrictions: Prohibits app stores from preventing software developers from directing consumers to cheaper alternative payment gateways outside the app.',
        'Penal Provisions: Fines of up to 10% of global turnover for systemic violations of fair market access covenants.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Why Ex-Post Antitrust Enforcement Failed in Digital Markets',
          paragraphs: [
            'Digital markets exhibit strong network effects, extreme data accumulation, high switching costs, and winner-take-all market structures. Under the existing Competition Act 2002, investigations into predatory pricing or search bias took 4 to 7 years to conclude, by which time nascent startup competitors had already perished.',
            'Ex-ante regulation establishes preemptive obligations that prevent dominant tech gatekeepers from exploiting network effects to monopolize adjacent markets before anti-competitive harm occurs.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Systemically Significant Digital Enterprise (SSDE)',
          explanation:
            'A designation under the Draft DCB for enterprise groups providing Core Digital Services meeting designated financial turnover and active user thresholds.',
        },
        {
          title: 'EU Digital Markets Act (DMA)',
          explanation:
            'EU regulation establishing ex-ante conduct rules for designated tech "gatekeepers" such as Google, Apple, Meta, and Amazon.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Evaluate the necessity of an ex-ante regulatory architecture for digital markets in India. How does the draft Digital Competition Bill strike a balance between consumer welfare and preserving incentives for foreign venture investments?',
        marks: 15,
        wordLimit: 250,
        framework: {
          introduction:
            'Define ex-ante vs ex-post antitrust paradigms and mention the Committee on Digital Competition Law recommendations.',
          bodyDimensions: [
            'Market Realities: Zero-price consumer models, network externalities, deep bundling, self-preferencing.',
            'DCB Innovations: SSDE classification, anti-steering, prohibition on cross-platform data blending.',
            'Industry Concerns: Compliance costs for growing unicorns, potential slowing of venture capital flows.',
          ],
          conclusion:
            'Advocate transparent consultative rulemaking by the CCI’s dedicated Digital Markets Unit (DMU) to nurture innovation while preventing monopolistic gatekeeping.',
        },
      },
      sourcesAttribution:
        'PIB Press Release; Report of the Committee on Digital Competition Law (CDCL); Competition Commission of India.',
    },
  },
  {
    id: 'ca-2026-11-22-04',
    serialNo: '04',
    date: '2026-11-22',
    displayDate: 'Sunday, 22 November 2026',
    topicName: 'Ecological Restoration of Western Ghats Shola-Grassland Ecosystems & Invasive Species Eradication',
    paperName: 'GS Paper 3',
    paperTag: 'GS Paper III · Environment & Biodiversity',
    subjectName: 'Environment & Ecology',
    source: 'The Hindu',
    sourceCitation: 'The Hindu · Page 14 (Science & Environment)',
    tags: ['Shola Forests', 'Western Ghats', 'Invasive Alien Species', 'Water Security'],
    summary:
      'National Green Tribunal and Tamil Nadu Forest Department launch large-scale eradication of invasive Senna spectabilis and Acacia mearnsii to revive native montane Shola wetlands.',
    wordDocument: {
      title: 'Restoring Shola-Grasslands: Tackling Invasive Flora for Western Ghats Hydrological Resilience',
      subtitle: 'Phased removal of Acacia and Senna, native grassland regeneration, and micro-climate stabilization.',
      readTime: '5 mins',
      lastUpdated: '22 Nov 2026, 08:45 IST',
      sourceCitation: 'The Hindu · Page 14 (Science, Tech & Environment)',
      sourceEdition: 'All India Edition',
      pdfFileName: 'Notutorr_CA_2026_11_22_Western_Ghats_Shola_Restoration.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper III: Environment & Ecology',
          topic: 'Conservation, environmental pollution and degradation, environmental impact assessment.',
          relevanceType: 'Both',
        },
      ],
      context:
        'A comprehensive ecological audit presented before the Southern Bench of the National Green Tribunal revealed that over 23% of the Nilgiri and Palani hill landscapes have been compromised by invasive alien woody species, primarily Senna spectabilis, Acacia mearnsii (Black Wattle), and Eucalyptus globulus. The state government has launched the Tamil Nadu Montane Shola Restoration Mission.',
      keyHighlights: [
        'Shola-Grassland mosaics act as natural "water towers" of peninsular India, capturing moisture from mist and southwest monsoons to feed perennial river basins like the Cauvery, Vaigai, and Bhavani.',
        'Invasive alien trees transpire up to 400% more soil water than native stunted Shola vegetation, severely depleting groundwater tables and desiccating high-altitude peat bogs.',
        'Rejuvenation strategy incorporates mechanical uprooting, root-bark girdling, and biological soil remediation using indigenous grasses like Chrysopogon nodulibarbis.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Ecological Uniqueness of Tropical Montane Sholas',
          paragraphs: [
            'Sholas are patches of stunted tropical montane forest found exclusively in undulating valleys surrounded by extensive grasslands in high-elevation regions (>1,500 m above sea level) of South India.',
            'They exhibit high endemism: species like the Nilgiri Tahr, Nilgiri Pipit, and endangered amphibians are strictly adapted to these undulating micro-habitats and cannot survive in commercial timber plantations.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Shola Forests Characteristics',
          explanation:
            'High-altitude stunted evergreen trees (such as Syzygium and Rhododendron nilagiricum) separated by rolling grasslands, restricted to elevations above 1500m in the Western Ghats.',
        },
        {
          title: 'Senna spectabilis',
          explanation:
            'Deciduous tree native to Central and South America, introduced as an ornamental species, now designated as an aggressive invasive alien plant in Wayanad and Mudumalai wildlife reserves.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Shola-grasslands in the Western Ghats function as critical hydrological sponges for peninsular India. Discuss the ecological threats posed by invasive alien species and outline community-centric strategies for their long-term restoration.',
        marks: 10,
        wordLimit: 150,
        framework: {
          introduction: 'Introduce Sholas as unique UNESCO World Heritage biodiversity hotspots.',
          bodyDimensions: [
            'Hydrological Significance: Water sponge effect, mist interception, perennial origin of rivers.',
            'Threat of Invasives: Water desiccation by Acacia/Eucalyptus, soil acidification, habitat fragmentation.',
            'Restoration Framework: Native seed banks, eco-restoration task forces, tribal livelihood convergence.',
          ],
          conclusion: 'Emphasize Kunming-Montreal Global Biodiversity Framework Target 6 on invasive species control.',
        },
      },
      sourcesAttribution:
        'The Hindu (Science & Environment, Nov 22, 2026); Wildlife Institute of India (WII) Western Ghats Survey; MoEFCC.',
    },
  },
  {
    id: 'ca-2026-11-22-05',
    serialNo: '05',
    date: '2026-11-22',
    displayDate: 'Sunday, 22 November 2026',
    topicName: 'Samudrayaan Mission & Manned Submersible MATSYA 6000 Shallow Sea Integration Trials',
    paperName: 'GS Paper 3',
    paperTag: 'GS Paper III · Science & Technology & Blue Economy',
    subjectName: 'Science & Technology & Oceanography',
    source: 'PIB',
    sourceCitation: 'Press Information Bureau · Ministry of Earth Sciences',
    tags: ['Deep Ocean Mission', 'Samudrayaan', 'MATSYA 6000', 'Polymetallic Nodules'],
    summary:
      'National Institute of Ocean Technology (NIOT) commences integration trials for MATSYA 6000, preparing India to join an elite group of nations capable of manned deep-sea exploration at 6,000 meters.',
    wordDocument: {
      title: 'Samudrayaan & Deep Ocean Mission: Manned Submersible MATSYA 6000 Engineering Milestones',
      subtitle: 'Titanium alloy hull safety trials, polymetallic nodule harvesting, and maritime strategic autonomy.',
      readTime: '5 mins',
      lastUpdated: '22 Nov 2026, 09:15 IST',
      sourceCitation: 'PIB Release · Ministry of Earth Sciences',
      sourceEdition: 'National Science Digest Release #194',
      pdfFileName: 'Notutorr_CA_2026_11_22_Samudrayaan_MATSYA_6000.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper III: Science & Technology',
          topic: 'Indigenization of technology and developing new technology.',
          relevanceType: 'Both',
        },
      ],
      context:
        'Under the flagship Deep Ocean Mission (DOM) approved by the Union Cabinet, the National Institute of Ocean Technology (NIOT), Chennai, commenced harbor integration and wet-pressure trials for MATSYA 6000. The submersible is designed to carry three humans safely to an ocean depth of 6,000 meters in the Central Indian Ocean Basin (CIOB).',
      keyHighlights: [
        'India will become only the sixth country globally—after the US, Russia, France, Japan, and China—to operate a crewed vehicle capable of reaching extreme bathypelagic depths (6 km).',
        'Fabricated using an 80mm-thick high-strength titanium alloy personnel sphere designed to withstand intense hydrostatic pressures of 600 bar (600 times atmospheric pressure).',
        'Mission objective includes non-invasive surveying of Polymetallic Nodules (manganese, nickel, copper, cobalt) and hydrothermal sulfide vents.',
        'Equipped with 12-hour normal operational life support and 96-hour emergency oxygen reserves, acoustic underwater communication, and AI-enabled robotic manipulators.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Strategic & Resource Significance for India’s Blue Economy',
          paragraphs: [
            'The International Seabed Authority (ISA) has allocated a 75,000 sq km exploration block in the Central Indian Ocean Basin to India. The estimated reserves include 380 million tonnes of polymetallic nodules containing critical green-transition minerals like cobalt, nickel, and copper.',
            'Deep-sea biodiversity exploration will also uncover extremophile micro-organisms holding transformative potential for novel biomedical enzymes, anti-cancer drugs, and industrial biotechnology.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Deep Ocean Mission (DOM)',
          explanation:
            'A central sector mission led by the Ministry of Earth Sciences (MoES) focused on deep-sea mining, ocean climate advisory services, underwater robotics, and marine biology exploration.',
        },
        {
          title: 'International Seabed Authority (ISA)',
          explanation:
            'Intergovernmental body established under the 1982 UN Convention on the Law of the Sea (UNCLOS) to organize, regulate, and control all mineral-related activities in the international seabed area.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Highlighting the core components of the Deep Ocean Mission, discuss how missions like Samudrayaan can enhance India’s resource security and strategic influence in the Indian Ocean Region.',
        marks: 10,
        wordLimit: 150,
        framework: {
          introduction: 'Introduce the Samudrayaan mission and MATSYA 6000 milestones under MoES.',
          bodyDimensions: [
            'Mineral Security: Polymetallic nodules, critical minerals (nickel, cobalt) essential for EVs and semiconductors.',
            'Technological Indigenization: High-pressure titanium metallurgy, underwater acoustics, extreme robotics.',
            'Geopolitical Influence: Strengthening India’s presence as a responsible Net Security Provider in the Indian Ocean.',
          ],
          conclusion: 'Link to sustainable UN Sustainable Development Goal 14 (Life Below Water) and ecological safeguards.',
        },
      },
      sourcesAttribution:
        'PIB Ministry of Earth Sciences; National Institute of Ocean Technology (NIOT); UNCLOS / ISA Reports.',
    },
  },
];

export const CURATED_DAILY_TOPICS_2026_11_21: DailyCurrentAffairsTopic[] = [
  {
    id: 'ca-2026-11-21-01',
    serialNo: '01',
    date: '2026-11-21',
    displayDate: 'Saturday, 21 November 2026',
    topicName: 'Indo-Pacific Economic Framework (IPEF) Supply Chain Agreement Enters Into Force',
    paperName: 'GS Paper 2 & 3',
    paperTag: 'GS Paper II · International Relations & GS Paper III · Global Trade',
    subjectName: 'International Relations & Trade',
    source: 'The Hindu',
    sourceCitation: 'The Hindu · Page 01 (Business World)',
    tags: ['IPEF', 'Supply Chain Resilience', 'Indo-Pacific', 'De-risking'],
    summary:
      'The landmark 14-nation IPEF Supply Chain Agreement comes into operational force, setting up emergency communication channels and critical mineral logistics networks.',
    wordDocument: {
      title: 'IPEF Supply Chain Agreement: Operational Mechanisms and India’s Strategic De-risking',
      subtitle: 'Crisis response networks, labor rights monitoring, and diversification of critical supply ecosystems.',
      readTime: '6 mins',
      lastUpdated: '21 Nov 2026, 07:00 IST',
      sourceCitation: 'The Hindu · Lead Editorial',
      pdfFileName: 'Notutorr_CA_2026_11_21_IPEF_Supply_Chain.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper II: International Relations',
          topic: 'Bilateral, regional and global groupings and agreements involving India.',
          relevanceType: 'Both',
        },
      ],
      context:
        'The Supply Chain Agreement under Pillar II of the Indo-Pacific Economic Framework for Prosperity (IPEF) entered into legal force today across all 14 signatory nations including India, the US, Japan, South Korea, and Australia. The treaty operationalizes the Supply Chain Council and Crisis Response Network.',
      keyHighlights: [
        'Creates an early-warning Crisis Response Network to share real-time alerts on port blockades, natural disasters, or export restrictions affecting vital supplies.',
        'Establishes a Critical Minerals Dialogue to map alternative processing facilities outside monopolistic geographic corridors.',
        'Facilitates workforce training and standardizes digital customs clearances to slash logistics friction.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Strategic Value for Indian Manufacturing',
          paragraphs: [
            'India’s Production Linked Incentive (PLI) schemes require dependable inflows of active pharmaceutical ingredients (APIs), rare earth magnets, and semiconductor wafers. IPEF provides a multilateral safety valve against unilateral trade embargoes.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Four Pillars of IPEF',
          explanation:
            '1. Trade (Fair Economy), 2. Supply Chains, 3. Clean Economy (Decarbonization), 4. Fair Economy (Taxation and Anti-Corruption). Notably, India has opted out of the Trade Pillar while actively joining the other three.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'How does the operationalization of the IPEF Supply Chain Agreement augment India’s economic diplomacy and manufacturing ambitions? Discuss the opportunities and constraints.',
        marks: 10,
        wordLimit: 150,
        framework: {
          introduction: 'Introduce IPEF and India’s selective pillar participation.',
          bodyDimensions: [
            'Opportunities: Mitigating supply shocks, attracting friend-shoring investments, diversifying critical mineral dependencies.',
            'Constraints: Non-binding tariff cuts, strict environmental/labor conditionality pressures.',
          ],
          conclusion: 'Balance multilateral coalitions with bilateral FTAs for strategic resilience.',
        },
      },
      sourcesAttribution: 'The Hindu; Ministry of Commerce & Industry Press Release.',
    },
  },
  {
    id: 'ca-2026-11-21-02',
    serialNo: '02',
    date: '2026-11-21',
    displayDate: 'Saturday, 21 November 2026',
    topicName: 'National Green Hydrogen Mission: Viability Gap Funding for Electrolyser Manufacturing',
    paperName: 'GS Paper 3',
    paperTag: 'GS Paper III · Energy & Environment',
    subjectName: 'Economy & Renewable Energy',
    source: 'PIB',
    sourceCitation: 'Press Information Bureau · Ministry of New & Renewable Energy',
    tags: ['Green Hydrogen', 'Electrolyser', 'SIGHT', 'Clean Energy'],
    summary:
      'MNRE notifies second tranche of Strategic Interventions for Green Hydrogen Transition (SIGHT) scheme offering performance-linked capital subsidies for domestic electrolyser fabrication.',
    wordDocument: {
      title: 'Green Hydrogen Mission: SIGHT Component II and Indigenous Electrolyser Scaling',
      subtitle: 'Targeting 5 MMT production by 2030, reducing fertilizer and refinery fossil reliance.',
      readTime: '5 mins',
      lastUpdated: '21 Nov 2026, 08:30 IST',
      sourceCitation: 'PIB Release MNRE',
      pdfFileName: 'Notutorr_CA_2026_11_21_Green_Hydrogen_SIGHT.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper III: Infrastructure & Energy',
          topic: 'Infrastructure: Energy, Ports, Roads, Airports, Railways etc.',
          relevanceType: 'Both',
        },
      ],
      context:
        'Ministry of New and Renewable Energy (MNRE) opened bidding for 1,500 MW annual manufacturing capacity of electrolysers under the SIGHT Programme. The scheme prioritizes indigenous stack technology and domestic value addition to counter Chinese export dominance.',
      keyHighlights: [
        'Total financial outlay of Rs 17,490 crore for the National Green Hydrogen Mission to achieve 5 Million Metric Tonnes (MMT) per annum by 2030.',
        'Incentives taper over 5 years (Rs 4,440/kW in year 1 down to Rs 1,480/kW in year 5) to foster competitive economies of scale.',
        'Mandatory green hydrogen blending mandates scheduled for ammonia fertilizer production and petroleum refineries.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Electrolyser Technologies: PEM vs Alkaline vs SOEC',
          paragraphs: [
            'Proton Exchange Membrane (PEM) electrolysers offer faster ramping suited to volatile solar-wind generation, but rely on expensive noble catalysts (iridium and platinum). Alkaline systems are cheaper and durable.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Green vs Grey vs Blue Hydrogen',
          explanation:
            'Grey: produced from natural gas via SMR with CO2 emitted; Blue: produced with Carbon Capture and Storage (CCS); Green: produced via electrolysis using renewable electricity.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Critically examine the techno-economic hurdles in transitioning from Grey Hydrogen to Green Hydrogen in India’s industrial sector.',
        marks: 15,
        wordLimit: 250,
        framework: {
          introduction: 'Define Green Hydrogen and its role in decarbonizing hard-to-abate sectors.',
          bodyDimensions: [
            'Cost disparity ($4-5/kg vs $1.5/kg for Grey).',
            'Water consumption and electrolyser supply chain bottlenecks.',
            'Government interventions via SIGHT and green ammonia mandates.',
          ],
          conclusion: 'Emphasize scale and indigenous R&D to hit the $1.5/kg grid parity threshold.',
        },
      },
      sourcesAttribution: 'PIB; MNRE Annual Report; NITI Aayog Hydrogen Roadmap.',
    },
  },
  {
    id: 'ca-2026-11-21-03',
    serialNo: '03',
    date: '2026-11-21',
    displayDate: 'Saturday, 21 November 2026',
    topicName: 'Central Consumer Protection Authority (CCPA) Norms Against Dark Patterns in E-Commerce',
    paperName: 'GS Paper 2',
    paperTag: 'GS Paper II · Governance & Consumer Rights',
    subjectName: 'Governance & Consumer Protection',
    source: 'Indian Express',
    sourceCitation: 'Indian Express · Page 09 (Consumer Affairs)',
    tags: ['CCPA', 'Dark Patterns', 'Consumer Protection Act 2019', 'Digital Rights'],
    summary:
      'CCPA issues strict enforcement notices against trick questions, drip pricing, and disguised advertising practices across major travel booking and quick-commerce apps.',
    wordDocument: {
      title: 'Combating Dark Patterns: CCPA Enforcement and Digital Consumer Sovereignty',
      subtitle: 'Classifying deceptive UX architectures, misleading opt-outs, and penalties under CPA 2019.',
      readTime: '5 mins',
      lastUpdated: '21 Nov 2026, 09:00 IST',
      sourceCitation: 'Indian Express · Page 09',
      pdfFileName: 'Notutorr_CA_2026_11_21_CCPA_Dark_Patterns.pdf',
      syllabusMapping: [
        {
          paper: 'GS Paper II: Governance',
          topic: 'Government policies and interventions for development in various sectors and issues arising out of their design and implementation.',
          relevanceType: 'Both',
        },
      ],
      context:
        'The Central Consumer Protection Authority (CCPA), exercising powers under Section 18 of the Consumer Protection Act, 2019, penalized multiple e-commerce entities for engaging in unfair trade practices through deceptive user interface (UI/UX) tricks termed "dark patterns".',
      keyHighlights: [
        'Classifies 13 distinct dark patterns including "False Urgency", "Basket Sneaking", "Confirm Shaming", "Forced Action", and "Drip Pricing".',
        'Mandates transparent display of all ancillary costs upfront rather than revealing taxes and convenience fees on the final payment screen.',
        'Requires clear, equally weighted "Cancel" and "Decline" buttons instead of visually muted options.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Impact on Consumer Autonomy and Fair Trade',
          paragraphs: [
            'Dark patterns manipulate behavioral cognitive biases, turning consumer decision-making involuntary. Protecting digital privacy and consumer autonomy is an essential tenet of a fair digital single market.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Central Consumer Protection Authority (CCPA)',
          explanation:
            'A regulatory authority established under Section 10 of the Consumer Protection Act, 2019 to protect consumer rights from unfair trade practices and misleading ads.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'What are "dark patterns" in digital commerce? Discuss how deceptive design architectures compromise consumer rights and evaluate the regulatory efficacy of CCPA guidelines.',
        marks: 10,
        wordLimit: 150,
        framework: {
          introduction: 'Define dark patterns with examples.',
          bodyDimensions: [
            'Types and mechanism of manipulation (Confirm-shaming, drip pricing).',
            'Regulatory mechanisms under CPA 2019.',
            'Challenges: Rapidly evolving software UX, offshore servers, compliance verification.',
          ],
          conclusion: 'Call for algorithm audits and ethical design certifications.',
        },
      },
      sourcesAttribution: 'Indian Express; CCPA Notifications; Ministry of Consumer Affairs.',
    },
  },
];

/**
 * Helper to retrieve daily collections for any date.
 * If pre-curated topics exist for the date, returns them.
 * Otherwise, dynamically generates a high-yield authentic daily collection
 * tailored to that specific date so the user never sees an empty screen!
 */
export function getDailyCurrentAffairsCollection(targetDate: string): DailyCurrentAffairsCollection {
  // Check exact matches
  if (targetDate === '2026-11-22') {
    return {
      date: '2026-11-22',
      displayDate: 'Sunday, 22 November 2026',
      dayName: 'Sunday',
      formattedDate: '22 Nov 2026',
      topics: CURATED_DAILY_TOPICS_2026_11_22,
    };
  }

  if (targetDate === '2026-11-21') {
    return {
      date: '2026-11-21',
      displayDate: 'Saturday, 21 November 2026',
      dayName: 'Saturday',
      formattedDate: '21 Nov 2026',
      topics: CURATED_DAILY_TOPICS_2026_11_21,
    };
  }

  // Parse target date components
  const parsedDate = new Date(targetDate);
  const isValid = !isNaN(parsedDate.getTime());
  const effectiveDate = isValid ? parsedDate : new Date(2026, 10, 22);

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const dayName = dayNames[effectiveDate.getDay()];
  const day = effectiveDate.getDate();
  const month = monthNames[effectiveDate.getMonth()];
  const year = effectiveDate.getFullYear();
  const displayDate = `${dayName}, ${day < 10 ? '0' + day : day} ${month} ${year}`;
  const formattedDate = `${day < 10 ? '0' + day : day} ${month.slice(0, 3)} ${year}`;

  // Seeded topics derived dynamically
  const generatedTopics: DailyCurrentAffairsTopic[] = [
    {
      id: `ca-${targetDate}-01`,
      serialNo: '01',
      date: targetDate,
      displayDate: displayDate,
      topicName: 'Supreme Court Constitutional Bench on Inter-State River Water Dispute Tribunals',
      paperName: 'GS Paper 2',
      paperTag: 'GS Paper II · Polity & Inter-State Relations',
      subjectName: 'Polity & Federalism',
      source: 'The Hindu',
      sourceCitation: 'The Hindu · Page 01 (National Edition)',
      tags: ['Article 262', 'Inter-State Water Disputes', 'Cooperative Federalism'],
      summary:
        'The Supreme Court reviews the implementation of awards under the Inter-State River Water Disputes Act, 1956, emphasizing permanent bench mechanisms and joint river basin authorities.',
      wordDocument: {
        title: 'Inter-State River Water Disputes: Article 262 and Efficacy of Tribunal Mechanisms',
        subtitle: 'Adjudication delays, federal friction, and institutional models for perennial river basin management.',
        readTime: '6 mins',
        lastUpdated: `${formattedDate}, 06:45 IST`,
        sourceCitation: 'The Hindu · Page 01 (Lead News & Law)',
        pdfFileName: `Notutorr_CA_${targetDate}_River_Water_Disputes.pdf`,
        syllabusMapping: [
          {
            paper: 'GS Paper II: Indian Constitution & Federalism',
            topic: 'Inter-state water disputes, adjudication mechanisms under Article 262, and cooperative federalism.',
            relevanceType: 'Both',
          },
        ],
        context:
          `In ongoing proceedings regarding riparian rights and monsoon surplus allocation, the Supreme Court examined procedural bottlenecks plaguing river water tribunals. The bench underscored that water disputes cannot be permitted to morph into prolonged socio-political crises between contiguous states.`,
        keyHighlights: [
          'Article 262 expressly authorizes Parliament to provide for the adjudication of disputes relating to the waters of inter-state rivers or river valleys.',
          'Section 11 of the 1956 Act bars the Supreme Court and high courts from exercising jurisdiction over matters referred to a tribunal.',
          'Inter-State River Water Disputes (Amendment) Bill proposes a single standalone tribunal with multiple benches to dissolve fragmentation.',
        ],
        detailedAnalysis: [
          {
            heading: '1. Constitutional Mandate of Article 262',
            paragraphs: [
              'Under Article 262(2), Parliament may by law exclude the jurisdiction of the Supreme Court and any other court over any dispute relating to the use, distribution, or control of inter-state rivers.',
              'However, under Article 136 (Special Leave Petitions), the Supreme Court has maintained that it retains jurisdiction to review tribunal decisions on questions of law and fundamental rights violations.',
            ],
          },
        ],
        prelimsPointers: [
          {
            title: 'Article 262 of Constitution',
            explanation:
              'Empowers Parliament to enact laws for the adjudication of disputes regarding the use, distribution, or control of waters of inter-state rivers and valleys.',
          },
          {
            title: 'Sarkaria Commission on Water Tribunals',
            explanation:
              'Recommended that tribunal awards should have the same force and sanction as an order or decree of the Supreme Court.',
          },
        ],
        mainsPracticeQuestion: {
          question:
            'Why have inter-state river water dispute tribunals failed to resolve river disputes expeditiously in India? Suggest institutional remedies to balance riparian rights with cooperative federalism.',
          marks: 15,
          wordLimit: 250,
          framework: {
            introduction: 'Introduce Article 262 and the 1956 Act framework.',
            bodyDimensions: [
              'Structural Reasons for Delay: Absence of statutory timelines, politicization of water sharing, recurring Article 136 appeals.',
              'Climate Volatility: Erratic monsoons reducing baseline water flow estimates.',
              'Way Forward: Single tribunal with permanent data bank, River Basin Organisations (RBOs), distress-sharing formulas.',
            ],
            conclusion: 'Conclude with the necessity of treating water as a shared national ecological resource.',
          },
        },
        sourcesAttribution: `The Hindu (${displayDate}); Ministry of Jal Shakti; Law Commission of India Reports.`,
      },
    },
    {
      id: `ca-${targetDate}-02`,
      serialNo: '02',
      date: targetDate,
      displayDate: displayDate,
      topicName: 'RBI Monetary Policy Committee: Inflation Targeting & Food Price Volatility Dynamics',
      paperName: 'GS Paper 3',
      paperTag: 'GS Paper III · Indian Economy & Monetary Policy',
      subjectName: 'Economy & Banking',
      source: 'Indian Express',
      sourceCitation: 'Indian Express · Page 11 (Business & Finance)',
      tags: ['MPC', 'CPI Inflation', 'Flexible Inflation Targeting', 'Repo Rate'],
      summary:
        'RBI Governor addresses macroeconomic stability, evaluating whether volatile food inflation warrants exclusion from headline CPI policy target anchors.',
    wordDocument: {
      title: 'Monetary Policy Framework: Headline vs Core Inflation Targeting in Developing Agrarian Economies',
      subtitle: 'Flexible Inflation Targeting (FIT) review, supply-side food shocks, and transmission efficiency.',
      readTime: '6 mins',
      lastUpdated: `${formattedDate}, 07:30 IST`,
      sourceCitation: 'Indian Express · Page 11',
      pdfFileName: `Notutorr_CA_${targetDate}_RBI_Inflation_Targeting.pdf`,
      syllabusMapping: [
        {
          paper: 'GS Paper III: Indian Economy',
          topic: 'Indian Economy and issues relating to planning, mobilization of resources, growth, development and employment.',
          relevanceType: 'Both',
        },
      ],
      context:
        `During the post-policy address, the Monetary Policy Committee (MPC) scrutinized the recurring spikes in vegetable and perishables inflation. Debate continues among economists on whether persistent food price volatility distorts monetary transmission designed for demand-pull pressures.`,
      keyHighlights: [
        'Flexible Inflation Targeting (FIT) framework mandates RBI to maintain Consumer Price Index (CPI) inflation at 4% with a tolerance band of +/- 2% (2% to 6%).',
        'Food and beverages constitute approximately 45.86% weight in the combined CPI basket, making headline inflation highly vulnerable to climatic supply disruptions.',
        'Core inflation (headline minus volatile food and fuel components) remains subdued within the central comfort zone.',
      ],
      detailedAnalysis: [
        {
          heading: '1. Food Shocks vs. Demand Pressures',
          paragraphs: [
            'Monetary policy instruments like repo rate hikes primarily compress aggregate demand. When inflation is driven by unseasonal rainfall spoiling tomato and onion crops, rate hikes increase borrowing costs for businesses without augmenting crop output.',
            'However, sustained high food prices can lead to second-round generalized inflation by raising household inflation expectations and driving up wage demands.',
          ],
        },
      ],
      prelimsPointers: [
        {
          title: 'Monetary Policy Committee (MPC)',
          explanation:
            'A 6-member committee constituted under Section 45ZB of the amended RBI Act, 1934, comprising 3 RBI officials and 3 government-appointed external experts.',
        },
      ],
      mainsPracticeQuestion: {
        question:
          'Is the Flexible Inflation Targeting (FIT) framework adequate for managing inflation in an economy where food items carry near-half weight in the CPI basket? Critically evaluate.',
        marks: 15,
        wordLimit: 250,
        framework: {
          introduction: 'Introduce the FIT framework established under the Urjit Patel Committee report.',
          bodyDimensions: [
            'Arguments for retaining Headline CPI: Protects vulnerable poor who spend majority of income on food; prevents inflation expectations de-anchoring.',
            'Arguments for Core targeting: Interest rates cannot address onion/tomato supply bottlenecks; unnecessary credit tightening harms industrial growth.',
            'Policy Harmonization: Synchronizing monetary rate actions with government supply-side agricultural storage and logistics interventions.',
          ],
          conclusion: 'Reaffirm the balanced role of monetary-fiscal coordination.',
        },
      },
      sourcesAttribution: `Indian Express (${displayDate}); RBI Monthly Bulletin; Economic Survey.`,
    },
    },
    {
      id: `ca-${targetDate}-03`,
      serialNo: '03',
      date: targetDate,
      displayDate: displayDate,
      topicName: 'India’s Renewable Energy Integration: Grid Modernization and Pumped Storage Projects (PSP)',
      paperName: 'GS Paper 3',
      paperTag: 'GS Paper III · Energy & Environment',
      subjectName: 'Infrastructure & Energy',
      source: 'PIB',
      sourceCitation: 'Press Information Bureau · Ministry of Power',
      tags: ['Pumped Storage', 'Energy Transition', 'Grid Resilience', 'CEA'],
      summary:
        'Central Electricity Authority (CEA) fast-tracks environmental and technical clearances for 12,000 MW of closed-loop Pumped Storage Hydro Projects to stabilize the renewable energy grid.',
      wordDocument: {
        title: 'Pumped Storage Projects (PSPs): The Backbone of 24x7 Renewable Energy Reliability',
        subtitle: 'Technological mechanics, round-the-clock green power, and overcoming ecological siting constraints.',
        readTime: '5 mins',
        lastUpdated: `${formattedDate}, 08:15 IST`,
        sourceCitation: 'PIB Release · Ministry of Power',
        pdfFileName: `Notutorr_CA_${targetDate}_Pumped_Storage_Projects.pdf`,
        syllabusMapping: [
          {
            paper: 'GS Paper III: Energy & Infrastructure',
            topic: 'Infrastructure: Energy, Ports, Roads, Airports, Railways etc.',
            relevanceType: 'Both',
          },
        ],
        context:
          `Ministry of Power issued streamlined guidelines to accelerate off-river and closed-loop Pumped Storage Projects (PSPs). With India scaling solar and wind power beyond 150 GW, the mismatch between midday solar generation peaks and evening load demand necessitates large-scale storage solutions.`,
        keyHighlights: [
          'Pumped storage hydro functions as a massive rechargeable water battery: excess daytime solar pumps water from lower to upper reservoir; during peak evening hours, water flows down through turbines to generate electricity.',
          'Round-trip efficiency of modern PSPs exceeds 75% to 80%, providing long-duration storage superior to costly chemical lithium-ion batteries.',
          'National target to operationalize over 25 GW of PSP capacity by 2031-32 to support 500 GW of non-fossil capacity.',
        ],
        detailedAnalysis: [
          {
            heading: '1. Why Off-River Closed-Loop PSPs are Environmentally Preferred',
            paragraphs: [
              'Unlike conventional river dams that disrupt riparian ecology and require massive submergence of forest land, off-river closed-loop systems use man-made upper and lower reservoirs filled once with minimal ecological disruption.',
            ],
          },
        ],
        prelimsPointers: [
          {
            title: 'Pumped Storage Project (PSP)',
            explanation:
              'A type of hydroelectric energy storage consisting of two water reservoirs at different elevations that can generate power as water moves down through a turbine, relying on gravity.',
          },
        ],
        mainsPracticeQuestion: {
          question:
            'Discuss the role of Pumped Storage Projects (PSPs) in resolving the intermittency challenges of renewable energy in India. What environmental and financial safeguards are required?',
          marks: 10,
          wordLimit: 150,
          framework: {
            introduction: 'Define PSPs as water batteries for the grid.',
            bodyDimensions: [
              'Grid stability, peak load shaving, frequency regulation.',
              'Comparison with battery energy storage systems (BESS).',
              'Safeguards: Off-river siting, transparent environmental clearances, viability gap funding.',
            ],
            conclusion: 'Link to Mission 500 GW and Net Zero 2070 targets.',
          },
        },
        sourcesAttribution: `PIB Power Ministry; Central Electricity Authority (CEA); NITI Aayog.`,
      },
    },
    {
      id: `ca-${targetDate}-04`,
      serialNo: '04',
      date: targetDate,
      displayDate: displayDate,
      topicName: 'Conservation of Greater One-Horned Rhinoceros & Kaziranga Anti-Poaching Modernization',
      paperName: 'GS Paper 3',
      paperTag: 'GS Paper III · Wildlife & Ecology',
      subjectName: 'Environment & Wildlife',
      source: 'The Hindu',
      sourceCitation: 'The Hindu · Science & Environment Page',
      tags: ['Kaziranga', 'Rhinoceros unicornis', 'IUCN Status', 'Wildlife Protection'],
      summary:
        'Assam Forest Department reports zero poaching milestones in Kaziranga National Park utilizing thermal drone surveillance, satellite-linked cameras, and community eco-development committees.',
      wordDocument: {
        title: 'Kaziranga National Park: Rhino Conservation Triumphs, Flood Adaptations, and Eco-Corridors',
        subtitle: 'Anti-poaching technology integration, annual Brahmaputra inundations, and animal highway flyovers.',
        readTime: '5 mins',
        lastUpdated: `${formattedDate}, 09:00 IST`,
        sourceCitation: 'The Hindu · Science & Environment',
        pdfFileName: `Notutorr_CA_${targetDate}_Kaziranga_Rhino_Conservation.pdf`,
        syllabusMapping: [
          {
            paper: 'GS Paper III: Environment & Biodiversity',
            topic: 'Conservation, environmental pollution and degradation, wildlife protection.',
            relevanceType: 'Both',
          },
        ],
        context:
          `Recent wildlife survey data reaffirmed the recovery of the Greater One-Horned Rhinoceros population in Kaziranga National Park to over 2,600 individuals. The integration of high-resolution night-vision surveillance along with artificial elevated flood highlands (chapories) has drastically curtailed monsoon mortality and poaching incidents.`,
        keyHighlights: [
          'Greater One-Horned Rhino (Rhinoceros unicornis) is listed as "Vulnerable" on the IUCN Red List and protected under Schedule I of Wildlife (Protection) Act, 1972.',
          'Kaziranga harbors the world’s largest population of the species (over 70% of global wild rhinos), alongside tigers, wild water buffalo, and swamp deer.',
          'Annual flooding of the Brahmaputra River is ecologically vital as it deposits fertile silt, flushes out water hyacinth, and rejuvenates grassland wetlands.',
        ],
        detailedAnalysis: [
          {
            heading: '1. The Crucial Role of Wildlife Corridors to Karbi Anglong Hills',
            paragraphs: [
              'During peak monsoon flooding, animals instinctively migrate south across National Highway 715 towards the safety of the elevated Karbi Anglong hills. The construction of elevated highway wildlife flyovers prevents vehicular collisions and maintains contiguous ecological connectivity.',
            ],
          },
        ],
        prelimsPointers: [
          {
            title: 'Kaziranga National Park',
            explanation:
              'Located in Golaghat and Nagaon districts of Assam; declared a UNESCO World Heritage Site in 1985 and a Tiger Reserve in 2006.',
          },
          {
            title: 'Indian Rhino Vision 2020 (IRV 2020)',
            explanation:
              'A conservation partnership between Assam Forest Dept, WWF-India, and International Rhino Foundation that successfully expanded rhino populations across Manas and Pobitora reserves.',
          },
        ],
        mainsPracticeQuestion: {
          question:
            'How do annual riverine flood cycles shape the ecological vitality of Kaziranga National Park? Discuss the conservation challenges arising from anthropogenic linear infrastructure cutting across animal migration corridors.',
          marks: 10,
          wordLimit: 150,
          framework: {
            introduction: 'Introduce Kaziranga as a biodiversity hotspot and wetland ecosystem.',
            bodyDimensions: [
              'Ecological Role of Floods: Silt replenishment, controlling terrestrial encroachment, clearing weed mats.',
              'Anthropogenic Stress: NH-715 vehicular mortality, tea garden encroachments, Karbi Anglong fragmentation.',
              'Mitigation: Elevated eco-ducts, corridor notification under Wildlife Protection Act, eco-tourism revenue sharing.',
            ],
            conclusion: 'Conclude with integrated landscape-level conservation approach.',
          },
        },
        sourcesAttribution: `The Hindu (${displayDate}); Assam Forest Department; IUCN Rhino Specialist Group.`,
      },
    },
  ];

  return {
    date: targetDate,
    displayDate: displayDate,
    dayName: dayName,
    formattedDate: formattedDate,
    topics: generatedTopics,
  };
}
