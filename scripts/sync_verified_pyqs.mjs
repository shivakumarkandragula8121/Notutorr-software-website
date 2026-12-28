#!/usr/bin/env node
/**
 * Notutorr Verified 2015-2026 UPSC PYQ Sync Engine (Skill 13)
 * Pulls 100% verbatim official UPSC Prelims & Mains PYQs (2015-2026) from `pyqs`
 * and maps them strictly to matching chapters in `ls_pyq_questions`.
 * Zero fabrication: chapters with no matching 2015-2026 UPSC PYQ receive 0 rows.
 */
import 'dotenv/config';
import pg from 'pg';

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// High-precision domain rules per chapterId: array of [regex, weight]
const CHAPTER_RULES = {
  // ======================== INDIAN HISTORY ========================
  'ih-mod1-ch-01': [[/\b(historiography|epigraphy|numismatics|inscription|prashasti|archaeolog|james prinsep|megasthenes|fa-hien|faxian|hiuen tsang|xuanzang|al-biruni)\b/i, 3]],
  'ih-mod1-ch-02': [[/\b(palaeolithic|mesolithic|neolithic|chalcolithic|megalithic|burzahom|mehrgarh|bhimbetka|chirand|jorwe|stone age|microlith)\b/i, 4]],
  'ih-mod1-ch-03': [[/\b(harappa|harappan|indus valley|mohenjo-daro|dholavira|lothal|kalibangan|rakhigarhi|banawali|chanhudaro|kot diji|desalpur|sohgaura|great bath|dancing girl|steatite seal)\b/i, 4]],
  'ih-mod1-ch-04': [[/\b(rig\s?veda|rigvedic|vedic|upanishad|brahmana|aranyaka|sama\s?veda|yajur\s?veda|atharva\s?veda|sabha|samiti|vidatha|dasarajna|ashrama|varna|purusha sukta|satyameva jayate)\b/i, 4]],
  'ih-mod1-ch-05': [[/\b(mahajanapada|magadha|haryanka|bimbisara|ajatashatru|shishunaga|nanda|gana-sangha|vajji|avanti|kosala|alexander|achaemenid|darius)\b/i, 4]],
  'ih-mod1-ch-06': [[/\b(buddhis|buddha|bodhisattva|mahayana|hinayana|theravada|sthaviravada|mahasanghika|lokottaravada|sautrantika|sammitiya|jain|tirthankara|mahavira|anekantavada|syadvada|ajivika|charvaka|shramana|parivrajaka|stupa|vihara|chaitya|tripitaka|dipavamsa|milindapanha)\b/i, 4]],
  'ih-mod1-ch-07': [[/\b(maurya|mauryan|ashoka|ashokan|chandragupta maurya|kautilya|arthashastra|kalinga|dhamma|rock edict|pillar edict|erragudi|dhauligiri|jaugada|kalsi|sannati|barabar|pataliputra)\b/i, 4]],
  'ih-mod1-ch-08': [[/\b(post-mauryan|shunga|kanva|satavahana|kushana|kanishka|indo-greek|shaka|parthian|kharavela|gandhara|mathura|amaravati|shreni|guild|periplus|indo-roman|yavana)\b/i, 4]],
  'ih-mod1-ch-09': [[/\b(sangam|tolkappiyam|silappadikaram|manimekalai|tirukkural|ettuthokai|pattupattu|tinai|chera|pandya|muziris|poompuhar|korkai|vattakirutal|early chola)\b/i, 4]],
  'ih-mod1-ch-10': [[/\b(gupta|samudragupta|chandragupta ii|vikramaditya|kumaragupta|skandagupta|kalidasa|aryabhata|varahamihira|agrahara|vishti|forced labour|nalanda|deogarh|mehrauli|kulyavapa|dronavapa|ghantasala|kadura|chaul)\b/i, 4]],
  'ih-mod1-ch-11': [[/\b(harshavardhana|harsha|pushyabhuti|kannauj|banabhatta|harshacharita|maitraka|valabhi|gauda|shashanka|maukhari|huna)\b/i, 4]],
  'ih-mod1-ch-12': [[/\b(pallava|chalukya|pulakeshin|badami|mahabalipuram|mamallapuram|kanchipuram|narasimhavarman|mahendravarman|aihole|pattadakal|rashtrakuta|ellora|kailasa)\b/i, 4]],
  'ih-mod2-ch-01': [[/\b(tripartite struggle|pala|pratihara|chola|rajaraja|rajendra|uttaramerur|sabha|ur|nagaram|rajput|paramara|chandela|hoysala|kakatiya|yadava|early medieval)\b/i, 4]],
  'ih-mod2-ch-02': [[/\b(ghazni|ghori|tarain|delhi sultanate|mamluk|slave dynasty|qutb|iltutmish|razia|balban|iqta|chahalgani|turkish invasion)\b/i, 4]],
  'ih-mod2-ch-03': [[/\b(khalji|alauddin|tughlaq|muhammad bin tughlaq|firuz shah|diwan-i-kohi|token currency|daulatabad|market control|chengiz khan|mongol)\b/i, 4]],
  'ih-mod2-ch-04': [[/\b(sayyid|lodi|sikandar lodi|ibrahim lodi|sultanate administration|diwan-i-arz|diwan-i-insha|diwan-i-wizarat|barid|amil|pargana|shiq|sarkar|jizya|kharaj)\b/i, 4]],
  'ih-mod2-ch-05': [[/\b(vijayanagara|krishnadevaraya|harihara|bukka|hampi|amara-nayaka|nayankara|bahmani|mahmud gawan|deccan sultanate|bijapur|golconda|ahmednagar|abdur razzaq|domingo paes|fernao nuniz|niccolo conti|tallikota)\b/i, 4]],
  'ih-mod2-ch-06': [[/\b(bhakti|sufi|kabir|nanak|chaitanya|mirabai|tulsidas|surdas|ramananda|ramanuja|madhva|basavanna|virashaiva|lingayat|alvar|nayanar|chishti|suhrawardi|naqshbandi|qadiri|nizamuddin|moinuddin|khanqah|silsila|shankara|advaita)\b/i, 4]],
  'ih-mod2-ch-07': [[/\b(babur|humayun|sher shah|suri|panipat|khanwa|chausa|kannauj|grand trunk|rupaiya|patta|qabuliyat|tuzuk-i-baburi)\b/i, 4]],
  'ih-mod2-ch-08': [[/\b(akbar|mansabdari|zabti|dahsala|todar mal|sulh-i-kul|din-i-ilahi|ibadat khana|fatehpur sikri|abdul fazl|ain-i-akbari|akbarnama|bairam khan|haldighati|mahzar)\b/i, 4]],
  'ih-mod2-ch-09': [[/\b(jahangir|nur jahan|shah jahan|aurangzeb|dara shikoh|taj mahal|peacock throne|zanjir-i-adl|sir thomas roe|william hawkins|bernier|tavernier|manucci)\b/i, 4]],
  'ih-mod2-ch-10': [[/\b(mughal administration|jagirdari|zamindari|khalisa|madad-i-maash|subah|faujdar|kotwal|mir bakshi|sadr|qazi|hundi|sarraf|karkhana|banjara|mughal economy)\b/i, 4]],
  'ih-mod2-ch-11': [[/\b(indo-islamic|pietra dura|charbagh|mughal painting|miniature|tansen|amir khusrau|qawwali|persian literature|razmnama|hamzanama|padshahnama)\b/i, 4]],
  'ih-mod2-ch-12': [[/\b(maratha|shivaji|ashtapradhan|chauth|sardeshmukhi|peshwa|baji rao|ahom|lachit|paik|sikh|khalsa|guru gobind|ranjit singh|jat|suraj mal)\b/i, 4]],
  'ih-mod3-ch-01': [[/\b(decline of mughal|later mughal|18th century|nadir shah|ahmad shah abdali|third battle of panipat|awadh|bengal nawab|hyderabad nizam|mysore|haider ali|tipu sultan)\b/i, 4]],
  'ih-mod3-ch-02': [[/\b(advent of europeans|portuguese|vasco da gama|albuquerque|dutch east india|french east india|dupleix|carnatic war|english east india company|factory|surat|masulipatnam|farrukhsiyar|farman|st\.? thome)\b/i, 4]],
  'ih-mod3-ch-03': [[/\b(plassey|buxar|robert clive|dual government|subsidiary alliance|wellesley|doctrine of lapse|dalhousie|anglo-mysore|anglo-maratha|anglo-sikh|treaty of salbai|treaty of srirangapatna|treaty of bassein|treaty of amritsar|british expansion)\b/i, 4]],
  'ih-mod3-ch-04': [[/\b(regulating act|pitt's india|charter act|1773|1784|1813|1833|1853|cornwallis|civil services|indian councils act|1861|1892|1909|morley-minto|montagu-chelmsford|1919|dyarchy|government of india act 1935|ilbert bill|local self-government|ripon)\b/i, 4]],
  'ih-mod3-ch-05': [[/\b(permanent settlement|ryotwari|mahalwari|drain of wealth|dadabhai naoroji|deindustrialisation|de-industrialization|commercialisation of agriculture|indigo|famine|railways|economic impact of british|thomas munro|alexander read|holt mackenzie)\b/i, 4]],
  'ih-mod3-ch-06': [[/\b(santhal|munda|birsa|ulgulan|kol|khond|paika|velu thampi|kittur|ramos|sanyasi|fakir|indigo revolt|pabna|deccan riots|tebhaga|bardoli|ekka|moplah|mappila|kisan sabha|aituc|working class|trade union|n\.?m\.? joshi|tribal revolt|peasant movement)\b/i, 4]],
  'ih-mod3-ch-07': [[/\b(revolt of 1857|1857|sepoy mutiny|mangal pandey|rani lakshmibai|kunwar singh|nana sahib|tantia tope|begum hazrat mahal|queen's proclamation|1858)\b/i, 4]],
  'ih-mod3-ch-08': [[/\b(brahmo samaj|raja ram mohan roy|arya samaj|dayananda|prarthana samaj|satyashodhak|jyotirao phule|savitribai|vidyasagar|ramakrishna|vivekananda|theosophical|aligarh|syed ahmad khan|deoband|vahabi|narayana guru|self-respect|periyar|vaikom|temple entry|sati|widow remarriage|age of consent|rakhmabai|socio-religious reform|dharma sabha|tattvabodhini|young bengal|derozio)\b/i, 4]],
  'ih-mod3-ch-09': [[/\b(wood's despatch|macaulay|orientalist|anglicist|hunter commission|raleigh|sadler|hartog|wardha|sergeant|vernacular press act|metcalfe|licensing act|indian press|kesari|maratha|amrita bazar|hindu patriot|somprakash|modern education|fort william college|sanskrit college)\b/i, 4]],
  'ih-mod3-ch-10': [[/\b(indian national congress|1885|moderate|safety valve|a\.?o\.? hume|surendranath banerjea|gokhale|pherozeshah mehta|indian association|poona sarvajanik|madras mahajana|bombay presidency|landholders society|british indian association|east india association)\b/i, 4]],
  'ih-mod3-ch-11': [[/\b(partition of bengal|1905|swadeshi|boycott|surat split|1907|extremist|lal bal pal|tilak|bipin chandra pal|lala lajpat rai|aurobindo|ghadar|home rule|annie besant|lucknow pact|1916|anushilan|jugantar|abhinav bharat|savarkar|revolutionary)\b/i, 4]],
  'ih-mod3-ch-12': [[/\b(gandhi|champaran|kheda|ahmedabad mill|rowlatt|jallianwala|khilafat|non-cooperation|chauri chaura|swaraj party|simon commission|nehru report|lahore session|purna swaraj|civil disobedience|dandi|salt satyagraha|gandhi-irwin|round table|poona pact|communal award|harijan|bhagat singh|hsra|congress socialist|haripura|tripuri|subhas chandra bose)\b/i, 4]],
  'ih-mod3-ch-13': [[/\b(august offer|individual satyagraha|cripps mission|quit india|1942|ina|indian national army|azad hind|rajagopalachari formula|wavell plan|shimla conference|rin mutiny|cabinet mission|direct action|mountbatten|indian independence act|partition|radcliffe|1947)\b/i, 4]],
  'ih-mod3-ch-14': [[/\b(princely state|butler committee|chamber of princes|praja mandal|all india states peoples|instrument of accession|integration of princely|junagadh|hyderabad|kashmir|nationalist foreign policy|panchsheel|non-aligned)\b/i, 4]],

  // ======================== ART AND CULTURE ========================
  'ac-m1-ch-01': [[/\b(harappa|indus valley|mohenjo|dholavira|lothal|dancing girl|bearded priest|mother goddess|terracotta|prehistoric|palaeolithic|mesolithic|neolithic|chalcolithic|pottery|pgw|nbpw|ochre coloured)\b/i, 4]],
  'ac-m1-ch-02': [[/\b(mauryan|ashokan pillar|sarnath|lion capital|rampurva|lauriya|stupa|barabar|nagarjuni|didarganj yakshi|chunar sandstone|court art)\b/i, 4]],
  'ac-m1-ch-03': [[/\b(bharhut|sanchi|torana|gandhara|mathura|amaravati|vengi|bhaja|karla|kanheri|chaitya|vihara|post-mauryan|bodhisattva|greco-buddhist)\b/i, 4]],
  'ac-m1-ch-04': [[/\b(ajanta|ellora|elephanta|kailasa|udayagiri|khandagiri|bagh cave|undavalli|badami cave|junagadh|mandapeshwar|rock-cut cave|sittanavasal|barabar)\b/i, 4]],
  'ac-m1-ch-05': [[/\b(gupta temple|nagara|shikhara|garbhagriha|amalaka|kalasha|deogarh|dashavatara|bhitargaon|khajuraho|chandela|kalinga|odisha temple|konark|lingaraja|jagannath|solanki|modhera|dilwara|maru-gurjara|panchayatana)\b/i, 4]],
  'ac-m1-ch-06': [[/\b(dravida|vesara|pallava|mahabalipuram|pancha ratha|shore temple|chola|brihadisvara|gangaikondacholapuram|airavatesvara|nataraja bronze|hoysala|belur|halebidu|somanathapura|vijayanagara|hampi|vitthala|nayaka|meenakshi|gopuram|vimana|pattadakal|kakatiya|ramappa)\b/i, 4]],
  'ac-m1-ch-07': [[/\b(indo-islamic|arcuate|trabeate|qutb|alai darwaza|tughlaq|lodi|double dome|pietra dura|charbagh|humayun's tomb|taj mahal|fatehpur sikri|gol gumbaz|buland darwaza|indo-saracenic|victoria memorial|lutyens|le corbusier|colonial architecture)\b/i, 4]],
  'ac-m1-ch-08': [[/\b(edict|inscription|rock edict|pillar edict|allahabad prashasti|junagadh inscription|hatigumpha|aihole inscription|uttaramerur|coinage|numismatics|punch-marked|dinara|virakkal|hero stone|cultural cit|seven cities of delhi)\b/i, 4]],
  'ac-m2-ch-01': [[/\b(shadanga|chitrasutra|vishnudharmottara|rock painting|bhimbetka|mural|fresco|tempera|ajanta painting|padmapani|vajrapani|lepakshi|sittanavasal|armamalai|ravan chhaya|bagh mural)\b/i, 4]],
  'ac-m2-ch-02': [[/\b(miniature|pala school|apabhramsa|kalpasutra|nimatnama|mughal painting|taswir khana|akbarnama|hamzanama|tutinaama|jahangir|ustad mansur|bishandas|muraqqa|daswant|basawan)\b/i, 4]],
  'ac-m2-ch-03': [[/\b(rajasthani painting|mewar|bundi|kota|kishangarh|bani thani|marwar|pahari|basohli|kangra|deccani painting|company school|raja ravi varma|bengal school|abanindranath|nandalal bose|amrita sher-gil)\b/i, 4]],
  'ac-m2-ch-04': [[/\b(madhubani|mithila|warli|pattachitra|kalamkari|phad|kalighat|thangka|gond|pithora|kolam|rangoli|handicraft|bidri|dhokra|patola|ikat|kancheepuram|banarasi|chanderi|pashmina|channapatna|gi tag|geographical indication)\b/i, 4]],
  'ac-m3-ch-01': [[/\b(hindustani|carnatic|raga|tala|swara|shruti|thaat|dhrupad|khayal|thumri|tappa|tarana|gharana|tyagaraja|muthuswami|syama sastri|sangeet ratnakara|natyashastra|sitar|veena|tabla|mridangam|santoor|shehnai|folk music|baul|lavani|pandavani)\b/i, 4]],
  'ac-m3-ch-02': [[/\b(classical dance|bharatanatyam|kuchipudi|kathakali|mohiniyattam|odissi|manipuri|kathak|sattriya|abhinaya darpana|tandava|lasya|mudra|navarasa|sankardeva)\b/i, 4]],
  'ac-m3-ch-03': [[/\b(folk dance|chhau|garba|bihu|kalbelia|ghoomar|bhangra|rouf|theatre|koodiyattam|kutiyattam|yakshagana|jatra|bhavai|tamasha|nautanki|ramman|mudiyettu|bhand pather|puppetry|kathputli|tholu bommalata|ravanchhaya|kundhei|pavakoothu|circus)\b/i, 4]],
  'ac-m3-ch-04': [[/\b(martial art|kalaripayattu|silambam|thang-ta|mallakhamb|gatka|pari-khanda|musti yuddha|cinema|dadasaheb phalke|cinematograph|festival|hornbill|kumbh mela|ambubachi|chapchar kut|wangala|losar|bathukamma|pongal|onam|nuakhai|pushkar|sonepur)\b/i, 4]],
  'ac-m4-ch-01': [[/\b(classical language|eighth schedule|script|brahmi|kharosthi|sharada|grantha|modi|ol chiki|sanskrit literature|kalidasa|bhasa|shudraka|vishakhadatta|banabhatta|kalhana|rajatarangini|panini|patanjali|sangam literature|pali|prakrit|therigatha|mitakshara|dayabhaga|urdu|gita govinda|tomb of sand)\b/i, 4]],
  'ac-m4-ch-02': [[/\b(philosophy|darshana|samkhya|yoga|nyaya|vaisheshika|mimamsa|vedanta|advaita|vishishtadvaita|dvaita|shuddhadvaita|charvaka|lokayata|ajivika|pramana|kapila|patanjali|gautama|kanada|jaimini|badarayana|shankara|ramanuja|madhva|vallabha)\b/i, 4]],
  'ac-m4-ch-03': [[/\b(buddhism|buddha|jainism|tirthankara|mahavira|bodhisattva|sthaviravada|mahasanghika|sautrantika|bhakti|sufi|alvar|nayanar|lingayat|basavanna|kabir|nanak|chaitanya|chishti|suhrawardi|naqshbandi|zoroastrian|parsi|sikhism|judaism)\b/i, 4]],
  'ac-m4-ch-04': [[/\b(nalanda|takshashila|vikramashila|valabhi|aryabhata|brahmagupta|bhaskara|varahamihira|charaka|sushruta|ayurveda|shulbasutra|madhava|kerala school|saka era|vikram samvat|calendar|jantar mantar|megasthenes|fa-hien|hiuen tsang|al-biruni|ibn battuta|marco polo|abdur razzaq|paes|bernier|tavernier)\b/i, 4]],
  'ac-m4-ch-05': [[/\b(unesco|world heritage|intangible cultural|moidams|santiniketan|hoysala|dholavira|ramappa|maratha military|khangchendzonga|asi|archaeological survey|sahitya akademi|sangeet natak|lalit kala|ccrt|ignca|iccr|bharat ratna|jnanpith|padma|article 29|article 49|51a\(f\)|amasr)\b/i, 4]],

  // ======================== ENVIRONMENT AND ECOLOGY ========================
  'environment-and-ecology-m1-ch-01': [[/\b(ecology|ecosystem|trophic|food chain|food web|10%|ecological pyramid|niche|ecotone|edge effect|succession|lichen|mycorrhiza|mutualism|commensalism|amensalism|biomagnification|bioaccumulation|biogeochemical|nitrogen cycle|phosphorus cycle|sulphur cycle|carbon cycle|detritus|carrying capacity)\b/i, 4]],
  'environment-and-ecology-m1-ch-02': [[/\b(biome|tundra|taiga|savanna|grassland|desert|wetland|estuary|mangrove|sundarbans|bhitarkanika|pichavaram|mishti|coral reef|coral bleaching|zooxanthellae|biorock|amrit dharohar|oligotrophic|eutrophic|photic|lentic|lotic)\b/i, 4]],
  'environment-and-ecology-m1-ch-03': [[/\b(forest type|evergreen|deciduous|teak|sal|shola|montane|isfr|forest survey|forest cover|recorded forest|canopy density|national forest policy|social forestry|agroforestry|joint forest|campa|green india mission|green credit|miyawaki|bamboo|forest fire)\b/i, 4]],
  'environment-and-ecology-m1-ch-04': [[/\b(sustainable agriculture|zero tillage|mulching|zbnf|natural farming|organic farming|permaculture|hydroponics|aquaponics|sri|system of rice intensification|direct seeded rice|integrated pest|ipm|soil health card|pkvy|nmsa|pm-pranam|neem-coated|fertigation|climate-smart agriculture|millet|shree anna)\b/i, 4]],
  'environment-and-ecology-m2-ch-01': [[/\b(biodiversity|species richness|alpha|beta|gamma|biogeographic zone|hotspot|western ghats|eastern himalaya|indo-burma|sundaland|endemism|mega-diverse|rivet popper|species-area|biopiracy|bioprospecting)\b/i, 4]],
  'environment-and-ecology-m2-ch-02': [[/\b(iucn|red list|critically endangered|great indian bustard|gharial|hangul|dugong|dolphin|pygmy hog|lion-tailed macaque|sangai|rhino|red panda|olive ridley|nepenthes|pitcher plant|insectivorous|red sanders|neelakurinji|seagrass|phytoplankton|invasive alien|lantana|prosopis|parthenium|water hyacinth|senna spectabilis|orangutan|marsupial|monotreme|indian squirrel|indian elephant|wild ass|chiru|pangolin|vulture|hornbill|mahseer|golden langur|cheetah|snow leopard|amur falcon|spoon-billed|koel|civet|macaque|porpoise|otter|sloth bear)\b/i, 4]],
  'environment-and-ecology-m2-ch-03': [[/\b(protected area|national park|wildlife sanctuary|biosphere reserve|mab|conservation reserve|community reserve|eco-sensitive zone|esz|ramsar|montreux record|chilika|loktak|keoladeo|kaziranga|manas|nilgiri|agastyamala|panna|simlipal|nokrek|pachmarhi|nandadevi|sacred grove|in-situ|ex-situ|cryopreservation|corbett|kanha|bandipur|nagarhole|mudumalai|silent valley|desert national|gulf of mannar|keibul lamjao|namdapha|pakke|papikonda|sathyamangalam|wayanad)\b/i, 4]],
  'environment-and-ecology-m2-ch-04': [[/\b(project tiger|ntca|tiger reserve|m-stripes|ibca|project elephant|mike|elephant corridor|project cheetah|kuno|project lion|project snow leopard|vulture action|diclofenac|project dolphin|human-wildlife conflict|wccb|cbd|nagoya|cartagena|kunming-montreal|30x30|cites|cms|bonn convention|ipbes|gbff|aichi)\b/i, 4]],
  'environment-and-ecology-m3-ch-01': [[/\b(air pollution|pm2\.?5|pm10|smog|acid rain|fly ash|indoor air|naaqs|aqi|air quality index|ncap|caqm|grap|bs-vi|stubble burning|noise pollution|benzene|so2|nox|tropospheric ozone|black carbon|sulphur dioxide|coal-fired|thermal power)\b/i, 4]],
  'environment-and-ecology-m3-ch-02': [[/\b(water pollution|bod|cod|dissolved oxygen|eutrophication|algal bloom|arsenic|fluoride|nitrate|uranium|minamata|itai-itai|oil spill|oilzapper|bioremediation|marine pollution|ballast water|marpol|thermal pollution|radiation pollution|namami gange|jal shakti|atal bhujal|watershed|rainwater harvesting|groundwater)\b/i, 4]],
  'environment-and-ecology-m3-ch-03': [[/\b(solid waste|plastic waste|single-use plastic|epr|extended producer|microplastic|microbead|pet|e-waste|bio-medical waste|battery waste|hazardous waste|waste-to-energy|pyrolysis|gasification|biomethanation|basel convention|rotterdam convention|stockholm convention|pops|minamata convention|plastics treaty|mercury)\b/i, 4]],
  'environment-and-ecology-m3-ch-04': [[/\b(eia|environmental impact assessment|parivesh|public hearing|strategic environmental|land degradation|desertification|unccd|ldn|bonn challenge|aravalli green wall|silicosis|asbestosis|environmental health|one health|endosulfan|lead in paint)\b/i, 4]],
  'environment-and-ecology-m4-ch-01': [[/\b(greenhouse gas|ghg|global warming potential|gwp|methane|nitrous oxide|hfc|pfc|sf6|albedo|tipping point|ocean acidification|ozone depletion|dobson|cfc|polar stratospheric|vienna convention|montreal protocol|kigali amendment|radiative forcing)\b/i, 4]],
  'environment-and-ecology-m4-ch-02': [[/\b(glof|glacial lake|himalayan glacier|heatwave|wet-bulb|urban heat island|sea-level rise|coastal erosion|carbon sequestration|blue carbon|biochar|ccus|carbon capture|geo-engineering|stratospheric aerosol|cirrus cloud|ocean iron|carbon tax|cap-and-trade|carbon credit|carbon offset|cbam)\b/i, 4]],
  'environment-and-ecology-m4-ch-03': [[/\b(napcc|national solar mission|nmeee|pat scheme|bee|griha|ecbc|sapcc|panchamrit|ndc|net-zero 2070|ccts|green hydrogen|pm-kusum|fame|ethanol blending|isa|international solar alliance|cdri|global biofuels|mission life|perform, achieve)\b/i, 4]],
  'environment-and-ecology-m4-ch-04': [[/\b(unfccc|cbdr|kyoto protocol|cdm|clean development|joint implementation|paris agreement|article 6|global stocktake|redd\+|ipcc|cop26|cop27|cop28|cop29|cop30|loss and damage|ncqg|gef|global environment facility|green climate fund|gcf|adaptation fund|climate finance|climate action tracker|climate group|ep100)\b/i, 4]],
  'environment-and-ecology-m5-ch-01': [[/\b(wildlife protection act|wpa 1972|schedule i|vermin|environment protection act|epa 1986|forest conservation act|fca 1980|biological diversity act|bda 2002|forest rights act|fra 2006|crz|coastal regulation|ngt|national green tribunal|article 48a|51a\(g\)|jan vishwas|water act 1974|air act 1981|compensatory afforestation)\b/i, 4]],
  'environment-and-ecology-m5-ch-02': [[/\b(cpcb|spcb|nba|national biodiversity authority|wccb|cza|central zoo|awbi|animal welfare board|nbwl|geac|genetic engineering appraisal|national ganga|bsi|zsi|fsi|wii|bnhs|neeri|chipko|appiko|silent valley|narmada bachao|public trust doctrine|polluter pays|precautionary principle)\b/i, 4]],
  'environment-and-ecology-m5-ch-03': [[/\b(unep|iucn|wwf|traffic|birdlife|wetlands international|global tiger forum|unff|itto|international whaling|giahs|antarctic treaty|madrid protocol|arctic council|bbnj|high seas|unclos|new york declaration on forests|r2 code|forest stewardship)\b/i, 4]],
  'environment-and-ecology-m5-ch-04': [[/\b(sustainable development|brundtland|rio earth summit|agenda 21|rio\+20|mdg|sdg|green gdp|natural capital|seea|teeb|circular economy|sovereign green bond|esg|brsr|greenwashing|gandhian environmental|environmental ethics|ecological footprint)\b/i, 4]],

  // ======================== POLITY AND GOVERNANCE ========================
  'polity-and-governance-m1-ch-01': [[/\b(regulating act|charter act|government of india act|constituent assembly|drafting committee|objectives resolution|salient features|borrowed features|schedule|article 393|article 394|article 395|constitutionalism|constitutional government)\b/i, 4]],
  'polity-and-governance-m1-ch-02': [[/\b(preamble|sovereign|socialist|secular|republic|berubari|union of states|article 1|article 2|article 3|article 4|reorganisation of states|citizenship|caa|oci|single citizenship|article 368|constitutional amendment|24th amendment|100th amendment)\b/i, 4]],
  'polity-and-governance-m1-ch-03': [[/\b(fundamental right|article 12|article 13|article 14|article 15|article 16|article 17|article 18|article 19|article 20|article 21|article 22|article 23|article 24|article 25|article 26|article 29|article 30|article 32|writ|habeas corpus|mandamus|prohibition|certiorari|quo-warranto|right to privacy|puttaswamy|maneka gandhi|due process|procedure established|preventive detention|right to property|300a|ews|103rd amendment|untouchability|freedom of speech|liberty)\b/i, 4]],
  'polity-and-governance-m1-ch-04': [[/\b(directive principle|dpsp|article 36|article 37|article 38|article 39|article 40|article 43|article 44|uniform civil code|article 48|article 50|article 51|fundamental dut|51a|swaran singh|verma committee|basic structure|kesavananda|minerva mills|golaknath|ninth schedule|i\.?r\.? coelho|welfare state)\b/i, 4]],
  'polity-and-governance-m2-ch-01': [[/\b(parliamentary system|presidential system|federalism|federal feature|quasi-federal|centre-state|seventh schedule|union list|state list|concurrent list|residuary|article 249|article 256|article 262|inter-state water|article 263|inter-state council|zonal council|sarkaria|punchhi|gst council|279a|fiscal federalism|cooperative federalism)\b/i, 4]],
  'polity-and-governance-m2-ch-02': [[/\b(emergency|article 352|article 355|article 356|president's rule|article 358|article 359|article 360|financial emergency|44th amendment|s\.?r\.? bommai|article 370|article 371|special provision)\b/i, 4]],
  'polity-and-governance-m2-ch-03': [[/\b(president of india|presidential election|electoral college|impeachment|article 61|veto|ordinance|article 123|pardoning|article 72|vice-president|prime minister|council of ministers|article 74|article 75|91st amendment|collective responsibility|cabinet committee|kitchen cabinet)\b/i, 4]],
  'polity-and-governance-m2-ch-04': [[/\b(governor|article 153|article 161|article 163|article 200|article 201|article 213|chief minister|state council of ministers|union territor|article 239aa|delhi|lieutenant governor|fifth schedule|sixth schedule|tribal area|scheduled area|autonomous district council|tribes advisory)\b/i, 4]],
  'polity-and-governance-m3-ch-01': [[/\b(parliament|lok sabha|rajya sabha|speaker|deputy speaker|money bill|article 110|finance bill|financial bill|joint sitting|article 108|budget|article 112|consolidated fund|contingency fund|public account|cut motion|no-confidence|adjournment|prorogation|dissolution|lapsing|parliamentary privilege|article 105|parliamentary committee|public accounts committee|estimates committee|drsc|state legislature|legislative council|vidhan parishad|106th amendment|women's reservation|zero hour|question hour)\b/i, 4]],
  'polity-and-governance-m3-ch-02': [[/\b(supreme court|high court|collegium|njac|impeachment of judge|judges enquiry|article 124|article 129|article 131|article 136|article 142|article 143|article 226|judicial review|judicial activism|judicial restraint|pil|public interest litigation|contempt of court|curative petition|tribunal|323a|323b|l\.? chandra kumar|subordinate court|nalsa|lok adalat|gram nyayalaya|family court|bar council)\b/i, 4]],
  'polity-and-governance-m3-ch-03': [[/\b(panchayati raj|73rd amendment|gram sabha|11th schedule|pesa|balwant rai|ashok mehta|l\.?m\.? singhvi|state finance commission|state election commission|municipality|74th amendment|12th schedule|district planning committee|metropolitan planning|cantonment board|urban local|co-operative societ|97th amendment|part ixb|rajendra shah)\b/i, 4]],
  'polity-and-governance-m3-ch-04': [[/\b(election|rpa 1950|rpa 1951|representation of the people|delimitation|anti-defection|tenth schedule|52nd amendment|kihoto hollohan|electoral bond|vvpat|evm|nota|one nation one election|political party|national party|regional party|official language|eighth schedule|article 311|all india service|sovereign immunity|british constitution|american constitution|french constitution|comparison of.*constitution)\b/i, 4]],
  'polity-and-governance-m4-ch-01': [[/\b(election commission|article 324|chief election commissioner|upsc|spsc|article 315|finance commission|article 280|15th finance|16th finance|cag|comptroller and auditor general|article 148|gst council)\b/i, 4]],
  'polity-and-governance-m4-ch-02': [[/\b(ncsc|ncst|ncbc|article 338|338a|338b|102nd amendment|105th amendment|sub-classification|linguistic minorities|article 350b|attorney general|article 76|solicitor general|advocate general|article 165)\b/i, 4]],
  'polity-and-governance-m4-ch-03': [[/\b(nhrc|shrc|human rights commission|cic|central information commission|cvc|central vigilance|cbi|central bureau of investigation|dspe|lokpal|lokayukta|nia|national investigation agency|ndma|disaster management authority|whistleblower)\b/i, 4]],
  'polity-and-governance-m4-ch-04': [[/\b(niti aayog|planning commission|quasi-judicial|natural justice|sebi|trai|cci|competition commission|irdai|pfrda|fsdc|nclt|nclat|tdsat|law commission|national commission for women|ncpcr|regulatory bod)\b/i, 4]],
  'polity-and-governance-m5-ch-01': [[/\b(good governance|citizen'?s? charter|sevottam|citizen-centric|cpgrams|pragati|right to public service|social capital|minimum government|participatory governance|2nd arc)\b/i, 4]],
  'polity-and-governance-m5-ch-02': [[/\b(right to information|rti act|section 4|section 8|official secrets|social audit|jan sunwai|whistleblower|transparency|accountability|grievance redressal)\b/i, 4]],
  'polity-and-governance-m5-ch-03': [[/\b(e-governance|digital public infrastructure|dpi|india stack|aadhaar|upi|digilocker|umang|bhoomi|e-biz|gem|jam trinity|dbt|direct benefit transfer|it act|66a|69a|dpdp|data protection|digital divide|e-kranti|digital india)\b/i, 4]],
  'polity-and-governance-m5-ch-04': [[/\b(civil service|bureaucracy|lateral entry|mission karmayogi|security of tenure|hota committee|police reform|prakash singh|ethics in governance|nolan|prevention of corruption|code of conduct|code of ethics|generalist|specialist)\b/i, 4]],
  'polity-and-governance-m6-ch-01': [[/\b(ngo|non-governmental|self-help group|shg|microfinance|nabard|nrlm|lakhpati didi|kudumbashree|sewa|fcra|csr|corporate social responsibility|civil society|4p|mgnrega|aspirational district)\b/i, 4]],
  'polity-and-governance-m6-ch-02': [[/\b(vulnerable section|women|children|posh|pocso|juvenile justice|pm poshan|mid-day meal|icds|sc\/st|atrocities act|manual scavenging|pvgt|pv-janman|pm-janman|sachar|minority|rpwd|disabilit|senior citizen|transgender|gender budgeting|welfare scheme)\b/i, 4]],
  'polity-and-governance-m6-ch-03': [[/\b(central secretariat|cabinet secretariat|pmo|chief secretary|state secretariat|directorate|district collector|district magistrate|financial administration|outcome budget|zero-based|frbm|pfms|control over administration)\b/i, 4]],
  'polity-and-governance-m6-ch-04': [[/\b(separation of powers|checks and balances|judicial overreach|delegated legislation|mplads|pressure group|corporate governance|kotak committee|independent director|public sector reform|disinvestment|public service delivery)\b/i, 4]],

  // ======================== PHYSICAL & WORLD GEOGRAPHY ========================
  'physical-geography-m1-ch-01': [[/\b(plate tectonic|continental drift|wegener|seafloor spreading|earthquake|seismic|p-wave|s-wave|shadow zone|volcan|vulcanism|ring of fire|caldera|batholith|laccolith|fold mountain|block mountain|rift valley|lithosphere|asthenosphere|moho|gutenberg|tsunami|rock cycle|igneous|metamorphic|sedimentary|magma|lava|hot spring|geyser|subduction|mid-oceanic ridge)\b/i, 4]],
  'physical-geography-m1-ch-02': [[/\b(weathering|exfoliation|mass movement|landslide|solifluction|fluvial|meander|ox-bow|oxbow|waterfall|gorge|canyon|alluvial fan|floodplain|levee|delta|braided|peneplain|groundwater|aquifer|artesian|water table|soil erosion|gully erosion|badland)\b/i, 4]],
  'physical-geography-m1-ch-03': [[/\b(glacier|glacial|cirque|ar[eê]te|horn|moraine|drumlin|esker|fjord|fiord|u-shaped valley|hanging valley|glacial lake|glof|permafrost|barchan|seif|loess|yardang|zeugen|inselberg|playa|mushroom rock|karst|limestone|stalactite|stalagmite|sinkhole|dolines|polje|coastal landform|sea stack|sea arch|spit|tombolo|lagoon|ria coast|dalmatian coast)\b/i, 4]],
  'physical-geography-m1-ch-04': [[/\b(continental shelf|continental slope|abyssal plain|ocean trench|mariana trench|seamount|guyot|submarine canyon|thermocline|halocline|pycnocline|ocean salinity|ocean temperature|dead sea|lake van|lake baikal|lake victoria|aral sea|tanganyika|great lakes|caspian|ocean bottom relief)\b/i, 4]],
  'physical-geography-m1-ch-05': [[/\b(ocean current|gulf stream|north atlantic drift|kuroshio|oyashio|labrador current|canary current|benguela|peru current|humboldt|agulhas|somali current|amoc|thermohaline|sargasso sea|gyre|upwelling|spring tide|neap tide|tidal bore|bay of fundy|coral reef|coral bleaching|zooxanthellae|atoll|fringing reef|barrier reef|great barrier reef)\b/i, 4]],
  'physical-geography-m1-ch-06': [[/\b(unclos|exclusive economic zone|eez|territorial sea|contiguous zone|high seas|bbnj|polymetallic nodule|manganese nodule|polymetallic sulphide|cobalt crust|gas hydrate|methane hydrate|clathrate|otec|deep ocean mission|samudrayaan|matsya 6000|international seabed authority|blue economy|marine resource|south china sea|spratly|paracel|fishing ground|grand banks|dogger bank)\b/i, 4]],
  'physical-geography-m1-ch-07': [[/\b(latitude|longitude|prime meridian|international date line|time zone|solstice|equinox|perihelion|aphelion|axial tilt|circle of illumination|troposphere|stratosphere|mesosphere|thermosphere|ionosphere|exosphere|tropopause|ozone layer|aurora|insolation|albedo|heat budget|terrestrial radiation|temperature inversion|isotherm|urban heat island|lapse rate)\b/i, 4]],
  'physical-geography-m1-ch-08': [[/\b(pressure belt|itcz|doldrums|horse latitude|coriolis|geostrophic|hadley cell|ferrel cell|polar cell|trade wind|westerlies|roaring forties|chinook|foehn|mistral|bora|sirocco|harmattan|santa ana|loo wind|relative humidity|dew point|adiabatic|condensation|dew|frost|fog|smog|cirrus|cumulus|cumulonimbus|nimbostratus|orographic rain|rain shadow|convectional rain|cloudburst|cloud seeding)\b/i, 4]],
  'physical-geography-m1-ch-09': [[/\b(jet stream|rossby wave|polar vortex|western disturbance|tropical easterly jet|air mass|warm front|cold front|occluded front|tropical cyclone|temperate cyclone|extra-tropical cyclone|extratropical|eyewall|hurricane|typhoon|tornado|fujiwhara|bomb cyclone|el ni[nñ]o|la ni[nñ]a|enso|walker circulation|indian ocean dipole|iod|madden-julian|mjo|arabian sea cyclone|bay of bengal cyclone)\b/i, 4]],
  'physical-geography-m1-ch-10': [[/\b(k[oö]ppen|equatorial climate|selvas|savanna|sudan climate|mediterranean climate|chaparral|maquis|steppe|prairie|pampas|veld|downs|china type|british type|taiga|boreal forest|coniferous forest|siberian climate|laurentian|tundra|permafrost|climatic region|world climate|desert vegetation|xerophyte|lumbering|viticulture)\b/i, 4]],
  'physical-geography-m1-ch-11': [[/\b(andes|rockies|alps|caucasus|ural|atlas mountain|drakensberg|kilimanjaro|tibetan plateau|patagonia|sahara|atacama|namib|kalahari|gobi|taklamakan|rub'? al khali|nile river|congo river|amazon river|danube|rhine|volga|yangtze|mekong|tigris|euphrates|murray-darling|caspian sea|black sea|red sea|mediterranean sea|persian gulf|baltic sea|strait of hormuz|bab-el-mandeb|strait of malacca|gibraltar|bosphorus|dardanelles|bering strait|suez canal|panama canal|kiel canal|levant|golan heights|sinai|horn of africa|sahel)\b/i, 4]],
  'physical-geography-m1-ch-12': [[/\b(iron ore|pilbara|mesabi|bauxite|copperbelt|katanga|lithium triangle|lithium|cobalt|rare earth|uranium|kazakhstan|athabasca|ruhr|appalachian|permian basin|shale gas|north sea oil|opec|industrial location|weber|footloose|iron and steel industry|cotton textile|petrochemical|semiconductor|silicon valley|industrial region|critical mineral|green hydrogen|solar belt|geothermal)\b/i, 4]],

  // ======================== INDIAN GEOGRAPHY ========================
  'indian-geography-m1-ch-01': [[/\b(tropic of cancer|standard meridian|82\.5|ist|indian standard time|radcliffe|mcmahon|lac|sir creek|durand line|palk strait|indira point|indira col|kibithu|guhar moti|dharwar|cuddapah|vindhyan|gondwana rock|deccan trap|archaean|rock system of india|land border|coastline of india|maritime border)\b/i, 4]],
  'indian-geography-m1-ch-02': [[/\b(himalaya|karakoram|ladakh range|zaskar|pir panjal|dhauladhar|shiwalik|purvanchal|patkai|naga hills|mizo hills|karewa|saffron|dun|duar|siachen|zoji la|banihal|rohtang|shipki la|lipulekh|nathu la|jelep la|sela pass|bomdi la|bhabar|terai|bhangar|khadar|doab|northern plains|indo-gangetic|kanchenjunga|nanda devi|namcha barwa|nanga parbat)\b/i, 4]],
  'indian-geography-m1-ch-03': [[/\b(peninsular plateau|aravalli|malwa plateau|bundelkhand|vindhya|satpura|chotanagpur|deccan plateau|western ghats|sahyadri|eastern ghats|nilgiri|anaimalai|anamudi|doda betta|cardamom hills|mahendragiri|thal ghat|bhor ghat|pal ghat|palakkad|meghalaya plateau|garo|khasi|jaintia|malda gap|thar desert|konkan|malabar|coromandel|northern circars|utkal|kayal|vembanad|andaman|nicobar|barren island|narcondam|ten degree|10 degree|lakshadweep|minicoy|eight degree|nine degree|duncan passage)\b/i, 4]],
  'indian-geography-m1-ch-04': [[/\b(indus river|jhelum|chenab|ravi river|beas river|sutlej|satluj|indus waters treaty|wular lake|ganga river|bhagirathi|alaknanda|panch prayag|devprayag|rudraprayag|yamuna|chambal|betwa|ken river|ramganga|gomti|ghaghara|gandak|kosi|son river|damodar|hooghly|farakka|brahmaputra|tsangpo|siang|dihang|subansiri|kameng|manas river|teesta|lohit|majuli|barak river|himalayan river)\b/i, 4]],
  'indian-geography-m1-ch-05': [[/\b(peninsular river|mahanadi|hirakud|godavari|indravati|pranhita|manjira|wainganga|krishna river|tungabhadra|bhima|koyna|kaveri|cauvery|kabini|bhavani|narmada|tapi|tapti|mahi river|sabarmati|luni river|periyar|sharavathi|mandovi|zuari|subarnarekha|brahmani|pennar|vaigai|chilika|pulicat|kolleru|lonar|sambhar|loktak|interlinking of rivers|ken-betwa|river water dispute|groundwater|rainwater harvesting|atal bhujal|johad|khadin|bamboo drip)\b/i, 4]],
  'indian-geography-m1-ch-06': [[/\b(indian monsoon|southwest monsoon|south-west monsoon|northeast monsoon|retreating monsoon|burst of monsoon|break in monsoon|monsoon trough|tibetan plateau|tropical easterly jet|mascarene high|somali jet|western disturbance|mango shower|blossom shower|kalbaisakhi|nor'?wester|october heat|mawsynram|cherrapunji|tamil nadu winter rain|coromandel.*rain|k[oö]ppen.*india|amw|cwg|bshw|cloudburst|urban flood)\b/i, 4]],
  'indian-geography-m1-ch-07': [[/\b(natural vegetation of india|tropical evergreen|moist deciduous|dry deciduous|teak|sal|shola forest|thorn forest|mangrove|sundarbans|bhitarkanika|pichavaram|coringa|mishti|isfr|forest cover|alluvial soil|black soil|regur|self-ploughing|red soil|laterite soil|leaching|arid soil|saline soil|usara|kallar|gypsum|peaty soil|kari soil|soil erosion|gully erosion|chambal ravine|soil health card|aravalli green wall)\b/i, 4]],
  'indian-geography-m1-ch-08': [[/\b(indian agriculture|cropping pattern|cropping intensity|kharif|rabi|zaid|aus|aman|boro|rice cultivation|direct seeded rice|wheat cultivation|millet|shree anna|jowar|bajra|ragi|pulses|sugarcane|cotton cultivation|bt cotton|jute|tea cultivation|coffee cultivation|baba budan|rubber cultivation|oil palm|nmeo-op|agro-climatic|green revolution|evergreen revolution|dryland farming|zero budget natural farming|zbnf|organic farming|sikkim|micro-irrigation|pmksy|drip irrigation|jhum|podu|shifting cultivation)\b/i, 4]],
  'indian-geography-m1-ch-09': [[/\b(mineral belt|chotanagpur.*mineral|bailadila|kudremukh|mayurbhanj|singhbhum|keonjhar|balaghat|kalahandi|panchpatmali|khetri|malanjkhand|sukinda|zawar|kolar|nellore.*mica|koderma|panna.*diamond|reasi.*lithium|monazite|jaduguda|tummalapalle|thorium|gondwana coal|jharia|raniganj|talcher|korba|singrauli|singareni|neyveli lignite|digboi|ankleshwar|mumbai high|bombay high|kg basin|barmer|tarapur|kalpakkam|kudankulam|kakrapar|kaiga|rawatbhata|narora|bhadla|pavagada|puga valley|manikaran|mmdr|national critical mineral)\b/i, 4]],
  'indian-geography-m1-ch-10': [[/\b(iron and steel.*india|tisco|jamshedpur|rourkela|bhilai|durgapur|bokaro|visakhapatnam steel|vijayanagar|salem steel|cotton textile.*india|mumbai.*cotton|ahmedabad.*textile|coimbatore|jute.*hooghly|sugar industry.*south|peninsular.*sugar|aluminium.*india|korba|renukoot|hirakud|hvj.*fertilizer|jamnagar|pharmaceutical.*hyderabad|semiconductor.*dholera|sanand|industrial region of india|mumbai-pune|hugli industrial|bengaluru-tamil nadu|dmic|cbic|vcic|pm mitra|pli scheme|freight equalization)\b/i, 4]],
  'indian-geography-m1-ch-11': [[/\b(golden quadrilateral|north-south.*corridor|east-west.*corridor|nh 44|nh 27|bharatmala|atal tunnel|sela tunnel|zoji la tunnel|umling la|konkan railway|dedicated freight corridor|edfc|wdfc|chenab bridge|usbrl|mahsr|bullet train|national waterway|nw-1|nw-2|nw-3|nw-4|nw-5|iwai|major port|kandla|deendayal|jnpt|nhava sheva|mormugao|new mangalore|kochi port|haldia|paradip|visakhapatnam port|ennore|kamarajar|tuticorin|vizhinjam|vadhavan|sagarmala|hvj pipeline|urja ganga|udan|bharatnet|pm gati shakti|imec|instc|kaladan)\b/i, 4]],
  'indian-geography-m1-ch-12': [[/\b(census 2011|nfhs-5|population density.*india|year of great divide|1921.*population|demographic dividend|total fertility rate|tfr|sex ratio|scheduled tribe|pvgt|pm-janman|gond|bhil|santhal|toda|jarawa|shompen|internal migration|feminization of agriculture|rural settlement|clustered settlement|hamleted|dispersed settlement|census town|urbanization.*india|smart cities|amrut|seismic zone|zone v|joshimath|wayanad.*landslide|south lhonak|glof|rashtriya barh|drought prone|ndma|cyclone.*odisha)\b/i, 4]],

  // ======================== INDIAN ECONOMY ========================
  'economy-m1-ch-01': [[/\b(national income|gdp|gnp|ndp|nnp|gva|gross value added|gdp deflator|nominal gdp|real gdp|potential gdp|green gdp|icor|capital-output|opportunity cost|production possibility|giffen good|veblen good|inferior good|normal good|public good|elasticity of demand|monopoly|oligopoly|monopsony|circular flow|paradox of thrift|investment multiplier|purchasing power parity|base year 2011)\b/i, 4]],
  'economy-m1-ch-02': [[/\b(inclusive growth|economic development|human development index|hdi|ihdi|gender inequality index|gini coefficient|lorenz curve|kuznets curve|palma ratio|multidimensional poverty|mpi|gross national happiness|world happiness|backwash effect|spread effect|capability approach|k-shaped recovery|trickle-down|jobless growth)\b/i, 4]],
  'economy-m1-ch-03': [[/\b(eve of independence|colonial economy|mixed economy|industrial policy resolution|ipr 1956|ipr 1948|import substitution|license raj|prime mover|sectoral composition|services leapfrog|hindu rate of growth|middle-income trap|india.*china.*pakistan)\b/i, 4]],
  'economy-m1-ch-04': [[/\b(five-year plan|five year plan|planning commission|niti aayog|national development council|ndc|mahalanobis|harrod-domar|rolling plan|indicative planning|imperative planning|bombay plan|gandhian plan|people's plan|sarvodaya plan|aspirational district|atal innovation mission|gadgil formula|viksit bharat)\b/i, 4]],
  'economy-m1-ch-05': [[/\b(1991.*reform|lpg reform|new economic policy 1991|liberalisation|privatisation|globalisation|disinvestment|strategic sale|dipam|maharatna|navratna|miniratna|washington consensus|structural adjustment|new pse policy|jan vishwas|factor market reform)\b/i, 4]],
  'economy-m1-ch-06': [[/\b(inflation|cpi|consumer price index|wpi|wholesale price index|iip|index of industrial production|eight core industries|core inflation|headline inflation|stagflation|skewflation|deflation|disinflation|reflation|phillips curve|inflation targeting|base effect|inflation tax|business cycle|recession|demand-pull|cost-push)\b/i, 4]],
  'economy-m1-ch-07': [[/\b(land reform|tenancy reform|land ceiling|svamitva|ulpin|dilrmp|cropping pattern|crop diversification|irrigation|pmksy|micro-irrigation|drip irrigation|e-technology.*farmer|agristack|kisan drone|kisan credit card|kcc|pmfby|fasal bima|animal rearing|livestock|dairy|operation flood|white revolution|rashtriya gokul|pmmsy|fisheries|natural farming|zbnf|ashok dalwai)\b/i, 4]],
  'economy-m1-ch-08': [[/\b(minimum support price|msp|cacp|a2\+fl|fair and remunerative price|frp|pm-aasha|farm subsid|fertilizer subsid|nutrient-based subsidy|food corporation of india|fci|buffer stock|public distribution system|pds|nfsa|national food security|onorc|one nation one ration|shanta kumar|apmc|e-nam|fpo|farmer producer|warehouse receipt|food processing|mega food park|sampada|pmfme|operation greens|cold chain)\b/i, 4]],
  'economy-m1-ch-09': [[/\b(msme|udyam|treds|make in india|pli scheme|production linked incentive|start-up india|ease of doing business|infrastructure|discom|uday|rdss|national infrastructure pipeline|nip|national monetisation pipeline|nmp|nabfid|niif|invit|investment model|public-private partnership|ppp|bot|boot|ham|hybrid annuity|epc|toll-operate-transfer|viability gap funding|vgf|kelkar committee|pm gati shakti|national logistics policy)\b/i, 4]],
  'economy-m1-ch-10': [[/\b(services sector|it-bpm|global capability centre|gcc|digital public infrastructure|dpi|india stack|ondc|fintech|tourism|medical value travel|champion services|pmi services|gats|mode 1|mode 4|services export|in-space|rera)\b/i, 4]],
  'economy-m1-ch-11': [[/\b(money market|call money|notice money|treasury bill|t-bill|cash management bill|cmb|ways and means advances|wma|commercial paper|certificate of deposit|tri-party repo|treps|fsdc|financial stability and development council|ccil|npci|rtgs|neft|imps|retail direct|chit fund|unregulated deposit)\b/i, 4]],
  'economy-m1-ch-12': [[/\b(reserve bank of india|rbi|monetary policy|mpc|monetary policy committee|repo rate|reverse repo|standing deposit facility|sdf|marginal standing facility|msf|bank rate|crr|cash reserve ratio|slr|statutory liquidity ratio|open market operation|omo|market stabilisation scheme|mss|ltro|operation twist|money supply|m0|m1|m3|money multiplier|high-powered money|liquidity trap|mclr|eblr|cbdc|e-rupee|priority sector lending|psl|ridf|small finance bank|payments bank|nbfc|nabard|sidbi|npa|non-performing asset|twin balance sheet|sarfaesi|ibc|insolvency and bankruptcy|narcl|bad bank|pca|prompt corrective action|basel iii|capital adequacy|d-sib|dicgc|pmjdy|mudra|upi|financial inclusion)\b/i, 4]],
  'economy-m1-ch-13': [[/\b(insurance|irdai|lic|reinsurance|gic re|malhotra committee|insurance penetration|insurance density|bima sugam|bima vistaar|bima vahak|surety bond|parametric insurance|pmjjby|pmsby|esic|ecgc|pension|pfrda|epfo|national pension system|nps|atal pension yojana|apy|pm-sym|old pension scheme|ops|unified pension scheme|ups)\b/i, 4]],
  'economy-m1-ch-14': [[/\b(capital market|sebi|stock exchange|bse|nse|sensex|nifty|ipo|fpo|rights issue|offer for sale|qip|angel investor|venture capital|demat|nsdl|cdsl|t\+1|social stock exchange|equity share|debenture|bond yield|yield curve|g-sec|government securities|state development loan|sovereign green bond|sovereign gold bond|masala bond|zero-coupon bond|municipal bond|electoral bond|mutual fund|etf|reit|alternative investment fund|aif|derivative|futures|options|adr|gdr|participatory note|p-note|credit rating|gift city|ifsca)\b/i, 4]],
  'economy-m1-ch-15': [[/\b(balance of payments|bop|current account|capital account|current account deficit|cad|twin deficit|balance of trade|invisibles|remittance|exchange rate|managed float|devaluation|depreciation|appreciation|marshall-lerner|j-curve|neer|reer|rupee convertibility|tarapore committee|foreign exchange reserve|forex reserve|foreign currency asset|reserve tranche|fera|fema|external debt|vostro|internationalisation of rupee|fdi|foreign direct investment|fpi|foreign portfolio investment|ecb|external commercial borrowing|nri deposit|round-tripping|foreign trade policy|rodtep|sez|baba kalyani)\b/i, 4]],
  'economy-m1-ch-16': [[/\b(imf|international monetary fund|special drawing rights|sdr|imf quota|world bank|ibrd|ida|ifc|miga|icsid|world economic outlook|adb|asian development bank|aiib|new development bank|ndb|brics bank|wto|world trade organization|mfn|most-favoured-nation|agreement on agriculture|amber box|blue box|green box|de minimis|peace clause|public stockholding|trips|trims|compulsory licensing|trade facilitation agreement|appellate body|regional trade agreement|pta|fta|customs union|common market|cepa|ceca|rcep|efta|ipef)\b/i, 4]],
  'economy-m1-ch-17': [[/\b(direct tax|indirect tax|ad valorem|progressive tax|regressive tax|tax buoyancy|tax elasticity|laffer curve|tax-to-gdp|cess|surcharge|income tax|corporate tax|mat|minimum alternate tax|capital gains tax|angel tax|gaar|dtaa|beps|global minimum tax|pillar two|equalisation levy|windfall tax|tobin tax|pigouvian tax|gst|goods and services tax|101st amendment|gst council|279a|input tax credit|cascading|inverted duty|e-way bill|fiscal federalism|finance commission|15th finance|16th finance|divisible pool)\b/i, 4]],
  'economy-m1-ch-18': [[/\b(union budget|annual financial statement|article 112|consolidated fund|public account|contingency fund|revenue receipt|capital receipt|revenue expenditure|capital expenditure|capex|revenue deficit|effective revenue deficit|fiscal deficit|primary deficit|monetized deficit|fiscal policy|counter-cyclical|crowding out|crowding in|fiscal drag|ricardian equivalence|frbm|n\.?k\.? singh committee|escape clause|off-budget|public debt|zero-based budgeting|outcome budget|gender budget|vote on account|interim budget)\b/i, 4]],
  'economy-m1-ch-19': [[/\b(sustainable development|sdg|green economy|circular economy|natural capital|seea|environmental kuznets|carbon pricing|carbon tax|cap-and-trade|carbon credit|ccts|green credit programme|cbam|carbon border adjustment|climate finance|cbdr|ncqg|loss and damage|green climate fund|gcf|blended finance|debt-for-nature|brsr|esg|greenwashing|panchamrit|net-zero 2070|green hydrogen|just transition)\b/i, 4]],
  'economy-m1-ch-20': [[/\b(poverty line|head count ratio|alagh committee|lakdawala|tendulkar committee|rangarajan committee|hces|universal basic income|ubi|unemployment|disguised unemployment|structural unemployment|frictional unemployment|plfs|periodic labour force|usual status|lfpr|female labour|informalisation|labour code|e-shram|gig economy|gig worker|mgnrega|skill india|human capital|demographic dividend|nep 2020|ayushman bharat|out-of-pocket|black money|pmla|benami|care economy|consumer protection act|copra|ccpa)\b/i, 4]],

  // ======================== WORLD HISTORY ========================
  'world-history-m1-ch-01': [[/\b(feudalism|renaissance|reformation|enlightenment|seven years'? war|westphalia|mercantilism)\b/i, 4]],
  'world-history-m1-ch-02': [[/\b(american revolution|american war of independence|american civil war|lincoln|boston tea party|1776)\b/i, 4]],
  'world-history-m1-ch-03': [[/\b(french revolution|napoleon|napoleonic|congress of vienna|metternich|1789|bastille|rise of nationalism)\b/i, 5]],
  'world-history-m1-ch-04': [[/\b(unification of italy|unification of germany|bismarck|cavour|garibaldi|mazzini|risorgimento|zollverein)\b/i, 4]],
  'world-history-m1-ch-05': [[/\b(industrial revolution|industrialization|industrialisation|introduction of railways|handicrafts and cottage industries|factory system|steam engine)\b/i, 5]],
  'world-history-m1-ch-06': [[/\b(scramble for africa|new imperialism|berlin conference|opium war|meiji restoration|imperialist japan|colonialism in)\b/i, 4]],
  'world-history-m1-ch-07': [[/\b(first world war|world war i|wwi|treaty of versailles|league of nations|balance of power|wilson'?s 14 points|sarajevo)\b/i, 5]],
  'world-history-m1-ch-08': [[/\b(great depression|new deal|appeasement|munich agreement|locarno|dawes plan|inter-war|between the two world wars)\b/i, 5]],
  'world-history-m1-ch-09': [[/\b(second world war|world war ii|wwii|two world wars|germany be held responsible|operation barbarossa|pearl harbor|stalingrad|d-day|hiroshima)\b/i, 5]],
  'world-history-m1-ch-10': [[/\b(russian revolution|bolshevik|lenin|stalin|stalinism|karl marx|marxism|chinese communism|mao zedong|cultural revolution|great leap forward|collectivization)\b/i, 4]],
  'world-history-m1-ch-11': [[/\b(fascism|nazism|mussolini|hitler|weimar republic|franco|democratic state system between the two world wars|totalitarian)\b/i, 6]],
  'world-history-m1-ch-12': [[/\b(cold war|decolonization|decolonisation|malay peninsula|west africa|anti-colonial struggles|suez crisis|apartheid|european union|non-aligned|berlin wall|cuban missile|vietnam war)\b/i, 5]],

  // ======================== SOCIETY & SOCIAL JUSTICE ========================
  'society-and-issues-m1-ch-01': [[/\b(indian society|diversity of india|unity in diversity|joint family|nuclear family|kinship|marriage.*india|sanskritisation|westernisation|modernisation|cultural pluralism|composite culture|linguistic diversity|village studies|social disorganisation|cultural lag)\b/i, 4]],
  'society-and-issues-m1-ch-02': [[/\b(women'?s? organisation|women empowerment|patriarchy|violence against women|dowry|domestic violence|posh|female labour|care economy|gender pay|feminisation of agriculture|widow|106th amendment|women'?s? reservation|self-help group.*women|sewa|kudumbashree|sexism|gender inequality|maternal)\b/i, 4]],
  'society-and-issues-m1-ch-03': [[/\b(population explosion|population growth|demographic dividend|demographic transition|fertility rate|tfr|sex ratio|missing women|migration|internal migration|reverse migration|ageing population|national population policy)\b/i, 4]],
  'society-and-issues-m1-ch-04': [[/\b(poverty|hunger|malnutrition|stunting|wasting|anaemia|hidden hunger|global hunger index|poshan|mid-day meal|food security|nfsa|mgnrega|unemployment|rural distress|feminisation of poverty|multidimensional poverty|mpi)\b/i, 4]],
  'society-and-issues-m1-ch-05': [[/\b(urbanization|urbanisation|urbanism|slum|dharavi|ghettoization|smart cities|urban planning|urban flood|urban heat island|peri-urban|74th amendment|housing.*urban|pmay-u|amrut|street vendor)\b/i, 4]],
  'society-and-issues-m1-ch-06': [[/\b(globalization|globalisation|glocalization|homogenisation|mcdonaldisation|consumer culture|digital divide|gig economy|cultural revivalism|impact of globali[sz]ation on indian society)\b/i, 5]],
  'society-and-issues-m1-ch-07': [[/\b(caste system|caste.*india|scheduled caste|scheduled tribe|tribal|adivasi|pvgt|xaxa committee|backward class|obc|reservation policy|protective discrimination|manual scavenging|sub-classification|dominant caste|forest rights act|pesa|fifth schedule|sixth schedule|ews|caste census)\b/i, 4]],
  'society-and-issues-m1-ch-08': [[/\b(communalism|communal violence|regionalism|sons of the soil|secularism|indian secularism|western secularism|uniform civil code|ucc|religious tolerance|mob lynching|statehood demand|linguistic state)\b/i, 5]],
  'society-and-issues-m1-ch-09': [[/\b(child labour|child abuse|child marriage|pocso|juvenile delinquency|juvenile justice|youth unrest|student suicide|child trafficking|ncpcr|mission vatsalya|youth empowerment)\b/i, 4]],
  'society-and-issues-m1-ch-10': [[/\b(vulnerable section|senior citizen|elderly|silver economy|persons with disabilit|rpwd|divyangjan|accessible india|minorities|sachar committee|transgender|lgbtq|nalsa|navtej|ngo|non-governmental|self-help group|shg|civil society|csr|welfare scheme)\b/i, 4]],
  'society-and-issues-m1-ch-11': [[/\b(illiteracy|literacy|education.*india|rte act|nep 2020|aser|learning outcome|higher education|healthcare|health.*india|ayushman bharat|pm-jay|out-of-pocket|mental health|universal health coverage|nhm|tele-manas)\b/i, 4]],
  'society-and-issues-m1-ch-12': [[/\b(crime|cybercrime|bharatiya nyaya sanhita|undertrial|alcoholism|prohibition|drug abuse|drug addiction|golden crescent|golden triangle|ndps|nasha mukt|terrorism|radicalisation|black money|corruption|lokpal|pmla)\b/i, 4]],

  // ======================== INTERNATIONAL RELATIONS ========================
  'international-relations-m1-ch-01': [[/\b(foreign policy|panchsheel|gujral doctrine|neighbourhood first|act east policy|look west|strategic autonomy|multi-alignment|nuclear doctrine|no first use|soft power|global south|minilateralism|non-alignment|indian foreign policy)\b/i, 4]],
  'international-relations-m1-ch-02': [[/\b(pakistan|indus waters treaty|kartarpur|cpec|china-pakistan|china|line of actual control|lac|doklam|galwan|belt and road|bri|string of pearls|debt trap|taiwan|one china|afghanistan|taliban|salma dam)\b/i, 5]],
  'international-relations-m1-ch-03': [[/\b(bangladesh|teesta|land boundary agreement|bbin|nepal|kalapani|bhutan|sri lanka|hambantota|13th amendment|katchatheevu|maldives|myanmar|kaladan|sittwe|mauritius|agalega)\b/i, 5]],
  'international-relations-m1-ch-04': [[/\b(asean|southeast asia|south-east asia|rcep|regional comprehensive economic partnership|east asia summit|mekong-ganga|singapore|indonesia|vietnam|malaysia|thailand|south china sea|malacca)\b/i, 5]],
  'international-relations-m1-ch-05': [[/\b(west asia|middle east|gulf cooperation council|gcc|oic|uae|saudi arabia|iran|chabahar|israel|palestine|gaza|abraham accords|i2u2|imec|india-middle east-europe|oman|qatar|yemen|strait of hormuz|red sea|bab-el-mandeb)\b/i, 5]],
  'international-relations-m1-ch-06': [[/\b(central asia|kazakhstan|uzbekistan|tajikistan|kyrgyzstan|turkmenistan|instc|north-south transport corridor|ashgabat agreement|tapi pipeline|eurasia)\b/i, 5]],
  'international-relations-m1-ch-07': [[/\b(united states|india-us|indo-us|2\+2 dialogue|lemoa|comcasa|beca|gsomia|123 agreement|civil nuclear|icet|russia|india-russia|s-400|brahmos|caatsa|ukraine|vladivostok)\b/i, 5]],
  'international-relations-m1-ch-08': [[/\b(european union|india-eu|cbam|france|rafale|united kingdom|brexit|commonwealth|germany|italy|japan|shinkansen|australia|ecta|south korea|canada|european free trade|efta)\b/i, 5]],
  'international-relations-m1-ch-09': [[/\b(africa|african union|asia-africa growth corridor|aagc|egypt|suez canal|latin america|south america|brazil|mercosur|ibsa|pacific island|fipic|lithium triangle)\b/i, 5]],
  'international-relations-m1-ch-10': [[/\b(indo-pacific|indian ocean|sagar|ipoi|iora|quad|quadrilateral security|aukus|ipef|saarc|safta|bimstec|sasec|sco|shanghai cooperation|brics|new development bank|ndb|g20|g-20|g7|g-7|opec|paris club|mtcr|wassenaar|australia group|nuclear suppliers group|nsg|export control)\b/i, 5]],
  'international-relations-m1-ch-11': [[/\b(united nations|unsc|security council|unga|icj|international court of justice|icc|international criminal court|unhrc|peacekeeping|unesco|who|world health organization|wto|world trade organization|trips|peace clause|doha|imf|international monetary fund|world bank|adb|asian development bank|aiib|oecd|fatf|financial action task force|iaea|interpol|nato|csto|international solar alliance|global biofuel alliance|arctic council|antarctic|g4|coffee club)\b/i, 5]],
  'international-relations-m1-ch-12': [[/\b(indian diaspora|diaspora|nri|oci|pio|remittance|pravasi bharatiya|operation ganga|operation kaveri|de-dollarization|climate refugee|ecocide|cyber governance|ai governance|rules-based order)\b/i, 5]],

  // ======================== SCIENCE & TECHNOLOGY ========================
  'science-and-technology-m1-ch-01': [[/\b(c\.?\s*v\.?\s*raman|homi bhabha|vikram sarabhai|satyendra nath bose|m\.?\s*s\.?\s*swaminathan|srinivasa ramanujan|visvesvaraya|science.*technology policy|indigeni[sz]ation of technology|scientific research|r&d|women in science|anrf|csir)\b/i, 4]],
  'science-and-technology-m1-ch-02': [[/\b(higgs boson|standard model|fermion|boson|quark|lepton|neutrino|ino|gravitational wave|ligo|black hole|event horizon|dark matter|dark energy|big bang|pulsar|nebula|white dwarf|neutron star|chandrasekhar|james webb|jwst|hubble|electromagnetic|radar|sonar|lidar|rare earth|nobel prize|large hadron collider|cern)\b/i, 5]],
  'science-and-technology-m1-ch-03': [[/\b(geostationary|geosynchronous|sun-synchronous|polar orbit|low earth orbit|leo|lagrange point|halo orbit|transfer orbit|gto|cryogenic|scramjet|ramjet|ion thruster|propulsion|remote sensing|synthetic aperture radar|frequency band|ku-band|ka-band|transponder)\b/i, 5]],
  'science-and-technology-m1-ch-04': [[/\b(isro|pslv|gslv|lvm3|sslv|rlv|navic|irnss|gagan|chandrayaan|mangalyaan|mars orbiter|aditya-l1|gaganyaan|vyommitra|nisar|shukrayaan|astrosat|xposat|space debris|kessler|asat|mission shakti|in-space|nsil|international space station|artemis|voyager|parker solar|cassini|new horizons|space station)\b/i, 5]],
  'science-and-technology-m1-ch-05': [[/\b(dna|rna|chromosome|mitosis|meiosis|cell|bacteria|virus|fungi|protozoa|antigen|antibod|lymphocyte|t-cell|b-cell|immunity|vaccine|mrna vaccine|covishield|covaxin|immunisation|indradhanush|tuberculosis|malaria|dengue|chikungunya|zika|hepatitis|hiv|aids|nipah|polio|kala-azar|filariasis|leprosy|diabetes|sickle cell|thalassemia|anaemia|vitamin|antimicrobial resistance|amr|probiotic|bacteriophage|trans-fat|aspartame)\b/i, 4]],
  'science-and-technology-m1-ch-06': [[/\b(biotechnology|crispr|cas9|gene editing|base editing|prime editing|recombinant dna|rdna|pcr|rt-pcr|rna interference|rnai|genome sequencing|human genome|genome india|dna barcoding|dna fingerprinting|cloning|scnt|car-t|gene therapy|stem cell|mitochondrial replacement|three-parent|pronuclear|monoclonal antibod|biosimilar|biofilm|bioinformatics|synthetic biology|biopharma)\b/i, 5]],
  'science-and-technology-m1-ch-07': [[/\b(gm crop|genetically modified|bt cotton|bt brinjal|gm mustard|dmh-11|geac|biofortification|golden rice|tissue culture|micropropagation|biofertilizer|biofertiliser|biopesticide|bioremediation|phytoremediation|oilzapper|bioplastic|biopiracy|tkdl|traditional knowledge|bioe3|bollguard|bollgard)\b/i, 5]],
  'science-and-technology-m1-ch-08': [[/\b(nuclear fission|nuclear fusion|tokamak|iter|three-stage nuclear|thorium|monazite|fast breeder|pfbr|phwr|heavy water|moderator|small modular reactor|smr|nuclear power|kudankulam|kalpakkam|civil liability.*nuclear|iaea|additional protocol|uranium|plutonium|enriched uranium)\b/i, 5]],
  'science-and-technology-m1-ch-09': [[/\b(missile|ballistic missile|cruise missile|igmdp|agni|prithvi|brahmos|nirbhay|pralay|astra|nag|pinaka|rudram|s-400|ballistic missile defence|bmd|akash|tejas|rafale|amca|ins vikrant|ins arihant|submarine|project-?75|nuclear triad|uav|drone|unmanned aerial|drdo|rdx|petn|explosive|stealth)\b/i, 5]],
  'science-and-technology-m1-ch-10': [[/\b(5g|6g|lte|volte|wi-fi|li-fi|visible light communication|vlc|rfid|nfc|bluetooth|vpn|optical fiber|starlink|space internet|web 3\.0|web3|india stack|digital public infrastructure|dpi|upi|aadhaar|digilocker|ondc|bharatnet|cybersecurity|ransomware|wannacry|petya|pegasus|zero-day|deepfake|dark web|data localisation|dpdp|cert-in|cryptography|encryption|public key|digital signature)\b/i, 5]],
  'science-and-technology-m1-ch-11': [[/\b(artificial intelligence|machine learning|deep learning|neural network|generative ai|large language model|llm|indiaai|quantum computing|qubit|quantum entanglement|quantum supremacy|national quantum mission|supercomputer|param|airawat|blockchain|cryptocurrency|bitcoin|nft|non-fungible|metaverse|augmented reality|virtual reality|internet of things|iot|edge computing|cloud computing|big data|smart grid)\b/i, 5]],
  'science-and-technology-m1-ch-12': [[/\b(nanotechnology|nanoparticle|nanomaterial|graphene|carbon nanotube|fullerene|quantum dot|nano-?urea|nano mission|robot|robotics|semiconductor|wafer|chip|superconductor|meissner|smart material|metamaterial|biomaterial|oled|led|lcd|microled|3d printing|additive manufacturing|hydrogel)\b/i, 5]],
  'science-and-technology-m1-ch-13': [[/\b(green hydrogen|hydrogen fuel|fuel cell|microbial fuel cell|electrolyser|hcng|solar photovoltaic|solar thermal|perovskite|wind energy|geothermal|tidal|otec|biofuel|ethanol blending|biodiesel|cbg|compressed biogas|lithium-ion|solid-state battery|sodium-ion|pumped hydro|energy storage|coal gasification|shale gas|gas hydrate|methane hydrate)\b/i, 5]],
  'science-and-technology-m1-ch-14': [[/\b(intellectual property|ipr|patent|evergreening|section 3\(d\)|novartis|compulsory licensing|geographical indication|gi tag|copyright|trademark|industrial design|trade secret|ppvfr|trips|doha declaration|wipo|special 301|national ipr policy|biopiracy)\b/i, 5]],

  // ======================== DISASTER MANAGEMENT ========================
  'disaster-management-m1-ch-01': [[/\b(vulnerability|hazard|disaster management cycle|disaster risk|multi-hazard|climate change.*disaster|paradigm shift.*disaster|preparedness|mitigation)\b/i, 4]],
  'disaster-management-m1-ch-02': [[/\b(disaster management act|ndma|sdma|ddma|ndrf|npdm|ndmp|national disaster management|2nd arc|second arc|finance commission.*disaster|ndmf|sdmf|disaster insurance|institutional framework.*disaster)\b/i, 5]],
  'disaster-management-m1-ch-03': [[/\b(earthquake|seismic|tsunami|incois|landslide|land subsidence|joshimath|wayanad|himalaya.*landslide|western ghats.*landslide|retrofitting|building code)\b/i, 5]],
  'disaster-management-m1-ch-04': [[/\b(flood|urban flood|cloudburst|glof|glacial lake|dam safety|floodplain|sponge city|wetland.*flood|chennai.*flood|kerala.*flood|sikkim.*glof|kedarnath)\b/i, 5]],
  'disaster-management-m1-ch-05': [[/\b(cyclone|drought|heatwave|heat wave|urban heat island|cold wave|lightning|forest fire|wildfire|ncrmp|odisha.*cyclone|drought manual)\b/i, 5]],
  'disaster-management-m1-ch-06': [[/\b(chemical disaster|industrial disaster|bhopal|vizag|lg polymers|cbrn|nuclear disaster|radiological|fukushima|chernobyl|mayapuri|msihc|public liability)\b/i, 5]],
  'disaster-management-m1-ch-07': [[/\b(biological disaster|epidemic|pandemic|covid|crowd management|stampede|fist model|bio-terrorism|one health|idsp|kumbh)\b/i, 5]],
  'disaster-management-m1-ch-08': [[/\b(early warning|sachet|common alerting|doppler|gis.*disaster|drone.*disaster|cbdr|community-based|aapda mitra|panchayat.*disaster|school safety)\b/i, 5]],
  'disaster-management-m1-ch-09': [[/\b(sendai framework|hyogo framework|yokohama|cdri|coalition for disaster resilient|iris|pm'?s? 10-point|ten-point agenda|undrr|hadr|operation dost|operation maitri|disaster diplomacy)\b/i, 5]],
  'disaster-management-m1-ch-10': [[/\b(build back better|rehabilitation|reconstruction|post-disaster|pdna|psychosocial|vulnerable group.*disaster|gender.*disaster|case stud.*disaster|relief camp)\b/i, 5]],

  // ======================== DEFENCE & INTERNAL SECURITY ========================
  'defence-and-security-m1-ch-01': [[/\b(internal security|national security|police reform|prakash singh|smart policing|bharatiya nyaya|hybrid warfare|grey-zone|fifth generation)\b/i, 4]],
  'defence-and-security-m1-ch-02': [[/\b(terrorism|terrorist|uapa|unlawful activities|nia|national investigation agency|terror financing|terror funding|fatf|natgrid|nsg|ccit|cross-border terrorism|26\/11)\b/i, 5]],
  'defence-and-security-m1-ch-03': [[/\b(left-wing extremism|lwe|naxalism|naxalite|maoist|red corridor|samadhan|development.*extremism|extremism.*development|tribal alienation|greyhounds|bastar)\b/i, 5]],
  'defence-and-security-m1-ch-04': [[/\b(jammu and kashmir|kashmir.*militancy|article 370|north-east|northeast|insurgency|nagaland|manipur|assam|ulfa|nscn|afspa|armed forces special powers|jeevan reddy)\b/i, 5]],
  'defence-and-security-m1-ch-05': [[/\b(external state|non-state actor|state and non-state|isi|proxy war|rogue drone|cross-border drone|tunnel|khalistan|isis)\b/i, 5]],
  'defence-and-security-m1-ch-06': [[/\b(organised crime|organized crime|narco-terrorism|drug trafficking|golden crescent|golden triangle|ndps|untoc|palermo|interpol|human trafficking|arms smuggling|nexus.*terrorism)\b/i, 5]],
  'defence-and-security-m1-ch-07': [[/\b(money laundering|black money|pmla|enforcement directorate|fiu-ind|hawala|shell compan|round-tripping|tax haven|fugitive economic|benami|ficn)\b/i, 5]],
  'defence-and-security-m1-ch-08': [[/\b(border management|border area|international border|cibms|smart fencing|vibrant villages|one border one force|madhukar gupta|lac|indo-bangladesh|indo-myanmar|indo-nepal|fmr|free movement regime)\b/i, 5]],
  'defence-and-security-m1-ch-09': [[/\b(coastal security|maritime security|coastline|indian coast guard|marine police|imac|nc3i|ifc-ior|sagar|piracy|iuu fishing|exclusive economic zone|andaman)\b/i, 5]],
  'defence-and-security-m1-ch-10': [[/\b(cyber security|cybersecurity|cyber attack|cyber warfare|ransomware|critical information infrastructure|nciipc|cert-in|i4c|budapest convention|digital arrest|malware|cyber crime)\b/i, 5]],
  'defence-and-security-m1-ch-11': [[/\b(social media|social networking|communication network|media.*internal security|fake news|disinformation|deepfake|encrypted|dark web|it rules|radicalisation.*online)\b/i, 5]],
  'defence-and-security-m1-ch-12': [[/\b(security forces|capf|bsf|crpf|cisf|itbp|ssb|assam rifles|intelligence agenc|r&aw|ib|ntro|communal violence|mob lynching|mob violence|theatre command|chief of defence staff|cds)\b/i, 5]],

  // ======================== ETHICS, INTEGRITY & APTITUDE (THEORY + CASE STUDIES) ========================
  'ethics-and-integrity-m1-ch-01': [[/\b(ethics and human|human values|private and public|family.*society.*education|moral|ethical|determinants of ethics|consequences of ethics|virtue|character|good life|happiness|constitutional morality)\b/i, 3]],
  'ethics-and-integrity-m1-ch-02': [[/\b(great leader|reformer|administrator|gandhi|ambedkar|vivekananda|mandela|lincoln|martin luther|sardar patel|kalam|sreedharan|seshan|kurien|mother teresa|subhas chandra)\b/i, 4]],
  'ethics-and-integrity-m1-ch-03': [[/\b(attitude|persuasion|social influence|nudge|cognitive dissonance|prejudice|stereotype|behavioural change|political attitude|moral attitude|conformity|obedience)\b/i, 5]],
  'ethics-and-integrity-m1-ch-04': [[/\b(aptitude|foundational values|nolan|integrity|impartiality|non-partisanship|objectivity|dedication|empathy|tolerance|compassion|weaker sections|selflessness|honesty|neutrality)\b/i, 5]],
  'ethics-and-integrity-m1-ch-05': [[/\b(emotional intelligence|goleman|anger|stress|burnout|self-awareness|self-regulation|eq|iq|emotional|feelings|conflict resolution)\b/i, 5]],
  'ethics-and-integrity-m1-ch-06': [[/\b(socrates|plato|aristotle|kant|categorical imperative|bentham|mill|utilitarian|rawls|veil of ignorance|hannah arendt|machiavelli|hobbes|locke|rousseau|social contract|western philosopher)\b/i, 6]],
  'ethics-and-integrity-m1-ch-07': [[/\b(bhagavad gita|nishkama karma|buddha|buddhism|jainism|kautilya|arthashastra|thiruvalluvar|ashoka|tagore|swami vivekananda|amartya sen|gandhi.*talisman|seven sins|trusteeship|sarvodaya|dharma|indian philosopher)\b/i, 6]],
  'ethics-and-integrity-m1-ch-08': [[/\b(public administration|civil servant|civil service|ethical dilemma|conflict of interest|conscience|crisis of conscience|laws.*rules.*regulations|accountability|ethical governance|whistleblow|superior.*order)\b/i, 5]],
  'ethics-and-integrity-m1-ch-09': [[/\b(international relations|international funding|foreign aid|climate justice|refugee|war|corporate governance|csr|corporate social responsibility|shareholder|stakeholder|business ethics|crony)\b/i, 6]],
  'ethics-and-integrity-m1-ch-10': [[/\b(probity|right to information|rti|transparency|information sharing|code of ethics|code of conduct|citizen'?s? charter|sevottam|official secrets)\b/i, 6]],
  'ethics-and-integrity-m1-ch-11': [[/\b(work culture|service delivery|public funds|utilisation of public funds|corruption|coercive|collusive|lokpal|cvc|vigilance|social audit|karmayogi|bribe|red-?tapism)\b/i, 6]],
  'ethics-and-integrity-m1-ch-12': [[/\b(artificial intelligence|ai ethics|data privacy|surveillance|media ethics|fake news|bioethics|euthanasia|surrogacy|gene editing|environmental ethics|sustainable|gender|patriarchy|social media)\b/i, 6]],
  'ethics-and-integrity-m1-ch-13': [[/\b(district magistrate|collector|superintendent|procurement|tender|contractor|bribe|whistleblow|conflict of interest|corruption|minister|mla|political pressure|hospital|triage|subordinate|transfer|land acquisition)\b/i, 5]],
  'ethics-and-integrity-m1-ch-14': [[/\b(disaster|flood|cyclone|earthquake|relief|protest|agitation|riot|mob|factory|pollution|environment|tribal|forest|displacement|corporate|company|ceo|worker|child labour|women|dowry|caste|surveillance|data)\b/i, 5]],

  // ======================== ESSAY (UPSC CSE MAINS PAPER I — 250 MARKS) ========================
  'essay-m1-ch-01': [[/\b(decision-making|intuition and logic|best practices|cost of being wrong|shelving hard decisions|all ideas having large consequences|oxymoron|doubter.*science|research.*knowledge|blind date with knowledge|mathematics.*music|dreams which should not let india|thinking is like a game|poets are the unacknowledged)\b/i, 5]],
  'essay-m1-ch-02': [[/\b(happiness|wisdom|truth|reality|rational|ideal|simplicity|wantlessness|materialism|contentment|luxury|grateful|gratitude|joy|mindful|tranquil|thought finds a world|empires of the mind|love and guided by knowledge|values are not what humanity|humane|smile is the chosen|magical in the mundane|good leader|character.*power)\b/i, 5]],
  'essay-m1-ch-03': [[/\b(ship in harbour|ships do not sink|same river|not all who wander|journey.*destination|bitter experiences|adversity|thorn is a changed bud|courage to accept|individual.*society|perception of me|just because you have a choice|repair the roof|customary morality|privileges above its principles)\b/i, 5]],
  'essay-m1-ch-04': [[/\b(woman|women|engendered|patriarchy|girls.*boys|hand that rocks the cradle|social justice|charity|plural cultures|south-asian societies|culture is what we are|civilization|diversity|caste|gender)\b/i, 5]],
  'essay-m1-ch-05': [[/\b(education|educated mind|classroom|school|health care|healthcare|primary health|demographic|human capital|literacy)\b/i, 6]],
  'essay-m1-ch-06': [[/\b(farming|farmer|agriculture|poverty|prosperity|jobless growth|economic reforms|capitalism|inclusive growth|economic excellence|moral or economic|globalisation|globalization|tourism|universal basic income|ubi)\b/i, 5]],
  'essay-m1-ch-07': [[/\b(artificial intelligence|social media|fear of missing out|cyberspace|internet|technology|technologically outsourced|manpower|reskilling|selfish medium|digital economy|automation)\b/i, 6]],
  'essay-m1-ch-08': [[/\b(forest|desert|climate change|nature is the symbol|natural laws|water|ecology|environment|sustainable|planet)\b/i, 6]],
  'essay-m1-ch-09': [[/\b(democracy|biased media|cooperative federalism|fiscal ties|non-alignment|multipolar|border disputes|international relations|history|past.*permanent dimension|two elephants fight|subdue the enemy|federalism|constitution)\b/i, 6]],
  'essay-m1-ch-10': [[/\b(enrichment|book|quote|anecdote|literature|poets)\b/i, 3]],
};

// Direct exact-topic router for CSAT (960 official 2015-2026 CSAT PYQs)
const CSAT_TOPIC_MAP = {
  'Mental Mathematics & Approximation': 'csat-m1-ch-01',
  'Percentage': 'csat-m1-ch-03',
  'Profit, Loss & Discount': 'csat-m1-ch-03',
  'Simple & Compound Interest': 'csat-m1-ch-03',
  'Ratio & Proportion': 'csat-m1-ch-04',
  'Average': 'csat-m1-ch-04',
  'Mixture, Allegation & Partnership': 'csat-m1-ch-04',
  'Problems on Ages': 'csat-m1-ch-04',
  'Time, Speed & Distance': 'csat-m1-ch-05',
  'Trains, Boats & Races': 'csat-m1-ch-05',
  'Time & Work': 'csat-m1-ch-05',
  'Pipes & Cisterns': 'csat-m1-ch-05',
  'Arithmetic & Geometric Progression': 'csat-m1-ch-06',
  'Venn Diagram': 'csat-m1-ch-06',
  'Linear Equations & Deduction': 'csat-m1-ch-06',
  'Permutation & Combination': 'csat-m1-ch-07',
  'Probability': 'csat-m1-ch-07',
  'Geometry': 'csat-m1-ch-08',
  'Mensuration': 'csat-m1-ch-08',
  'Data Interpretation': 'csat-m1-ch-09',
  'Data Sufficiency': 'csat-m1-ch-09',
  'Data Sufficiency & Assertion-Reason': 'csat-m1-ch-09',
  'Series': 'csat-m2-ch-01',
  'Mathematical Operations & Puzzles': 'csat-m2-ch-01',
  'Coding & Decoding': 'csat-m2-ch-02',
  'Direction Sense': 'csat-m2-ch-02',
  'Blood Relations': 'csat-m2-ch-02',
  'Clocks': 'csat-m2-ch-03',
  'Calendar': 'csat-m2-ch-03',
  'Cube & Dice': 'csat-m2-ch-03',
  'Seating Arrangement & Puzzles': 'csat-m2-ch-04',
  'Rank & Ordering': 'csat-m2-ch-04',
  'Syllogism': 'csat-m2-ch-05',
  'Statement & Conclusions': 'csat-m2-ch-05',
  'Logical Consistency': 'csat-m2-ch-05',
  'Non-Verbal Reasoning': 'csat-m2-ch-06',
  'Assumption': 'csat-m3-ch-01',
  'Inference & Implication': 'csat-m3-ch-01',
  'Conclusion & Corollary': 'csat-m3-ch-01',
  'Crux, Summary & Message': 'csat-m3-ch-01',
  'Passage-Based Statement Analysis': 'csat-m3-ch-02',
  'Central Idea & Theme': 'csat-m3-ch-02',
  'Author’s Opinion, Intention & Tone': 'csat-m3-ch-02',
  "Author's Opinion, Intention & Tone": 'csat-m3-ch-02',
  'Cause–Effect & Explanation': 'csat-m3-ch-02',
  'Logical Solutions & Recommendations': 'csat-m3-ch-02',
};

const SUBJECT_POOLS = {
  'indian-history': ['History of India & Indian National Movement', 'Modern History', 'Post Independence History'],
  'art-and-culture': ['Art & Culture', 'History of India & Indian National Movement'],
  'environment-and-ecology': ['Environment, Ecology & Climate Change', 'Environment & Ecology'],
  'polity-and-governance': ['Indian Polity & Governance', 'Indian Polity', 'Governance', 'Social Justice'],
  'physical-geography': ['Physical Geography', 'World Geography', 'Indian & World Geography'],
  'indian-geography': ['Indian Geography', 'Indian & World Geography'],
  'economy': ['Economy & Social Development', 'Economy'],
  'world-history': ['World History'],
  'society-and-issues': ['Indian Society', 'Social Justice'],
  'international-relations': ['International Relations', 'Current Events of National & International Importance'],
  'science-and-technology': ['Science & Technology'],
  'disaster-management': ['Disaster Management'],
  'defence-and-security': ['Internal Security'],
  'ethics-and-integrity': ['Ethics: Theory', 'Ethics: Case Study'],
  'essay': ['Essay', 'Philosophical / Section A', 'Socio-Economic / Section B'],
  'csat': ['Quantitative Aptitude & Number Systems', 'Reading Comprehension & Critical Reasoning', 'Logical & Analytical Reasoning', 'Data Interpretation & Sufficiency'],
};

function formatMainsModelAnswer(p) {
  if (p.modelAnswerEnglish && String(p.modelAnswerEnglish).trim().length > 40) {
    return String(p.modelAnswerEnglish).trim();
  }
  const parts = [];
  if (p.introduction) parts.push(`**Introduction:**\n${p.introduction}`);
  if (Array.isArray(p.mainBody)) {
    for (const sec of p.mainBody) {
      if (sec.heading) parts.push(`\n**${sec.heading}:**`);
      if (Array.isArray(sec.points)) {
        for (const pt of sec.points) parts.push(`- ${pt}`);
      }
    }
  }
  if (p.conclusion) parts.push(`\n**Conclusion:**\n${p.conclusion}`);
  return parts.join('\n').trim() || 'Refer to standard UPSC Mains framework (Introduction → Multi-Dimensional Body → Way Forward).';
}

function scoreText(text, rules) {
  let score = 0;
  for (const [rx, w] of rules) {
    const matches = text.match(new RegExp(rx.source, 'gi'));
    if (matches) score += Math.min(matches.length, 3) * w;
  }
  return score;
}

async function run() {
  // 1. Load all chapters for our 9 subjects
  const chRes = await pool.query(`
    SELECT c.id, c.subject_id, c.module_id, m.module_number, c.chapter_number, c.title
    FROM ls_chapters c
    JOIN ls_modules m ON m.id = c.module_id
    WHERE c.subject_id IN ('indian-history', 'art-and-culture', 'environment-and-ecology', 'polity-and-governance', 'physical-geography', 'indian-geography', 'economy', 'world-history', 'society-and-issues', 'international-relations', 'science-and-technology', 'disaster-management', 'defence-and-security', 'ethics-and-integrity', 'essay', 'csat')
      AND c.chapter_number > 0
    ORDER BY c.subject_id, m.module_number, c.chapter_number
  `);
  const chapters = chRes.rows;

  // 2. Load all official 2015-2026 PYQs from `pyqs`
  const pyqRes = await pool.query(`
    SELECT id, year, category, prelims_type, paper, subject, topic, payload
    FROM pyqs
    WHERE year BETWEEN 2015 AND 2026
    ORDER BY year DESC, id ASC
  `);
  const allPyqs = pyqRes.rows;
  console.log(`Loaded ${allPyqs.length} official 2015-2026 PYQs from 'pyqs' table.`);

  const mappedByChapter = new Map();
  for (const ch of chapters) mappedByChapter.set(ch.id, []);

  // 3. Map PYQs strictly per subject to their single best chapter (minimum score >= 4)
  for (const [subjectId, allowedPyqSubjects] of Object.entries(SUBJECT_POOLS)) {
    const subChapters = chapters.filter((c) => c.subject_id === subjectId);
    const candidatePyqs = allPyqs.filter((q) => allowedPyqSubjects.includes(q.subject));

    for (const q of candidatePyqs) {
      const p = q.payload || {};
      const qText = String(p.questionText || '').trim();
      if (qText.length < 15) continue;

      // Exact topic-based deterministic routing for CSAT (zero mis-routing across 960 official PYQs)
      if (subjectId === 'csat') {
        const t = String(q.topic || '').trim();
        let targetId = CSAT_TOPIC_MAP[t] || null;
        if (t === 'Number System') {
          const isNs2 = /\b(remainder|unit.?s?\s+digit|last\s+(two\s+)?digit|trailing\s+zero|number\s+of\s+zero|zeroes\s+at\s+the\s+end|factorial|power\s+of\s+\d|cyclicity|divided\s+by\s+\d+\s+is|base\s+\d)\b/i.test(qText);
          targetId = isNs2 ? 'csat-m1-ch-02' : 'csat-m1-ch-01';
        }
        if (targetId && mappedByChapter.has(targetId)) {
          mappedByChapter.get(targetId).push(q);
        }
        continue;
      }

      // For art-and-culture pulling from general History, or IR pulling from general Current Events, require stronger match
      const minThreshold =
        (subjectId === 'art-and-culture' && q.subject !== 'Art & Culture') ? 8 :
        (subjectId === 'international-relations' && q.subject !== 'International Relations') ? 6 : 4;
      // Exclude generic subject-level topic strings so classification uses actual question text
      const genericTopics = new Set(['environment & ecology', 'indian polity', 'governance', 'art & culture', 'modern history', 'indian polity & governance', 'physical geography', 'world geography', 'indian & world geography', 'indian geography', 'economy', 'indian economy', 'economy & social development', 'world history', 'indian society', 'social justice', 'international relations', 'current events of national & international importance', 'science & technology', 'science and technology', 'disaster management', 'internal security', 'essay', 'philosophical / section a', 'socio-economic / section b']);
      const cleanTopic = genericTopics.has(String(q.topic || '').trim().toLowerCase()) ? '' : (q.topic || '');
      const searchBlob = `${cleanTopic} ${qText} ${(Array.isArray(p.options) ? p.options.join(' ') : '')} ${String(p.explanation || '').slice(0, 260)}`;

      // Partition Ethics: Theory -> Ch 01..12 and Ethics: Case Study -> Ch 13..14 strictly
      const candidateChapters =
        (subjectId === 'ethics-and-integrity' && q.subject === 'Ethics: Case Study')
          ? subChapters.filter((c) => c.chapter_number >= 13)
          : (subjectId === 'ethics-and-integrity' && q.subject === 'Ethics: Theory')
            ? subChapters.filter((c) => c.chapter_number <= 12)
            : subChapters;

      let bestCh = null;
      let bestScore = 0;
      for (const ch of candidateChapters) {
        const rules = CHAPTER_RULES[ch.id];
        if (!rules) continue;
        const sc = scoreText(searchBlob, rules);
        if (sc > bestScore) {
          bestScore = sc;
          bestCh = ch;
        }
      }
      // For Ethics: Case Study, if no keyword hit >= minThreshold, route to Ch 13 (General Administrative Case Study) so zero verified case studies are dropped
      if (!bestCh && subjectId === 'ethics-and-integrity' && q.subject === 'Ethics: Case Study') {
        bestCh = candidateChapters[0];
        bestScore = minThreshold;
      }
      // For Essay, if a poetic/abstract official PYQ doesn't hit a specific keyword, route to Ch 02 (Philosophical I) or Ch 10 (Enrichment Bank) so zero verified Essay PYQs are dropped
      if (!bestCh && subjectId === 'essay') {
        bestCh = candidateChapters.find((c) => c.chapter_number === 2) || candidateChapters[0];
        bestScore = minThreshold;
      }

      if (bestCh && bestScore >= minThreshold) {
        mappedByChapter.get(bestCh.id).push(q);
      }
    }
  }

  // 4. Replace ls_pyq_questions cleanly for all 9 subjects
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`
      DELETE FROM ls_pyq_questions
      WHERE subject_id IN ('indian-history', 'art-and-culture', 'environment-and-ecology', 'polity-and-governance', 'physical-geography', 'indian-geography', 'economy', 'world-history', 'society-and-issues', 'international-relations', 'science-and-technology', 'disaster-management', 'defence-and-security', 'ethics-and-integrity', 'essay', 'csat')
    `);

    let totalInserted = 0;
    const summaryBySubject = {};

    for (const ch of chapters) {
      const list = mappedByChapter.get(ch.id) || [];
      // Sort descending by year
      list.sort((a, b) => b.year - a.year);

      let prelimsCount = 0;
      let mainsCount = 0;
      for (let i = 0; i < list.length; i++) {
        const q = list[i];
        const p = q.payload || {};
        const isPrelims = String(q.category).toLowerCase() === 'prelims';
        if (isPrelims) prelimsCount++;
        else mainsCount++;

        const rowId = `${ch.id}-vpyq-${String(i + 1).padStart(2, '0')}`;
        const stage = isPrelims ? 'prelims' : 'mains';
        const qType = isPrelims ? 'objective' : 'descriptive';
        const optionsJson = isPrelims && Array.isArray(p.options) ? JSON.stringify(p.options) : JSON.stringify([]);
        const correctOpt = isPrelims ? (Number.isInteger(p.correctOptionIndex) ? p.correctOptionIndex : 0) : null;
        const explanation = isPrelims ? String(p.explanation || '') : '';
        const modelAnswer = !isPrelims ? formatMainsModelAnswer(p) : '';
        const marks = !isPrelims ? Number(p.marks || 10) : 2;
        const wordLimit = !isPrelims ? Number(p.wordLimit || (marks === 15 ? 250 : 150)) : null;
        const difficulty = String(p.difficulty || 'Moderate');
        const tags = JSON.stringify([q.subject, q.topic, `Verified:${q.id}`].filter(Boolean));

        await client.query(
          `INSERT INTO ls_pyq_questions (
            id, subject_id, module_id, chapter_id, paper, exam_year, exam_stage,
            question_type, statement, options_json, correct_option, explanation,
            model_answer, marks, word_limit, difficulty, tags_json, sort_order,
            status, allowed_plans, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8, $9, $10::jsonb, $11, $12,
            $13, $14, $15, $16, $17::jsonb, $18,
            'published', '["free","pro","elite"]'::jsonb, NOW()
          )`,
          [
            rowId, ch.subject_id, ch.module_id, ch.id, q.paper || 'UPSC CSE', q.year, stage,
            qType, String(p.questionText || '').trim(), optionsJson, correctOpt, explanation,
            modelAnswer, marks, wordLimit, difficulty, tags, i + 1,
          ]
        );
        totalInserted++;
      }

      if (!summaryBySubject[ch.subject_id]) {
        summaryBySubject[ch.subject_id] = { chapters: 0, withPyqs: 0, zeroPyqs: 0, prelims: 0, mains: 0 };
      }
      const s = summaryBySubject[ch.subject_id];
      s.chapters++;
      if (list.length > 0) s.withPyqs++;
      else s.zeroPyqs++;
      s.prelims += prelimsCount;
      s.mains += mainsCount;
    }

    await client.query('COMMIT');
    console.log('\n=== VERIFIED 2015-2026 PYQ SYNC COMPLETE ===');
    console.log('TOTAL_VERIFIED_PYQS_INSERTED:', totalInserted);
    console.table(summaryBySubject);

    const zeroChapters = chapters.filter((c) => (mappedByChapter.get(c.id) || []).length === 0);
    console.log(`\nCHAPTERS WITH 0 VERIFIED 2015-2026 PYQs (${zeroChapters.length}):`);
    for (const c of zeroChapters) {
      console.log(`  - ${c.subject_id} | M${c.module_number} C${String(c.chapter_number).padStart(2, '0')} | ${c.title}`);
    }
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
