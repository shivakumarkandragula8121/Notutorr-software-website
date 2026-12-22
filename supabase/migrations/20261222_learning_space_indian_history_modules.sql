-- Clear old dummy Learning Space modules/chapters/resources (preserving ls_subjects)
-- and initialize Indian History with 3 modules (Ancient, Medieval, Modern) + 14 Modern History chapters.

BEGIN;

DELETE FROM ls_student_progress WHERE chapter_id IS NOT NULL;
DELETE FROM ls_chapter_resources WHERE id IS NOT NULL;
DELETE FROM ls_study_materials WHERE id IS NOT NULL;
DELETE FROM ls_revision_notes WHERE id IS NOT NULL;
DELETE FROM ls_learning_videos WHERE id IS NOT NULL;
DELETE FROM ls_pyq_questions WHERE id IS NOT NULL;
DELETE FROM ls_mcq_questions WHERE id IS NOT NULL;
DELETE FROM ls_chapters WHERE id IS NOT NULL;
DELETE FROM ls_modules WHERE id IS NOT NULL;

UPDATE ls_subjects
SET
  description = 'Complete UPSC CSE Indian History curriculum organized into Ancient, Medieval, and Modern Indian History for Prelims and Mains GS Paper I.',
  estimated_hours = 120,
  updated_at = NOW()
WHERE id = 'indian-history';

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
  ('ih-mod3-ch-01', 'indian-history-mod-03', 'indian-history', 1, 'Decline of the Mughal Empire & 18th-Century India', 'Later Mughals (1707–1857), Rise of Regional States & 18th-Century Society and Economy', 60, 1, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-02', 'indian-history-mod-03', 'indian-history', 2, 'Advent of Europeans in India', 'Portuguese, Dutch, English East India Company, French & Anglo-French Carnatic Wars', 45, 2, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-03', 'indian-history-mod-03', 'indian-history', 3, 'British Expansion & Consolidation in India (1757–1856)', 'Plassey, Buxar, Anglo-Mysore, Anglo-Maratha, Sindh, Anglo-Sikh Wars, Subsidiary Alliance & Doctrine of Lapse', 75, 3, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-04', 'indian-history-mod-03', 'indian-history', 4, 'British Administrative, Constitutional & Institutional Framework', 'Constitutional Acts (1773–1858), Civil Services, Army, Police, Judiciary & Post-1857 Administration', 60, 4, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-05', 'indian-history-mod-03', 'indian-history', 5, 'Economic Impact of British Rule in India', 'Land Revenue Systems, De-industrialization, Commercialization of Agriculture & Drain of Wealth Theory', 60, 5, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-06', 'indian-history-mod-03', 'indian-history', 6, 'Civil Rebellions, Tribal, Peasant & Working-Class Movements', 'Early Civil Uprisings, Santhal, Munda, Kol, Peasant Struggles & Trade Unionism', 60, 6, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-07', 'indian-history-mod-03', 'indian-history', 7, 'The Revolt of 1857', 'Causes, Major Storm Centres, Leadership, Failure, Historiography & Queen''s Proclamation (1858)', 50, 7, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-08', 'indian-history-mod-03', 'indian-history', 8, 'Socio-Religious Reform Movements (19th & 20th Century)', 'Brahmo Samaj, Arya Samaj, Anti-Caste & Women''s Emancipation, Muslim, Sikh & Parsi Reforms', 70, 8, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-09', 'indian-history-mod-03', 'indian-history', 9, 'Growth of Modern Education, Indian Press & Cultural Policy', 'Charter Act 1813 to Wardha Scheme, Vernacular Press Act & Role of Press in Freedom Struggle', 45, 9, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-10', 'indian-history-mod-03', 'indian-history', 10, 'Indian National Movement — Phase I: Moderate Era (1858–1905)', 'Rise of Nationalism, Pre-Congress Associations, Foundation of INC & Moderate Ideology', 50, 10, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-11', 'indian-history-mod-03', 'indian-history', 11, 'Indian National Movement — Phase II: Extremist Era (1905–1918)', 'Partition of Bengal, Swadeshi, Surat Split, Morley-Minto, Revolutionaries, Home Rule & Lucknow Pact', 65, 11, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-12', 'indian-history-mod-03', 'indian-history', 12, 'Indian National Movement — Phase III: Gandhian Era (1919–1939)', 'Champaran to Jallianwala Bagh, NCM, Swarajists, Simon Commission, CDM, RTCs, Poona Pact & GoI Act 1935', 90, 12, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-13', 'indian-history-mod-03', 'indian-history', 13, 'Indian National Movement — Phase IV: Freedom & Partition (1939–1947)', 'WWII, August Offer, Cripps, Quit India, INA, Cabinet Mission, Mountbatten Plan & Integration of States', 80, 13, '{}'::jsonb, 'published'),
  ('ih-mod3-ch-14', 'indian-history-mod-03', 'indian-history', 14, 'Princely States & Evolution of Nationalist Foreign Policy', 'British Policy Towards Princely States, Praja Mandal Movements & Nationalist Foreign Policy Foundations', 45, 14, '{}'::jsonb, 'published')
ON CONFLICT (id) DO UPDATE SET
  module_id = EXCLUDED.module_id,
  chapter_number = EXCLUDED.chapter_number,
  title = EXCLUDED.title,
  subheading = EXCLUDED.subheading,
  estimated_minutes = EXCLUDED.estimated_minutes,
  sort_order = EXCLUDED.sort_order,
  status = EXCLUDED.status,
  updated_at = NOW();

COMMIT;
