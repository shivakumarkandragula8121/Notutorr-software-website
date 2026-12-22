
INSERT INTO ls_modules (id, subject_id, module_number, title, description, estimated_hours, sort_order, status)
VALUES
  ('indian-history-mod-01', 'indian-history', '01', 'Ancient History', 'Prehistoric India, Indus Valley Civilisation, Vedic Age, Mahajanapadas, Buddhism & Jainism, Mauryan & Gupta Empires, and Early South Indian Kingdoms.', 35, 1, 'published'),
  ('indian-history-mod-02', 'indian-history', '02', 'Medieval History', 'Early Medieval Kingdoms, Delhi Sultanate, Vijayanagara & Bahmani Empires, Bhakti & Sufi Movements, Mughal Empire, and Rise of the Marathas.', 30, 2, 'published'),
  ('indian-history-mod-03', 'indian-history', '03', 'Modern History', 'From the Decline of the Mughals (1707) to Independence & Integration (1947) — British expansion, socio-religious reforms, and the Indian National Movement.', 55, 3, 'published')
ON CONFLICT (id) DO UPDATE SET
  module_number = EXCLUDED.module_number,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  estimated_hours = EXCLUDED.estimated_hours,
  sort_order = EXCLUDED.sort_order,
  status = EXCLUDED.status,
  updated_at = NOW();


INSERT INTO ls_chapters (id, module_id, subject_id, chapter_number, title, subheading, estimated_minutes, sort_order, entitlement_overrides, status)
VALUES
  ('ih-mod3-ch-00', 'indian-history-mod-03', 'indian-history', 0, 'Contents', 'Modern Indian History (1707–1947) — Complete Syllabus, Chapters & Sub-Contents Index', 10, 0, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-01', 'indian-history-mod-03', 'indian-history', 1, 'Decline of the Mughal Empire & 18th-Century India', 'Later Mughals (1707–1857), Rise of Regional States & 18th-Century Society and Economy', 60, 1, '{}'::jsonb, 'published')
ON CONFLICT (id) DO UPDATE SET
  module_id = EXCLUDED.module_id,
  chapter_number = EXCLUDED.chapter_number,
  title = EXCLUDED.title,
  subheading = EXCLUDED.subheading,
  estimated_minutes = EXCLUDED.estimated_minutes,
  sort_order = EXCLUDED.sort_order,
  status = EXCLUDED.status,
  updated_at = NOW();


INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, keywords, html_content, header_text, footer_text, pdf_url, source_docx_name, sort_order, status, version)
VALUES (
  'ih-mod3-ch00-notes',
  'indian-history',
  'indian-history-mod-03',
  'ih-mod3-ch-00',
  'Modern Indian History — Contents',
  'Complete Module Contents & Sub-Contents Index (Prelims & Mains GS Paper I)',
  'modern indian history, contents, syllabus, upsc gs paper 1',
  '<h2>Modern Indian History — Complete Module Contents</h2>
<p>This course material covers the entire UPSC CSE syllabus for <strong>Modern Indian History (1707–1947)</strong> in an integrated <strong>Prelims + Mains (GS Paper I)</strong> format, structured chronologically and analytically across 14 core chapters, followed by topic-wise UPSC PYQs and Notutorr Practice Questions.</p>

<table>
  <thead>
    <tr>
      <th style="width: 10%;">Ch.</th>
      <th style="width: 38%;">Chapter Title</th>
      <th style="width: 52%;">Sub-Contents &amp; Core Syllabus Coverage</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><strong>01</strong></td><td><strong>Decline of the Mughal Empire &amp; 18th-Century India</strong></td><td>1.1 Later Mughals (1707–1857) &amp; Structural Causes of Decline &bull; 1.2 Rise of Regional States (Bengal, Hyderabad, Awadh, Mysore, Marathas, Sikhs, Rajputs, Kerala) &bull; 1.3 18th-Century Economy, Society &amp; Culture</td></tr>
    <tr><td><strong>02</strong></td><td><strong>Advent of Europeans in India</strong></td><td>2.1 Portuguese &amp; Dutch &bull; 2.2 English East India Company &bull; 2.3 French &amp; Anglo-French Carnatic Wars (1746–1763)</td></tr>
    <tr><td><strong>03</strong></td><td><strong>British Expansion &amp; Consolidation in India (1757–1856)</strong></td><td>3.1 Conquest of Bengal (Plassey, Buxar, Dual Govt) &bull; 3.2 Anglo-Mysore &amp; Anglo-Maratha Wars &bull; 3.3 Sindh &amp; Anglo-Sikh Wars &bull; 3.4 Subsidiary Alliance &amp; Doctrine of Lapse</td></tr>
    <tr><td><strong>04</strong></td><td><strong>British Administrative, Constitutional &amp; Institutional Framework</strong></td><td>4.1 Constitutional Acts (1773–1858) &bull; 4.2 Civil Services, Army, Police &amp; Judiciary &bull; 4.3 Post-1857 Administrative Changes &amp; Local Self-Government</td></tr>
    <tr><td><strong>05</strong></td><td><strong>Economic Impact of British Rule in India</strong></td><td>5.1 Land Revenue Systems (Permanent, Ryotwari, Mahalwari) &bull; 5.2 De-industrialization, Commercialization &amp; Famines &bull; 5.3 Drain of Wealth Theory &amp; Economic Critique</td></tr>
    <tr><td><strong>06</strong></td><td><strong>Civil Rebellions, Tribal, Peasant &amp; Working-Class Movements</strong></td><td>6.1 Early Civil Uprisings &bull; 6.2 Major Tribal Uprisings (Santhal, Munda, Kol, Bhil) &bull; 6.3 Peasant Struggles &amp; Trade Unionism</td></tr>
    <tr><td><strong>07</strong></td><td><strong>The Revolt of 1857</strong></td><td>7.1 Causes &bull; 7.2 Storm Centres, Leadership &amp; Causes of Failure &bull; 7.3 Historiographical Perspectives &amp; Queen''s Proclamation (1858)</td></tr>
    <tr><td><strong>08</strong></td><td><strong>Socio-Religious Reform Movements (19th &amp; 20th Century)</strong></td><td>8.1 Brahmo Samaj, Arya Samaj, Prarthana Samaj &amp; Ramakrishna Mission &bull; 8.2 Anti-Caste &amp; Women''s Emancipation &bull; 8.3 Muslim, Sikh &amp; Parsi Reforms</td></tr>
    <tr><td><strong>09</strong></td><td><strong>Growth of Modern Education, Indian Press &amp; Cultural Policy</strong></td><td>9.1 Charter Act 1813 to Wardha Scheme &bull; 9.2 Indian Press, Vernacular Press Act (1878) &amp; Freedom Struggle</td></tr>
    <tr><td><strong>10</strong></td><td><strong>Indian National Movement — Phase I: Moderate Era (1858–1905)</strong></td><td>10.1 Rise of Modern Nationalism &amp; Pre-Congress Bodies &bull; 10.2 Foundation of INC (1885) &bull; 10.3 Moderate Ideology &amp; Assessment</td></tr>
    <tr><td><strong>11</strong></td><td><strong>Indian National Movement — Phase II: Extremist Era (1905–1918)</strong></td><td>11.1 Partition of Bengal, Swadeshi &amp; Surat Split &bull; 11.2 Morley-Minto (1909), Revolutionaries (Phase I) &amp; Ghadar &bull; 11.3 Home Rule &amp; Lucknow Pact (1916)</td></tr>
    <tr><td><strong>12</strong></td><td><strong>Indian National Movement — Phase III: Gandhian Era (1919–1939)</strong></td><td>12.1 Emergence of Gandhi &amp; Rowlatt &bull; 12.2 Montford &amp; NCM &bull; 12.3 Swarajists &amp; HRA/HSRA &bull; 12.4 Simon, Nehru Report &amp; CDM &bull; 12.5 RTCs, Poona Pact &amp; GoI Act 1935 &bull; 12.6 Congress Ministries</td></tr>
    <tr><td><strong>13</strong></td><td><strong>Indian National Movement — Phase IV: Freedom &amp; Partition (1939–1947)</strong></td><td>13.1 WWII, August Offer &amp; Cripps &bull; 13.2 Quit India &amp; Subhas Bose/INA &bull; 13.3 Wavell, RIN Mutiny &amp; Cabinet Mission &bull; 13.4 Mountbatten Plan, Partition &amp; Integration</td></tr>
    <tr><td><strong>14</strong></td><td><strong>Princely States &amp; Evolution of Nationalist Foreign Policy</strong></td><td>14.1 British Policy Towards Princely States &amp; Praja Mandals &bull; 14.2 Nationalist Foreign Policy Foundations</td></tr>
  </tbody>
</table>

<blockquote><strong>How to Use This Course Material:</strong> Download the official <strong>Cover &amp; Contents PDF</strong> using the <em>Download PDF</em> button above, then study each chapter sequentially using its <strong>Study Material</strong>, <strong>Quick Revision Notes</strong>, <strong>2015–2026 UPSC PYQs</strong>, and <strong>Prelims + Mains Practice Questions</strong>.</blockquote>',
  'Notutorr • Modern Indian History',
  'www.notutorr.com',
  '/learning-space/modern-history/00_Contents_Modern_Indian_History.pdf',
  '00_Contents_Modern_Indian_History.pdf',
  1,
  'published',
  1
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  html_content = EXCLUDED.html_content,
  pdf_url = EXCLUDED.pdf_url,
  source_docx_name = EXCLUDED.source_docx_name,
  status = 'published',
  updated_at = NOW();

INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
VALUES (
  'res-ih-mod3-ch00-notes',
  'ih-mod3-ch-00',
  'notes',
  'Free',
  TRUE,
  '{"title":"Modern Indian History — Contents","subtitle":"Complete Module Contents & Sub-Contents Index (Prelims & Mains GS Paper I)","readTime":"5 min read","lastUpdated":"December 2026","pdfFileName":"00_Contents_Modern_Indian_History.pdf","pdfDataUrl":"/learning-space/modern-history/00_Contents_Modern_Indian_History.pdf","fileUrl":"/learning-space/modern-history/00_Contents_Modern_Indian_History.pdf","fileType":"pdf","sections":[]}'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  is_available = TRUE,
  payload = EXCLUDED.payload,
  updated_at = NOW();


INSERT INTO ls_study_materials (id, subject_id, module_id, chapter_id, title, description, keywords, html_content, header_text, footer_text, pdf_url, source_docx_name, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-notes',
  'indian-history',
  'indian-history-mod-03',
  'ih-mod3-ch-01',
  'Chapter 01: Decline of the Mughal Empire & 18th-Century India',
  'Later Mughals (1707–1857), Structural Causes of Decline, Regional States & 18th-Century Economy and Culture',
  'later mughals, decline of mughal empire, 18th century india, regional states, panipat 1761, jagirdari crisis',
  '<h2>1.1. Later Mughals (1707–1857) &amp; Structural Causes of Mughal Decline</h2>
<p>The death of <strong>Aurangzeb in 1707</strong> marked a decisive watershed in Indian history. Within five decades, the vast centralized empire built by Akbar, Jahangir, Shah Jahan, and Aurangzeb disintegrated into a mosaic of autonomous regional polities. While the Mughal dynasty survived nominally until the Revolt of 1857, real political sovereignty had shifted away from Delhi by the mid-18th century.</p>

<h3>Chronology of the Later Mughals (1707–1857)</h3>
<table>
  <thead>
    <tr>
      <th>Emperor (Reign)</th>
      <th>Key Political Events &amp; UPSC High-Yield Facts</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bahadur Shah I / Muazzam</strong><br/>(1707–1712)</td>
      <td>Adopted a policy of compromise and conciliation; called <em>Shah-i-Bekhabar</em> by Khafi Khan. Released Maratha prince <strong>Shahu</strong> (1707), granted <em>Sardeshmukhi</em> (not <em>Chauth</em>) of Deccan to Marathas, made peace with Rajput rulers (Ajit Singh &amp; Jai Singh), and reconciled with Guru Gobind Singh before clashing with <strong>Banda Bahadur</strong>.</td>
    </tr>
    <tr>
      <td><strong>Jahandar Shah</strong><br/>(1712–1713)</td>
      <td>First puppet ruler, installed by noble <strong>Zulfiqar Khan</strong>. Abolished <strong>Jizyah</strong>, introduced the destructive <strong>Izara (revenue farming)</strong> system, and granted <em>Chauth</em> &amp; <em>Sardeshmukhi</em> of Deccan to Marathas. Defeated by Farrukhsiyar with help from the Sayyid Brothers.</td>
    </tr>
    <tr>
      <td><strong>Farrukhsiyar</strong><br/>(1713–1719)</td>
      <td>Ascended with support of the <strong>Sayyid Brothers</strong> (Abdullah Khan &amp; Hussain Ali Khan — known as <em>Kingmakers</em>). Issued the landmark <strong>Royal Farman of 1717</strong> (called the <em>Magna Carta of the English East India Company</em>) granting duty-free trade in Bengal, Gujarat, and Hyderabad via <em>Dastaks</em>. Executed Banda Bahadur (1716). Later blinded and killed by the Sayyid Brothers.</td>
    </tr>
    <tr>
      <td><strong>Muhammad Shah ''Rangeela''</strong><br/>(1719–1748)</td>
      <td>Overthrew the Sayyid Brothers with Nizam-ul-Mulk''s help. Witnessed the irreversible fragmentation of the empire: autonomous states of <strong>Hyderabad (1724)</strong>, <strong>Awadh (1722)</strong>, and <strong>Bengal</strong> emerged. Suffered the catastrophic <strong>Invasion of Nadir Shah (1739)</strong> after the <em>Battle of Karnal</em> (looting of Peacock Throne &amp; Koh-i-Noor).</td>
    </tr>
    <tr>
      <td><strong>Ahmad Shah</strong><br/>(1748–1754)</td>
      <td>Faced repeated invasions by <strong>Ahmad Shah Abdali</strong> (Durrani), ceding Punjab and Multan to the Afghans. Real power lay with Queen Mother Udham Bai and Wazir Imad-ul-Mulk.</td>
    </tr>
    <tr>
      <td><strong>Alamgir II</strong><br/>(1754–1759)</td>
      <td>Reign coincided with the <strong>Battle of Plassey (1757)</strong> and Abdali''s sack of Delhi (1757). Murdered by his Wazir Imad-ul-Mulk.</td>
    </tr>
    <tr>
      <td><strong>Shah Alam II / Ali Gauhar</strong><br/>(1759–1806)</td>
      <td>Fought in the <strong>Battle of Buxar (1764)</strong> alongside Mir Qasim and Shuja-ud-daulah; signed the <strong>Treaty of Allahabad (1765)</strong> granting the <em>Diwani</em> of Bengal, Bihar, and Orissa to the English East India Company in return for an annual pension of Rs. 26 lakh. Blinded by Ghulam Qadir (1788); became a British pensioner after Lord Lake captured Delhi (1803).</td>
    </tr>
    <tr>
      <td><strong>Akbar II</strong><br/>(1806–1837)</td>
      <td>Conferred the title of <strong>''Raja''</strong> on Ram Mohan Roy and sent him to England (1830) to plead for an increase in the imperial pension. East India Company stopped minting coins in the Mughal emperor''s name in 1835.</td>
    </tr>
    <tr>
      <td><strong>Bahadur Shah Zafar II</strong><br/>(1837–1857)</td>
      <td>Last Mughal emperor and noted Urdu poet. Proclaimed symbolic leader of the <strong>Revolt of 1857</strong>; captured by the British, tried, and deported to <strong>Rangoon</strong> (died 1862), formally ending the Mughal Empire.</td>
    </tr>
  </tbody>
</table>

<h3>Structural Causes of the Decline of the Mughal Empire</h3>
<ul>
  <li><strong>1. The Jagirdari &amp; Mansabdari Crisis (<em>Bejagiri</em>):</strong> Rapid inflation in the number of Mansabdars after Aurangzeb''s Deccan conquests outstripped available fertile <em>Jagir</em> lands. Intense competition led to short tenures, forcing Jagirdars to rack-rent peasants, triggering agrarian revolts (Jats, Satnamis, Sikhs).</li>
  <li><strong>2. Aurangzeb''s Deccan Policy &amp; Over-Extension:</strong> The 25-year Deccan campaign (annexation of Bijapur in 1686 and Golconda in 1687) drained the imperial treasury, destroyed administrative control in North India, and brought the Mughals into an unwinnable war of attrition against Maratha guerrilla tactics.</li>
  <li><strong>3. Wars of Succession &amp; Factional Nobility:</strong> Absence of a fixed law of primogeniture caused bloody succession wars after every reign. The Mughal nobility fractured into selfish ethnic-regional cliques — <strong>Turani</strong> (Central Asian Sunnis), <strong>Irani</strong> (Persian Shias), and <strong>Hindustani</strong> (Indian Muslims &amp; Rajputs) — paralyzing central decision-making.</li>
  <li><strong>4. Economic Drain &amp; Izara (Revenue Farming):</strong> Shifting from direct revenue assessment to auctioning revenue collection rights (<em>Izara</em>) ruined peasant agriculture while enriching intermediaries and local zamindars.</li>
  <li><strong>5. External Invasions (Nadir Shah &amp; Abdali):</strong> Nadir Shah''s invasion (1739) exposed the hollowness of Mughal military prestige; Ahmad Shah Abdali''s seven invasions (1748–1767) devastated northwestern India and broke Maratha hegemony at Panipat (1761).</li>
  <li><strong>6. Technological &amp; Naval Stagnation:</strong> Failure to modernize artillery, infantry discipline, and maritime capability left Indian powers vulnerable to European joint-stock companies armed with superior flintlock muskets, mobile field artillery, and blue-water navies.</li>
</ul>

<blockquote><strong>Historiographical Perspectives (High-Yield for UPSC Mains):</strong><br/>
&bull; <strong>Aligarh School (Structural Crisis):</strong> <em>Satish Chandra</em> emphasized the <strong>Jagirdari Crisis</strong>, while <em>Irfan Habib</em> highlighted the <strong>Agrarian Crisis</strong> caused by excessive land revenue extraction.<br/>
&bull; <strong>Revisionist School (Regional Decentralization):</strong> Historians like <em>Muzaffar Alam</em> and <em>C.A. Bayly</em> argue that the 18th century was <strong>not</strong> a universal "Dark Age"; rather, decline at the Mughal centre coincided with vigorous regional commercialization, state-building, and vibrant gentry-banker coalitions in Bengal, Awadh, and Western India.</blockquote>

<h2>1.2. Rise of Regional States in the 18th Century</h2>
<p>As imperial authority receded, India witnessed the emergence of robust regional states. Modern historians classify these 18th-century polities into <strong>three distinct categories</strong> — a classification frequently tested in both UPSC Prelims and Mains.</p>

<h3>Master Classification of 18th-Century Regional States</h3>
<table>
  <thead>
    <tr>
      <th>Category</th>
      <th>State &amp; Founder</th>
      <th>Capital / Core</th>
      <th>Key Administrative, Economic &amp; Military Features</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Successor States</strong><br/><em>(Mughal governors who turned autonomous while keeping nominal allegiance to Delhi)</em></td>
      <td><strong>Bengal</strong><br/>Murshid Quli Khan (1717)</td>
      <td>Murshidabad</td>
      <td>Reorganized revenue via <em>Mal Zamini</em> (revenue farming with local zamindars); gave <em>Taccavi</em> loans to peasants; supported Hindu-Muslim administrative harmony and the powerful <strong>Jagat Seth</strong> banking house. Succeeded by Shuja-ud-din, Alivardi Khan, and Siraj-ud-daulah.</td>
    </tr>
    <tr>
      <td><strong>Successor States</strong></td>
      <td><strong>Hyderabad</strong><br/>Nizam-ul-Mulk Asaf Jah I (1724)</td>
      <td>Hyderabad</td>
      <td>Established the Asaf Jahi dynasty after defeating Mubariz Khan at the <em>Battle of Shakar-Kheda (1724)</em>. Followed religious tolerance (appointed Puran Chand as Diwan), curbed corrupt zamindars, and created a well-disciplined army.</td>
    </tr>
    <tr>
      <td><strong>Successor States</strong></td>
      <td><strong>Awadh</strong><br/>Saadat Khan Burhan-ul-Mulk (1722)</td>
      <td>Faizabad / Lucknow</td>
      <td>Subdued rebellious zamindars, reformed revenue assessment to protect peasants, and laid foundations of the syncretic <strong>Lucknow (Ganga-Jamuni) Tehzeeb</strong>. Succeeded by Safdar Jang and Shuja-ud-daulah (who fought at Panipat 1761 &amp; Buxar 1764).</td>
    </tr>
    <tr>
      <td><strong>Successor / Autonomous Subah</strong></td>
      <td><strong>Carnatic (Nizamat of Arcot)</strong><br/>Saadatullah Khan (c. 1710)</td>
      <td>Arcot</td>
      <td><strong>UPSC Prelims 2021 Trap:</strong> The Nizamat of Arcot was originally a Mughal subah/deputy-governorship that became autonomous under Saadatullah Khan and Dost Ali — it did <em>not</em> emerge out of Hyderabad State, though the Nizam claimed nominal overlordship. Became the primary theatre of Anglo-French Carnatic Wars.</td>
    </tr>
    <tr>
      <td><strong>Rebel / New States</strong><br/><em>(Carved out through armed defiance against Mughal authority)</em></td>
      <td><strong>Marathas</strong><br/>Peshwas: Balaji Vishwanath, Baji Rao I, Balaji Baji Rao</td>
      <td>Satara / Pune</td>
      <td>Transformed into an all-India confederacy (Peshwa at Pune, Gaekwad at Baroda, Bhonsle at Nagpur, Holkar at Indore, Scindia at Gwalior). Collected <em>Chauth</em> (25%) and <em>Sardeshmukhi</em> (10%). Suffered a decisive setback at the <strong>Third Battle of Panipat (1761)</strong> against Ahmad Shah Abdali.</td>
    </tr>
    <tr>
      <td><strong>Rebel / New States</strong></td>
      <td><strong>Sikhs (Punjab)</strong><br/>Banda Bahadur &rarr; 12 Misls &rarr; Maharaja Ranjit Singh (Sukerchakia Misl)</td>
      <td>Lahore / Amritsar</td>
      <td>After Banda Bahadur''s execution (1716), Sikhs organized into 12 confederacies (<em>Misls</em>). <strong>Ranjit Singh (1799–1839)</strong> unified Punjab, modernized the <em>Fauj-i-Khas</em> with European officers (Ventura, Allard), and signed the <em>Treaty of Amritsar (1809)</em> with the British.</td>
    </tr>
    <tr>
      <td><strong>Rebel / New States</strong></td>
      <td><strong>Jats &amp; Rohilkhand</strong><br/>Churaman, Suraj Mal (Jats); Ali Muhammad Khan (Rohillas)</td>
      <td>Bharatpur / Aonla-Bareilly</td>
      <td><strong>Suraj Mal</strong> ("Plato of the Jat tribe") built Bharatpur into a wealthy agrarian state. <strong>Rohilkhand</strong> was founded by Afghan Rohillas (Ali Muhammad Khan) in the Himalayan foothills during Mughal collapse (<em>not</em> out of Abdali''s conquests — UPSC Prelims 2021).</td>
    </tr>
    <tr>
      <td><strong>Independent Kingdoms</strong><br/><em>(Rose outside or on the margins of direct Mughal administration)</em></td>
      <td><strong>Mysore</strong><br/>Wodeyars &rarr; Haider Ali (1761) &amp; Tipu Sultan</td>
      <td>Seringapatam</td>
      <td>Emerged out of the <strong>Vijayanagara Empire</strong> (verified UPSC Prelims 2021). Haider Ali established a modern arsenal at <strong>Dindigul</strong> with French aid; Tipu Sultan introduced state trading, sericulture, calendar/coinage reforms, and rocket artillery (<em>Mysorean Rockets</em>).</td>
    </tr>
    <tr>
      <td><strong>Independent Kingdoms</strong></td>
      <td><strong>Kerala (Travancore)</strong><br/>King Martanda Varma (1729–1758)</td>
      <td>Padmanabhapuram / Trivandrum</td>
      <td>Unified Travancore, built a modern European-trained standing army, and decisively defeated the Dutch East India Company at the <strong>Battle of Colachel (1741)</strong> — ending Dutch political ambitions in India.</td>
    </tr>
    <tr>
      <td><strong>Independent Kingdoms</strong></td>
      <td><strong>Rajput States</strong><br/>Sawai Jai Singh of Amber (1699–1743)</td>
      <td>Jaipur</td>
      <td>Founded the planned city of <strong>Jaipur</strong>; built five astronomical observatories (<em>Jantar Mantars</em>) at Delhi, Jaipur, Ujjain, Varanasi, and Mathura; translated Euclid''s <em>Elements of Geometry</em> into Sanskrit.</td>
    </tr>
  </tbody>
</table>

<h3>Significance of the Third Battle of Panipat (14 January 1761)</h3>
<p>Fought between the <strong>Marathas</strong> (led by Sadashivrao Bhau) and <strong>Ahmad Shah Abdali</strong> (allied with Shuja-ud-daulah of Awadh and Najib-ud-daulah of Rohilkhand), the Third Battle of Panipat did <em>not</em> decide who would rule India, but rather <strong>who would NOT rule India</strong>. It shattered the Maratha dream of becoming the pan-Indian successor to the Mughals, created a power vacuum in Northern India, and cleared the path for the English East India Company — already triumphant at Plassey (1757) and soon victorious at Buxar (1764) — to establish supremacy.</p>

<h2>1.3. 18th-Century Indian Economy, Society &amp; Culture</h2>

<h3>Economic Conditions: Resilience Amid Political Instability</h3>
<ul>
  <li><strong>Global Manufacturing Powerhouse:</strong> Despite central political breakdown, India remained one of the world''s largest exporters of fine textiles (Dacca muslin, Bengal silk, Coromandel chintz, Gujarat calicoes), saltpetre, indigo, and spices. Because India imported very little from Europe, it remained a <strong>"sink of the world''s precious metals"</strong> (gold and silver bullion) until the post-Plassey drain began.</li>
  <li><strong>Sophisticated Credit &amp; Banking:</strong> Indigenous banking houses — most famously the <strong>Jagat Seths</strong> of Bengal, Chettiars in the South, and Bohras/Banias in Gujarat — operated pan-Indian credit networks via <strong>Hundis</strong> (bills of exchange), financing both trade and state revenue remittances.</li>
  <li><strong>Agrarian Stagnation:</strong> Unlike vibrant merchant towns, rural agriculture suffered from backward techniques, crushing revenue demands under <em>Izara</em>, frequent warfare, and lack of capital investment by zamindars.</li>
</ul>

<h3>Society, Gender, Education &amp; Cultural Synthesis</h3>
<ul>
  <li><strong>Social Stratification:</strong> Society remained deeply stratified along caste lines (rigid endogamy, untouchability, caste panchayats) among Hindus and class/sectarian divisions (<em>Ashraf</em> vs. <em>Ajlaf</em>) among Muslims. However, communal harmony at the everyday cultural level remained remarkably strong.</li>
  <li><strong>Position of Women:</strong> Patriarchal norms prevailed — child marriage, <em>Purdah</em>, polygamy, and <em>Sati</em> (especially in Bengal, Rajputana, and Central India) persisted. Notably, <strong>Raja Sawai Jai Singh of Amber</strong> and <strong>Maratha leader Parshuram Bhau</strong> made early, localized efforts to promote widow remarriage.</li>
  <li><strong>Education:</strong> Elementary education was imparted through <em>Pathshalas</em> (Hindu) and <em>Maktabs</em> (Muslim), and higher learning through <em>Chatuspathis/Tols</em> and <em>Madrasas</em>. While literacy among administrative castes was respectable, curriculum remained traditional and largely detached from modern physical sciences and European technological advances.</li>
  <li><strong>Vibrant Cultural Flowering:</strong> Far from being a cultural wasteland, the 18th century witnessed the golden age of <strong>Urdu poetry</strong> (Mir Taqi Mir, Sauda, Nazir Akbarabadi), growth of <strong>Malayalam</strong> (Kunchan Nambiar), <strong>Punjabi</strong> (Waris Shah''s <em>Heer Ranjha</em>), <strong>Sindhi</strong> (Shah Abdul Latif''s <em>Risalo</em>), and <strong>Bengali</strong> literature, alongside the zenith of <strong>Kangra and Rajput miniature paintings</strong>, <strong>Kathak</strong> dance in Lucknow, and architectural gems like the <strong>Bara Imambara</strong> (Asaf-ud-daulah, 1784).</li>
</ul>

<blockquote><strong>UPSC Mains Analytical Verdict — Was the 18th Century a "Dark Age"?</strong><br/>
A balanced UPSC Mains conclusion must reject the colonial caricature of the 18th century as a uniform "Dark Age" (used to justify British rule as a civilizing mission). Politically, it was indeed a century of <strong>fragmented polity</strong> and military vulnerability; yet economically and culturally, it demonstrated <strong>regional resilience, commercial dynamism, and syncretic cultural vitality</strong>. The tragedy of mid-18th-century India was not economic collapse, but the inability of its regional states to forge a unified political-military confederation against European mercantile imperialism.</blockquote>',
  'Notutorr • Modern Indian History',
  'www.notutorr.com',
  '/learning-space/modern-history/Chapter_01_Decline_of_the_Mughal_Empire_Study_Material.pdf',
  'Chapter_01_Decline_of_the_Mughal_Empire_Study_Material.pdf',
  1,
  'published',
  1
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  html_content = EXCLUDED.html_content,
  pdf_url = EXCLUDED.pdf_url,
  source_docx_name = EXCLUDED.source_docx_name,
  status = 'published',
  updated_at = NOW();

INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
VALUES (
  'res-ih-mod3-ch01-notes',
  'ih-mod3-ch-01',
  'notes',
  'Free',
  TRUE,
  '{"title":"Chapter 01: Decline of the Mughal Empire & 18th-Century India","subtitle":"Modern Indian History • Comprehensive Study Material (UPSC CSE Prelims & Mains GS Paper I)","readTime":"18 min read","lastUpdated":"December 2026","pdfFileName":"Chapter_01_Decline_of_the_Mughal_Empire_Study_Material.pdf","pdfDataUrl":"/learning-space/modern-history/Chapter_01_Decline_of_the_Mughal_Empire_Study_Material.pdf","fileUrl":"/learning-space/modern-history/Chapter_01_Decline_of_the_Mughal_Empire_Study_Material.pdf","fileType":"pdf","sections":[]}'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  is_available = TRUE,
  payload = EXCLUDED.payload,
  updated_at = NOW();

INSERT INTO ls_revision_notes (id, subject_id, module_id, chapter_id, title, summary, sections_json, html_content, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-rev',
  'indian-history',
  'indian-history-mod-03',
  'ih-mod3-ch-01',
  'Chapter 01: Decline of the Mughal Empire & 18th-Century India — Quick Revision Notes',
  'High-Yield Chronology, 3-Category Regional States Cheat Sheet, Prelims Traps & Mains Historians',
  '[]'::jsonb,
  '<h2>Rapid-Fire Chronology (1707–1857)</h2>
<table>
  <thead>
    <tr><th style="width: 16%;">Year</th><th style="width: 84%;">High-Yield Milestone</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1707</strong></td><td>Death of Aurangzeb; Bahadur Shah I ascends; releases Maratha prince Shahu.</td></tr>
    <tr><td><strong>1717</strong></td><td><strong>Farrukhsiyar''s Royal Farman</strong> (<em>Magna Carta of EIC</em>) — duty-free trade via <em>Dastaks</em> in Bengal, Gujarat &amp; Hyderabad; Murshid Quli Khan becomes Subedar of Bengal.</td></tr>
    <tr><td><strong>1722 &amp; 1724</strong></td><td>Saadat Khan founds autonomous <strong>Awadh (1722)</strong>; Nizam-ul-Mulk defeats Mubariz Khan at Battle of Shakar-Kheda to found <strong>Hyderabad (1724)</strong>.</td></tr>
    <tr><td><strong>1739</strong></td><td><strong>Nadir Shah</strong> defeats Muhammad Shah at <em>Battle of Karnal</em>; sacks Delhi (Peacock Throne &amp; Koh-i-Noor looted).</td></tr>
    <tr><td><strong>1741</strong></td><td><strong>Battle of Colachel:</strong> King Martanda Varma of Travancore decisively defeats the Dutch East India Company.</td></tr>
    <tr><td><strong>1761</strong></td><td><strong>Third Battle of Panipat:</strong> Ahmad Shah Abdali defeats Marathas (Sadashivrao Bhau) — shatters Maratha bid for all-India empire; Haider Ali becomes de facto ruler of Mysore.</td></tr>
    <tr><td><strong>1764–1765</strong></td><td><strong>Battle of Buxar (1764)</strong> &rarr; <strong>Treaty of Allahabad (1765)</strong>: Shah Alam II grants <em>Diwani</em> of Bengal, Bihar &amp; Orissa to EIC.</td></tr>
    <tr><td><strong>1803 &amp; 1857</strong></td><td>Lord Lake occupies Delhi (1803); Bahadur Shah Zafar II deported to Rangoon after 1857 Revolt.</td></tr>
  </tbody>
</table>

<h2>3-Category Regional States Cheat Sheet</h2>
<ul>
  <li><strong>1. Successor States (Autonomous Mughal Provinces):</strong> <strong>Bengal</strong> (Murshid Quli Khan), <strong>Hyderabad</strong> (Nizam-ul-Mulk), <strong>Awadh</strong> (Saadat Khan), <strong>Carnatic/Arcot</strong> (Saadatullah Khan).</li>
  <li><strong>2. Rebel / New States (Anti-Mughal Uprisings):</strong> <strong>Marathas</strong> (Peshwas), <strong>Sikhs</strong> (Banda Bahadur &rarr; 12 Misls &rarr; Ranjit Singh), <strong>Jats</strong> (Churaman, Suraj Mal of Bharatpur), <strong>Rohilkhand</strong> (Ali Muhammad Khan).</li>
  <li><strong>3. Independent Kingdoms:</strong> <strong>Mysore</strong> (emerged from Vijayanagara; Haider Ali &amp; Tipu Sultan), <strong>Kerala/Travancore</strong> (Martanda Varma), <strong>Rajputs</strong> (Sawai Jai Singh of Amber).</li>
</ul>

<h2>Prelims Traps &amp; High-Yield Facts</h2>
<ul>
  <li><strong>Nizamat of Arcot (UPSC 2021):</strong> Did <em>NOT</em> emerge out of Hyderabad State — it was an independent Mughal subah/deputy-governorship that became autonomous under Saadatullah Khan.</li>
  <li><strong>Mysore Kingdom (UPSC 2021):</strong> Emerged out of the <strong>Vijayanagara Empire</strong> (Wodeyars were Vijayanagara feudatories).</li>
  <li><strong>Rohilkhand (UPSC 2021):</strong> Formed by Ali Muhammad Khan during Mughal collapse — <em>NOT</em> out of territories occupied by Ahmad Shah Durrani.</li>
  <li><strong>Izara System:</strong> Revenue farming introduced by Zulfiqar Khan under Jahandar Shah (1712–13) — severely harmed peasantry.</li>
  <li><strong>Title ''Raja'' to Ram Mohan Roy:</strong> Given by <strong>Akbar II</strong> (not Shah Alam II or Bahadur Shah II).</li>
  <li><strong>5 Jantar Mantars (Sawai Jai Singh):</strong> Delhi, Jaipur, Ujjain, Varanasi, and Mathura.</li>
</ul>

<blockquote><strong>Mains GS Paper I Power Keywords &amp; Historians:</strong><br/>
&bull; <em>Keywords:</em> "Spectre of fragmented polity", "Bejagiri / Jagirdari crisis", "Ganga-Jamuni Tehzeeb", "Sink of world''s precious metals", "Hundi credit network", "Decentralization vs. Dark Age debate".<br/>
&bull; <em>Historians to Cite:</em> <strong>Satish Chandra</strong> (Jagirdari crisis), <strong>Irfan Habib</strong> (Agrarian crisis), <strong>Muzaffar Alam &amp; C.A. Bayly</strong> (Revisionist regional dynamism thesis).</blockquote>',
  1,
  'published',
  1
)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  summary = EXCLUDED.summary,
  html_content = EXCLUDED.html_content,
  status = 'published',
  updated_at = NOW();

INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
VALUES (
  'res-ih-mod3-ch01-rev',
  'ih-mod3-ch-01',
  'revision-notes',
  'Free',
  TRUE,
  '{"title":"Chapter 01: Decline of the Mughal Empire & 18th-Century India — Quick Revision Notes","subtitle":"Last-Mile Prelims & Mains Revision Synopsis","readTime":"5 min quick glance","lastUpdated":"December 2026","pdfFileName":"Chapter_01_Decline_of_the_Mughal_Empire_Revision_Notes.pdf","pdfDataUrl":"/learning-space/modern-history/Chapter_01_Decline_of_the_Mughal_Empire_Revision_Notes.pdf","fileUrl":"/learning-space/modern-history/Chapter_01_Decline_of_the_Mughal_Empire_Revision_Notes.pdf","fileType":"pdf","sections":[]}'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET
  is_available = TRUE,
  payload = EXCLUDED.payload,
  updated_at = NOW();


INSERT INTO ls_pyq_questions (id, subject_id, module_id, chapter_id, paper, exam_year, exam_stage, question_type, statement, options_json, correct_option, explanation, model_answer, marks, word_limit, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-pyq-pre-2021-1', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'GS Prelims Paper I', 2021, 'prelims', 'mcq',
  'With reference to Indian history, which of the following statements is/are correct?
1. The Nizamat of Arcot emerged out of Hyderabad State.
2. The Mysore Kingdom emerged out of Vijayanagara Empire.
3. Rohilkhand Kingdom was formed out of the territories occupied by Ahmad Shah Durrani.
Select the correct answer using the code given below:', '["(a) 1 and 2","(b) 2 only","(c) 2 and 3","(d) 3 only"]'::jsonb, 1,
  'Statement 1 is incorrect: The Nizamat of Arcot (Carnatic) was originally an independent Mughal subah/deputy-governorship that became autonomous under Saadatullah Khan; it did not emerge out of Hyderabad State. Statement 2 is correct: Mysore emerged as a feudatory kingdom out of the Vijayanagara Empire under the Wodeyar dynasty. Statement 3 is incorrect: Rohilkhand was established by Afghan Rohillas (Ali Muhammad Khan) in the Himalayan foothills during the collapse of Mughal authority after Nadir Shah''s invasion, not out of territories occupied by Ahmad Shah Durrani.', NULL,
  2, NULL, 'High-Yield',
  '["modern-history","chapter-01","18th-century"]'::jsonb, 1, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  model_answer = EXCLUDED.model_answer,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_pyq_questions (id, subject_id, module_id, chapter_id, paper, exam_year, exam_stage, question_type, statement, options_json, correct_option, explanation, model_answer, marks, word_limit, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-pyq-mains-2017-1', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'GS Paper I', 2017, 'mains', 'descriptive',
  'Clarify how mid-eighteenth century India was beset with the spectre of a fragmented polity.', '[]'::jsonb, NULL,
  'Analyze the collapse of centralized Mughal authority post-1707, the proliferation of competing regional states (Successor, Rebel, and Independent), internecine warfare, and how the absence of a pan-Indian political centre enabled European commercial companies to establish political dominance.', 'INTRODUCTION: Following Aurangzeb''s death (1707) and Nadir Shah''s invasion (1739), mid-18th-century India transitioned from a centralized Mughal imperium into a fragmented polity marked by competing regional sovereignties.

CORE DIMENSIONS:
1. Collapse of Imperial Centre: Weak Later Mughals, succession wars, factional nobility (Turani, Irani, Hindustani), and the Jagirdari-Mansabdari crisis (Satish Chandra) hollowed out Delhi''s authority.
2. Proliferation of Regional States: Emergence of Successor States (Bengal, Awadh, Hyderabad, Carnatic), Rebel States (Marathas, Sikhs, Jats, Rohillas), and Independent Kingdoms (Mysore, Travancore, Rajputs) with divergent strategic goals.
3. Internecine Conflicts & Panipat (1761): Mutual rivalries (Marathas vs. Nizam/Mysore/Awadh) prevented a united front; the Third Battle of Panipat (1761) shattered the Maratha bid to become the pan-Indian successor.
4. Opening for European Powers: Factional succession disputes in Carnatic, Hyderabad, and Bengal allowed the British and French East India Companies to act as kingmakers, culminating in Plassey (1757) and Buxar (1764).

CONCLUSION: While revisionist historians (Muzaffar Alam, C.A. Bayly) highlight regional economic dynamism, the inability of 18th-century Indian states to build a unified political-military confederation proved fatal against British colonialism.',
  10, 150, 'Moderate',
  '["modern-history","chapter-01","18th-century"]'::jsonb, 2, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  model_answer = EXCLUDED.model_answer,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
VALUES (
  'res-ih-mod3-ch01-pyqs',
  'ih-mod3-ch-01',
  'pyqs',
  'Free',
  TRUE,
  '{"hasPYQs":true,"prelims":[],"mains":[]}'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET is_available = TRUE, updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-01', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Consider the following statements regarding the Royal Farman of 1717 issued by Mughal Emperor Farrukhsiyar:
1. It granted the English East India Company duty-free trade privileges in Bengal, Gujarat, and Hyderabad.
2. It empowered Company officials to issue Dastaks (passes) for the movement of goods.
3. It exempted private trade conducted by individual Company servants from internal customs duties.
Which of the statements given above are correct?', '["(a) 1 and 2 only","(b) 2 and 3 only","(c) 1 and 3 only","(d) 1, 2 and 3"]'::jsonb, 0,
  'Statements 1 and 2 are correct. Statement 3 is incorrect: Farrukhsiyar''s Farman exempted only the Company''s corporate trade, NOT the private trade of individual Company servants. The widespread misuse of Dastaks for private trade became a major cause of conflict with the Nawabs of Bengal.', '{}'::jsonb, 'Moderate',
  '["modern-history","chapter-01"]'::jsonb, 1, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-02', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Who among the following Mughal emperors introduced the Izara (revenue farming) system on a wide scale on the advice of his Wazir Zulfiqar Khan?', '["(a) Bahadur Shah I","(b) Jahandar Shah","(c) Farrukhsiyar","(d) Muhammad Shah"]'::jsonb, 1,
  'Jahandar Shah (1712–1713), guided by his powerful Wazir Zulfiqar Khan, promoted the Izara (revenue farming) system, auctioning land revenue collection rights to the highest bidder, which severely oppressed the peasantry.', '{}'::jsonb, 'Foundational',
  '["modern-history","chapter-01"]'::jsonb, 2, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-03', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'With reference to 18th-century Indian regional states, consider the following pairs:
1. Bengal — Murshid Quli Khan
2. Hyderabad — Saadat Khan Burhan-ul-Mulk
3. Awadh — Nizam-ul-Mulk Asaf Jah I
4. Travancore — Martanda Varma
How many of the above pairs are correctly matched?', '["(a) Only one pair","(b) Only two pairs","(c) Only three pairs","(d) All four pairs"]'::jsonb, 1,
  'Only two pairs (1 and 4) are correctly matched. Hyderabad was founded by Nizam-ul-Mulk Asaf Jah I (1724), while Awadh was founded by Saadat Khan Burhan-ul-Mulk (1722) — pairs 2 and 3 are swapped.', '{}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01"]'::jsonb, 3, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-04', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'The Battle of Colachel (1741) is a landmark event in Modern Indian History because:', '["(a) The British decisively defeated the French in South India","(b) King Martanda Varma of Travancore decisively defeated the Dutch East India Company","(c) Nizam-ul-Mulk established independent rule over the Deccan","(d) Haider Ali captured the Malabar coast from the Zamorin of Calicut"]'::jsonb, 1,
  'In the Battle of Colachel (1741), King Martanda Varma of Travancore defeated the Dutch East India Company (VOC), effectively ending Dutch political and military ambitions in India.', '{}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01"]'::jsonb, 4, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-05', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Consider the following statements regarding the "Jagirdari Crisis" (Bejagiri) in the late 17th and early 18th centuries:
1. It arose because the rapid expansion in the number of Mansabdars outstripped the availability of fertile paibaqi (unassigned) jagir lands.
2. Frequent transfers and short tenures incentivized Jagirdars to extract maximum revenue from peasants without investing in agriculture.
Which of the statements given above is/are correct?', '["(a) 1 only","(b) 2 only","(c) Both 1 and 2","(d) Neither 1 nor 2"]'::jsonb, 2,
  'Both statements are correct. Historian Satish Chandra identified the Jagirdari crisis (Bejagiri) as a core structural driver of Mughal decline, triggering both noble factionalism and agrarian revolts.', '{}'::jsonb, 'Moderate',
  '["modern-history","chapter-01"]'::jsonb, 5, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-06', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Which Mughal emperor conferred the title of "Raja" on Ram Mohan Roy and sent him as an envoy to England in 1830?', '["(a) Shah Alam II","(b) Akbar II","(c) Bahadur Shah Zafar II","(d) Alamgir II"]'::jsonb, 1,
  'Mughal Emperor Akbar II (1806–1837) conferred the title of "Raja" on Ram Mohan Roy and sent him to Britain to represent his case for an enhanced imperial pension before the British Crown.', '{}'::jsonb, 'Foundational',
  '["modern-history","chapter-01"]'::jsonb, 6, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-07', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Which of the following cities did NOT have an astronomical observatory (Jantar Mantar) built by Raja Sawai Jai Singh of Amber in the 18th century?', '["(a) Ujjain","(b) Varanasi","(c) Mathura","(d) Agra"]'::jsonb, 3,
  'Sawai Jai Singh built five Jantar Mantar observatories at Delhi, Jaipur, Ujjain, Varanasi, and Mathura — NOT at Agra.', '{}'::jsonb, 'Moderate',
  '["modern-history","chapter-01"]'::jsonb, 7, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-08', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'With reference to the Third Battle of Panipat (1761), consider the following statements:
1. Shuja-ud-daulah of Awadh and Najib-ud-daulah of Rohilkhand allied with Ahmad Shah Abdali against the Marathas.
2. The battle resulted in the permanent establishment of Afghan imperial rule over Delhi.
Which of the statements given above is/are correct?', '["(a) 1 only","(b) 2 only","(c) Both 1 and 2","(d) Neither 1 nor 2"]'::jsonb, 0,
  'Statement 1 is correct. Statement 2 is incorrect: Ahmad Shah Abdali did not stay to establish permanent Afghan imperial rule in Delhi; he returned to Afghanistan after recognizing Shah Alam II as nominal emperor, leaving a power vacuum exploited by the British.', '{}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01"]'::jsonb, 8, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-09', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'In the context of 18th-century Indian economic history, the term "Hundi" referred to:', '["(a) A hereditary land grant given to religious scholars","(b) An indigenous credit instrument and bill of exchange used for trade and remittances","(c) A transit tax levied by Marathas on non-Maratha territories","(d) A coastal customs permit issued by the Portuguese Estado da India"]'::jsonb, 1,
  'Hundis were sophisticated indigenous bills of exchange and credit instruments operated by banking houses such as the Jagat Seths, Chettiars, and Sarrafs to transfer funds safely across 18th-century India.', '{}'::jsonb, 'Moderate',
  '["modern-history","chapter-01"]'::jsonb, 9, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mcq-10', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'prelims', 'Which of the following historians is most closely associated with the "Revisionist" view arguing that the 18th century was an era of regional economic dynamism rather than universal decline?', '["(a) Irfan Habib","(b) Jadunath Sarkar","(c) C.A. Bayly and Muzaffar Alam","(d) M. Athar Ali"]'::jsonb, 2,
  'Revisionist historians such as C.A. Bayly and Muzaffar Alam challenged the "Dark Age" thesis by demonstrating commercial growth, state-building, and vibrant regional economies in Bengal, Awadh, and Western India during the 18th century.', '{}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01"]'::jsonb, 10, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  options_json = EXCLUDED.options_json,
  correct_option = EXCLUDED.correct_option,
  explanation = EXCLUDED.explanation,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mains-01', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'mains', 'The decline of the Mughal Empire was less the result of individual imperial incompetence and more the outcome of deep-seated structural and institutional crises. Critically examine.', '[]'::jsonb, NULL,
  'Balance institutional/structural factors (Jagirdari crisis, agrarian distress, Mansabdari inflation, technological stagnation) against personality-driven explanations (Aurangzeb''s Deccan/religious policies and weak Later Mughals).', '{"marks":"15 Marks","wordLimit":"250 Words","directive":"Critically examine","evaluationCriteria":["Move beyond personality-centric narratives to structural crises","Cite Jagirdari (Satish Chandra) & Agrarian (Irfan Habib) theses","Acknowledge role of external shocks (Nadir Shah, Abdali) & nobility factionalism","Provide a balanced synthesis concluding on systemic over-extension"],"modelFramework":{"introduction":"While colonial and early nationalist historians attributed Mughal decline largely to Aurangzeb''s policies and the weakness of Later Mughals after 1707, modern historiography demonstrates that the empire collapsed primarily under the weight of deep structural and institutional contradictions.","coreArguments":["Jagirdari & Mansabdari Crisis (Satish Chandra): Inflation of Mansabdars after Deccan annexations created acute shortage of fertile jagirs (Bejagiri), sparking noble factionalism (Turani, Irani, Hindustani) and administrative paralysis.","Agrarian Crisis (Irfan Habib): Short jagir tenures and the Izara revenue-farming system intensified peasant exploitation, fueling armed agrarian uprisings by Jats, Satnamis, and Sikhs.","Imperial Over-extension & Financial Drain: The 25-year Deccan campaign exhausted imperial finances while leaving North India vulnerable to regional autonomy.","Role of Individual Agency & External Shocks: Weak leadership of Later Mughals, absence of a law of primogeniture, and invasions by Nadir Shah (1739) and Ahmad Shah Abdali (1761) acted as catalysts that accelerated an already underway structural breakdown.","Technological & Naval Lag: Failure to match European military-fiscal modernization made recovery impossible."],"valueAdditionTip":"Draw a compact 4-node causal flowchart: Mansabdari Inflation -> Bejagiri -> Rack-renting & Peasant Revolts -> Regional Decentralization.","conclusion":"Thus, individual incompetence merely accelerated the collapse; the decisive cause was an agrarian-bureaucratic empire reaching its institutional limits at the exact moment European mercantile capitalism arrived on Indian shores."}}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01","mains-model"]'::jsonb, 101, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  explanation = EXCLUDED.explanation,
  option_explanations_json = EXCLUDED.option_explanations_json,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mains-02', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'mains', 'Was the 18th century in India a "Dark Age" of decay or a period of vibrant regional dynamism? Discuss in light of historical debates.', '[]'::jsonb, NULL,
  'Contrast the traditional "Dark Age" political-decline view with the Revisionist economic-cultural vitality view, arriving at a nuanced synthesis.', '{"marks":"10 Marks","wordLimit":"150 Words","directive":"Discuss","evaluationCriteria":["Define the \"Dark Age\" thesis (colonial & early nationalist view)","Present Revisionist counter-evidence (Muzaffar Alam, C.A. Bayly)","Distinguish political fragmentation from economic & cultural resilience","Conclude with balanced UPSC GS-I synthesis"],"modelFramework":{"introduction":"The characterization of 18th-century India remains one of the most vibrant historiographical debates — pitting the colonial \"Dark Age\" thesis against modern revisionist scholarship highlighting regional dynamism.","coreArguments":["Arguments for Political Decay: Collapse of Mughal central authority, frequent wars of succession, foreign invasions (1739, 1761), and agrarian dislocation in North India created severe political instability.","Arguments for Regional Dynamism (Muzaffar Alam, C.A. Bayly): Successor states (Bengal, Awadh, Hyderabad) and independent kingdoms (Mysore, Travancore) built efficient revenue systems, modernized armies, and fostered thriving regional capitals (Lucknow, Murshidabad, Jaipur).","Economic & Cultural Resilience: India remained a leading global textile exporter (\"sink of precious metals\") backed by Jagat Seth banking and Hundi networks, while witnessing a golden age in Urdu poetry, regional literatures, Kathak, and Kangra paintings."],"valueAdditionTip":"Mention specific cultural/scientific anchors: Sawai Jai Singh''s 5 Jantar Mantars, Travancore''s victory at Colachel (1741), and Bara Imambara (1784).","conclusion":"The 18th century was neither a uniform Dark Age nor an era of unblemished prosperity; it was a dynamic transition where regional vitality coexisted with fatal pan-Indian political fragmentation."}}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01","mains-model"]'::jsonb, 102, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  explanation = EXCLUDED.explanation,
  option_explanations_json = EXCLUDED.option_explanations_json,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_mcq_questions (id, subject_id, module_id, chapter_id, exam_stage, statement, options_json, correct_option, explanation, option_explanations_json, difficulty, tags_json, sort_order, status, version)
VALUES (
  'ih-mod3-ch01-mains-03', 'indian-history', 'indian-history-mod-03', 'ih-mod3-ch-01',
  'mains', 'Analyze how the emergence of 18th-century regional states and the outcome of the Third Battle of Panipat (1761) reshaped India''s political trajectory in favour of the English East India Company.', '[]'::jsonb, NULL,
  'Link the 3 categories of regional states (Successor, Rebel, Independent), their internal limitations and mutual rivalries, and the geopolitical vacuum after Panipat (1761) to British territorial expansion.', '{"marks":"15 Marks","wordLimit":"250 Words","directive":"Analyze","evaluationCriteria":["Classify the 3 types of regional states cleanly","Explain why regional states failed to unite against British expansion","Highlight the precise geopolitical significance of Panipat (1761)","Connect to Plassey (1757), Buxar (1764), and Treaty of Allahabad (1765)"],"modelFramework":{"introduction":"The disintegration of the Mughal Empire spawned three categories of regional polities — Successor States (Bengal, Awadh, Hyderabad), Rebel States (Marathas, Sikhs, Jats), and Independent Kingdoms (Mysore, Travancore, Rajputs) — whose mutual rivalries and the shock of Panipat (1761) inadvertently paved the way for British supremacy.","coreArguments":["Fragmented Sovereignty & Succession Intrigue: Regional courts frequently invited European military intervention to settle domestic succession disputes (Carnatic and Hyderabad), transforming trading companies into kingmakers.","Structural Limitations of Regional States: Despite local administrative reforms (Murshid Quli Khan, Haider Ali), most states remained trapped in traditional agrarian revenue models and lacked a modern pan-Indian diplomatic or naval strategy.","The Turning Point of Panipat (1761): The Marathas were the only indigenous power capable of replacing the Mughals as an all-India empire. Their catastrophic defeat by Ahmad Shah Abdali shattered their prestige and fractured the Maratha confederacy into competing houses (Peshwa, Scindia, Holkar, Bhonsle, Gaekwad).","British Consolidation in the Power Vacuum: While North Indian powers bled at Panipat, the English East India Company consolidated Bengal''s immense revenues after Plassey (1757) and secured legal Diwani rights via the Battle of Buxar (1764) and Treaty of Allahabad (1765)."],"valueAdditionTip":"Quote the classic historical assessment: \"The Third Battle of Panipat did not decide who would rule India, but who would NOT rule India.\"","conclusion":"Ultimately, British conquest was less a triumph over a decaying wasteland and more the strategic exploitation of a fragmented regional state system whose most formidable indigenous contender had been crippled at Panipat."}}'::jsonb, 'High-Yield',
  '["modern-history","chapter-01","mains-model"]'::jsonb, 103, 'published', 1
)
ON CONFLICT (id) DO UPDATE SET
  statement = EXCLUDED.statement,
  explanation = EXCLUDED.explanation,
  option_explanations_json = EXCLUDED.option_explanations_json,
  status = 'published',
  updated_at = NOW();


INSERT INTO ls_chapter_resources (id, chapter_id, resource_type, required_plan, is_available, payload, updated_at)
VALUES (
  'res-ih-mod3-ch01-mcqs',
  'ih-mod3-ch-01',
  'mcqs',
  'Free',
  TRUE,
  '{"prelimsQuestions":[],"mainsPractice":null,"mainsQuestions":[]}'::jsonb,
  NOW()
)
ON CONFLICT (id) DO UPDATE SET is_available = TRUE, updated_at = NOW();
