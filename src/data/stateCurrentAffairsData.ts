import { DailyCurrentAffairsTopic } from '../types/currentAffairs';

export function getStateSpecificCurrentAffairsTopics(
  examId: 'APPSC_GROUP_1' | 'TGPSC_GROUP_1',
  selectedDate: string
): DailyCurrentAffairsTopic[] {
  if (examId === 'APPSC_GROUP_1') {
    return [
      {
        id: 'ca-appsc-budget-survey',
        serialNo: 'AP-01',
        date: selectedDate,
        displayDate: `Andhra Pradesh Special · ${selectedDate}`,
        topicName: 'Andhra Pradesh Socio-Economic Survey, State Budget & Polavaram Capital Outlay',
        paperName: 'APPSC Paper IV (Economy)',
        paperTag: 'Andhra Pradesh Budget & Economic Survey · AP Schemes',
        subjectName: 'Andhra Pradesh Economy',
        source: 'AP Socio-Economic Survey & I&PR',
        sourceCitation: 'Andhra Pradesh Planning Department & State Finance Portal',
        tags: ['Andhra Pradesh', 'AP Budget & Survey', 'Polavaram', 'Schemes & Budget'],
        summary:
          'Synthesis of Andhra Pradesh GSDP sectoral share, capital expenditure priorities on irrigation (Polavaram & Rayalaseema lift projects), port-led industrial corridors, and flagship welfare schemes.',
        wordDocument: {
          title: 'Andhra Pradesh Budget, Socio-Economic Survey & Flagship Welfare Integration',
          subtitle: 'Key fiscal indicators, agriculture growth drivers, and APPSC Paper IV Mains linkage',
          readTime: '6 mins',
          lastUpdated: new Date().toISOString(),
          sourceCitation: 'AP Planning & Finance Department',
          sourceEdition: 'APPSC Group I Special Edition',
          pdfFileName: 'Notutorr_APPSC_Economy_Digest.pdf',
          syllabusMapping: [
            {
              paper: 'APPSC Mains Paper IV',
              topic: 'AP Economy, Budget, Irrigation & State Welfare Policies',
              relevanceType: 'Both',
            },
          ],
          context:
            'Andhra Pradesh balances fiscal consolidation under FRBM targets with high capital allocations toward Polavaram multi-purpose project, industrial corridors (VCIC & CBIC), and human development transfers.',
          keyHighlights: [
            'Primary sector and allied activities (aquaculture, horticulture) remain major GSDP contributors in coastal districts.',
            'Port-led development linking Visakhapatnam, Krishnapatnam, and Ramayapatnam anchors export competitiveness.',
            'Welfare-to-empowerment schemes integrate direct benefit transfer with SHG Lakhpati Didi and MSME clusters.',
          ],
          detailedAnalysis: [
            {
              heading: 'Fiscal Priorities, Regional Corridors & Welfare Delivery',
              paragraphs: [
                'For APPSC Screening Paper I and Mains Paper IV, aspirants must distinguish sectoral growth percentages across Coastal Andhra and Rayalaseema along with GSDP vs Per Capita Income divergence from all-India averages.',
              ],
              bulletPoints: [
                'Track Polavaram Head Works, Right/Left Main Canal capacities, and Pattiseema stabilization milestones.',
                'Evaluate Visakhapatnam-Chennai Industrial Corridor (VCIC) nodes: Visakhapatnam, Kakinada, and Donakonda/Orvakal.',
              ],
            },
          ],
          prelimsPointers: [
            {
              title: 'APPSC Prelims Practice MCQ',
              explanation:
                'Consider the following statements regarding Andhra Pradesh river basin projects:\n1. Polavaram Project is a multi-purpose irrigation project constructed across the Krishna River.\n2. Pattiseema Lift Irrigation Scheme connects Godavari and Krishna rivers.\nWhich of the statements given above is/are correct?\n\n[A] 1 only\n[B] 2 only\n[C] Both 1 and 2\n[D] Neither 1 nor 2\n\n✓ Correct Option: [B]\nExplanation: Polavaram Dam is constructed on the Godavari River (West Godavari / Eluru–Alluri Sitharama Raju belt), whereas Pattiseema diverts surplus Godavari water to Krishna basin.',
            },
          ],
          mainsPracticeQuestion: {
            question:
              'Evaluate the role of port-led industrialization and major irrigation infrastructure in accelerating balanced regional growth across Coastal Andhra and Rayalaseema. (15 Marks, 250 Words)',
            marks: 15,
            wordLimit: 250,
            framework: {
              introduction:
                'Contextualize AP’s 974 km coastline, multi-modal industrial corridors, and irrigation deficit in Rayalaseema.',
              bodyDimensions: [
                'Maritime & Industrial Corridors (VCIC, CBIC, Major & Non-Major Ports)',
                'Irrigation Stabilization (Polavaram, Handri-Neeva, Galeru-Nagari)',
                'Fiscal Sustainability & Skill Ecosystem Alignment',
              ],
              conclusion: 'Summarize how logistics efficiency plus drought-proofing fosters resilient AP GSDP growth.',
            },
          },
          sourcesAttribution: 'Andhra Pradesh Socio-Economic Survey & Official State Releases',
        },
      },
      {
        id: 'ca-appsc-schemes-governance',
        serialNo: 'AP-02',
        date: selectedDate,
        displayDate: `Andhra Pradesh Governance · ${selectedDate}`,
        topicName: 'AP State Welfare Schemes, Local Body Decentralization & Coastal Resilience Policy',
        paperName: 'APPSC Paper III (Polity & Governance)',
        paperTag: 'AP State Government Schemes & Policies',
        subjectName: 'Andhra Pradesh Polity and Administration',
        source: 'AP I&PR & PIB Hyderabad',
        sourceCitation: 'Government of Andhra Pradesh Official Releases',
        tags: ['Andhra Pradesh', 'Schemes & Budget', 'State Policies'],
        summary:
          'Overview of AP social security, women empowerment, rural drinking water, and district governance reforms mapped to APPSC Mains Paper III and Essay.',
        wordDocument: {
          title: 'Andhra Pradesh State Governance, Schemes & Administrative Delivery',
          subtitle: 'Digital service delivery, PESA governance in Agency areas, and disaster management',
          readTime: '5 mins',
          lastUpdated: new Date().toISOString(),
          sourceCitation: 'Government of Andhra Pradesh Gazette & I&PR',
          sourceEdition: 'APPSC State Policy Edition',
          pdfFileName: 'Notutorr_APPSC_Schemes_Digest.pdf',
          syllabusMapping: [
            {
              paper: 'APPSC Mains Paper III',
              topic: 'AP Administration, Schemes & Social Empowerment',
              relevanceType: 'Both',
            },
          ],
          context:
            'Effective state-level welfare depends on transparent beneficiary verification, Panchayati Raj devolution, and coastal cyclone preparedness.',
          keyHighlights: [
            'Integration of real-time governance dashboards for agricultural input subsidies and rural infrastructure.',
            'Scheduled Areas administration under PESA Rules in Alluri Sitharama Raju and Parvathipuram Manyam districts.',
          ],
          detailedAnalysis: [
            {
              heading: 'Citizen-Centric Governance & Coastal Risk Reduction',
              paragraphs: [
                'APPSC questions regularly ask candidates to critically examine last-mile delivery bottlenecks and suggest institutional accountability reforms across district collectors and village institutions.',
              ],
            },
          ],
          prelimsPointers: [
            {
              title: 'APPSC Governance MCQ',
              explanation:
                'Which Constitutional Schedule governs Tribal Autonomous / PESA administration applicable to the Scheduled Areas of Andhra Pradesh?\n\n[A] Third Schedule\n[B] Fifth Schedule\n[C] Sixth Schedule\n[D] Ninth Schedule\n\n✓ Correct Option: [B]\nExplanation: Andhra Pradesh Scheduled Areas fall under the Fifth Schedule (Art. 244(1)) governed via PESA Act, 1996.',
            },
          ],
          mainsPracticeQuestion: {
            question:
              'Examine how decentralized rural institutions and digital grievance redressal can improve last-mile accountability in Andhra Pradesh welfare administration. (10 Marks, 150 Words)',
            marks: 10,
            wordLimit: 150,
            framework: {
              introduction: 'Mention 73rd Constitutional Amendment mandate and citizen-centric service delivery.',
              bodyDimensions: [
                'Role of Gram Sabhas, Social Audits & PESA Compliance',
                'Digital Authentication vs Exclusion Risks',
              ],
              conclusion: 'Recommend social audit institutionalization and local capacity building.',
            },
          },
          sourcesAttribution: 'AP I&PR Official Press Releases',
        },
      },
    ];
  }

  // TGPSC_GROUP_1
  return [
    {
      id: 'ca-tgpsc-budget-outlook',
      serialNo: 'TG-01',
      date: selectedDate,
      displayDate: `Telangana Special · ${selectedDate}`,
      topicName: 'Telangana Socio-Economic Outlook, State Budget & Industrial/IT Ecosystem',
      paperName: 'TGPSC Paper IV (Economy & Development)',
      paperTag: 'Telangana Budget & Socio-Economic Outlook',
      subjectName: 'Telangana Economy',
      source: 'Telangana Directorate of Economics & I&PR',
      sourceCitation: 'Government of Telangana Finance & Planning Portal',
      tags: ['Telangana', 'Telangana Budget & Outlook', 'Schemes & Budget'],
      summary:
        'Comprehensive breakdown of Telangana’s Socio-Economic Outlook, services-led GSDP growth, Life Sciences & IT corridor expansion, irrigation projects, and state fiscal indicators.',
      wordDocument: {
        title: 'Telangana Socio-Economic Outlook, Budget & Regional Growth Engines',
        subtitle: 'Essential figures, irrigation revival, and TGPSC Mains Paper IV policy synthesis',
        readTime: '6 mins',
        lastUpdated: new Date().toISOString(),
        sourceCitation: 'Telangana Directorate of Economics & Statistics',
        sourceEdition: 'TGPSC Group I Special Edition',
        pdfFileName: 'Notutorr_TGPSC_Economy_Digest.pdf',
        syllabusMapping: [
          {
            paper: 'TGPSC Mains Paper IV',
            topic: 'Economy of Telangana, State Budget & Sectoral Performance',
            relevanceType: 'Both',
          },
        ],
        context:
          'Telangana stands out nationally for high services-sector GSVA share anchored around Hyderabad’s IT, GCCs, and Genome Valley pharmaceutical clusters, alongside agrarian stabilization in rural districts.',
        keyHighlights: [
          'Services contribute over 60% of Telangana GSVA, driving strong Per Capita Income relative to national average.',
          'TS-iPASS single-window industrial clearance accelerates manufacturing, EV, and aerospace investment.',
          'Balancing revenue expenditure on welfare guarantees with sustainable debt-to-GSDP ratios remains key.',
        ],
        detailedAnalysis: [
          {
            heading: 'Balanced Growth Between Hyderabad Metropolitan Core & Rural Districts',
            paragraphs: [
              'For TGPSC Paper IV, emphasize comparative data on Agriculture vs Manufacturing vs Services and regional dispersal of investments to Tier-II hubs such as Warangal, Karimnagar, Khammam, and Nizamabad.',
            ],
          },
        ],
        prelimsPointers: [
          {
            title: 'TGPSC Prelims Practice MCQ',
            explanation:
              'Which flagship industrial policy mechanism in Telangana provides time-bound self-certification clearances for manufacturing and infrastructure units?\n\n[A] TS-SWCS\n[B] TS-iPASS\n[C] T-Hub Industrial Window\n[D] TG-GEMS\n\n✓ Correct Option: [B]\nExplanation: TS-iPASS (Telangana State Industrial Project Approval and Self-Certification System Act, 2014) mandates time-bound statutory industrial clearances.',
            },
        ],
        mainsPracticeQuestion: {
          question:
            'While Hyderabad drives Telangana’s services-led growth, examine policy interventions needed to promote balanced industrial and agro-processing diversification across all 33 districts. (10 Marks, 150 Words)',
          marks: 10,
          wordLimit: 150,
          framework: {
            introduction: 'Highlight Hyderabad’s services concentration vs regional Tier-II industrial potential.',
            bodyDimensions: [
              'Current Sectoral Skew (IT/Pharma Cluster vs Rural Value Chains)',
              'Decentralized Industrial Parks, Cold Chains & Skill Hubs in Warangal/Karimnagar/Nizamabad',
            ],
            conclusion: 'Conclude with MSME credit linkage and transport corridor decentralization.',
          },
        },
        sourcesAttribution: 'Telangana Socio-Economic Outlook & Finance Department',
      },
    },
    {
      id: 'ca-tgpsc-schemes-heritage',
      serialNo: 'TG-02',
      date: selectedDate,
      displayDate: `Telangana Schemes & Governance · ${selectedDate}`,
      topicName: 'Telangana Welfare Guarantees, Agricultural Support & Ramappa/Heritage Preservation',
      paperName: 'TGPSC Papers II, III & VI',
      paperTag: 'Telangana Schemes, Policies & Heritage',
      subjectName: 'Telangana Society, Culture & Policies',
      source: 'Telangana I&PR & PIB',
      sourceCitation: 'Government of Telangana Official Bulletins',
      tags: ['Telangana', 'Schemes & Budget', 'State Policies'],
      summary:
        'Review of Telangana state welfare initiatives, farm investment support, women empowerment, green cover initiatives, and cultural heritage conservation.',
      wordDocument: {
        title: 'Telangana State Schemes, Social Welfare & Cultural Policies',
        subtitle: 'Prelims & Mains integration for TGPSC Group I aspirants',
        readTime: '5 mins',
        lastUpdated: new Date().toISOString(),
        sourceCitation: 'Telangana State Portal & Cultural Department',
        sourceEdition: 'TGPSC State Affairs Edition',
        pdfFileName: 'Notutorr_TGPSC_Policies_Digest.pdf',
        syllabusMapping: [
          {
            paper: 'TGPSC Mains Papers II & III',
            topic: 'Telangana Welfare Policies, Social Justice & Heritage',
            relevanceType: 'Both',
          },
        ],
        context:
          'State policies across Telangana target farmer income stability, women transit & SHG finance, and preservation of Kakatiya-era and tribal heritage sites.',
        keyHighlights: [
          'UNESCO World Heritage Ramappa Temple (Rudreshwara Temple, Palampet) showcases floating-brick Kakatiya architecture.',
          'Targetted farmer investment assistance, SHG interest subvention, and rural employment guarantees.',
        ],
        detailedAnalysis: [
          {
            heading: 'Integrating Cultural Identity with Inclusive Socio-Economic Welfare',
            paragraphs: [
              'Connect Telangana Movement aspirations (water, funds, employment — Neellu, Nidhulu, Niyamakalu) directly to post-2014 public policy choices in Mains Papers III, IV, and VI.',
            ],
          },
        ],
        prelimsPointers: [
          {
            title: 'TGPSC Heritage MCQ',
            explanation:
              'Which famous Kakatiya monument in Mulugu district of Telangana was inscribed as a UNESCO World Heritage Site?\n\n[A] Thousand Pillar Temple\n[B] Ramappa (Rudreshwara) Temple\n[C] Alampur Jogulamba Temple\n[D] Bhadrachalam Temple\n\n✓ Correct Option: [B]\nExplanation: Kakatiya Rudreshwara (Ramappa) Temple in Palampet, Mulugu district, was inscribed on UNESCO’s World Heritage List in 2021.',
          },
        ],
        mainsPracticeQuestion: {
          question:
            'Discuss how post-2014 Telangana welfare and irrigation policies reflect the core socio-economic aspirations of the Telangana statehood movement. (10 Marks, 150 Words)',
          marks: 10,
          wordLimit: 150,
          framework: {
            introduction: 'Reference the foundational triad: Neellu, Nidhulu, Niyamakalu.',
            bodyDimensions: [
              'Water & Agrarian Stabilization Efforts',
              'Fiscal Autonomy, Welfare Delivery & Public Recruitment Institutionalization',
            ],
            conclusion: 'Highlight need for skill-based youth employability alongside public sector hiring.',
          },
        },
        sourcesAttribution: 'Government of Telangana I&PR Releases',
      },
    },
  ];
}
