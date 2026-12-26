---
name: notutorr-upsc-course-material
description: Locked Gold-Standard skill for authoring Notutorr UPSC CSE Course Material — Vision-style Contents, full explanatory textbook Study Material (with diagrams, images, tables, mindmaps), crisp visual Quick Revision Notes, complete 2015–2026 Prelims & Mains PYQs, and UPSC-caliber Model Prelims MCQs & Mains Questions.
---

# Notutorr UPSC CSE Course Material — LOCKED Gold-Standard Skill (13 Skills — Frozen Across All 19 Subjects)

**STATUS: PERMANENTLY LOCKED BY ADMIN (25 Dec 2026) — DO NOT MODIFY OR RELAX UNTIL ALL 19 SUBJECTS ARE COMPLETED.**
**MANDATORY RULE:** Every chapter authored for Notutorr Learning Space (across all 19 UPSC subjects and all modules) MUST strictly obey all 13 locked skills below and pass `node scripts/audit_chapter.mjs`. Never enter "task-completion mode" or compress Study Material into short bulleted summaries.

---

## Skill 1: Vision-Style Contents & Chapter Architecture
- **Clean Notutorr Publication Branding:** Official Notutorr logo header/footer only. **ZERO** mention of AI, agents, bots, or "Notutorr Professor" anywhere in Study Material, Revision Notes, or PDFs.
- **Syllabus-Aligned Hierarchy:** Organize every subject into logical **Modules → Chapters → Numbered Micro-Topics (`1.1`, `1.2`, `1.3`...)** matching Vision IAS / standard UPSC GS Paper I–IV & Prelims syllabus depth.
- **Contents Document (`00_Contents_<Module>.pdf`):** Clean professional cover page + Vision-style Contents & Sub-contents table with `Student Notes:` right margin, uploaded as Chapter 00 (`Contents`) in Supabase and saved in the module folder.
- **Dual Folder Architecture:** Save all generated PDFs identically to:
  1. `F:\My Projects\Notutorr Dashboard\Learning Space\<Subject>\<Module>\`
  2. `F:\My Projects\Notutorr Dashboard\public\learning-space\<module-slug>\`

---

## Skill 2: Full Explanatory Study Material (First-Principles Textbook Depth)
Study Material is for **complete conceptual mastery by a first-time aspirant** — NEVER a short revision summary.
- **Mandatory Pedagogical Arc for Every Major Sub-Topic:**
  1. **Context & Background:** Why did this event/institution/phenomenon arise?
  2. **Deep Mechanism & Core Explanation:** Step-by-step narrative prose explaining *how* and *why* it worked (not terse fragments).
  3. **Causes, Consequences & Structural Impact:** Political, economic, social, cultural, and administrative dimensions.
  4. **Scholarly / Historiographical / Policy Debates:** Multiple perspectives (e.g., Imperialist vs. Nationalist vs. Marxist; Classical vs. Structuralist; Constitutional debates).
  5. **UPSC Prelims Trap Alert & Mains Analytical Takeaway:** Highlight common exam traps and synthesize a high-scoring Mains perspective box.
- **Depth Floor:** **4,000–6,500+ words** per major chapter (~8–12 dense A4 pages in 85/15 white-page print layout). Never compress heavy UPSC chapters (like Revolt of 1857, Socio-Religious Reforms, Gandhian Era, Freedom & Partition, Fundamental Rights, Monetary Policy) below 4,000 words.
- **Pure White-Page Typography:** 85% content column / 15% `Student Notes:` right margin, crisp serif body prose, clear H2/H3 hierarchy, bold key terms, and blockquotes.

---

## Skill 3: Rich Visuals — Maps First, Photos, Flowcharts, Mindmaps & Comparison Tables
**NEVER add 2–3 token images just for namesake.** Every major section must have a purposeful visual that elevates conceptual understanding:
- **Map-First Mandate (Every Chapter):** Whenever a chapter involves locations, regions, borders, corridors, rivers, basins, crops, minerals, industries, wars/campaigns, geopolitics, or hazard zones (Geography, History, IR, Economy, Disaster Management, Internal Security), **embed real, high-resolution NCERT / thematic / political-physical maps in EVERY chapter** right beside the relevant explanation — do not restrict to 2–3 images; use as many maps/diagrams as conceptual clarity demands (typically **6–9+ maps/images per chapter**).
- **Target Visual Density:** **6 to 12+ compact visuals per chapter**, combining:
  - **4–9 Curated Authentic Maps, NCERT Diagrams & Photographs** (hosted locally in `public/learning-space/<module-slug>/images/`, visually inspected for upright orientation, with informative exam-takeaway captions).
  - **2–4 Bespoke Inline SVG Diagrams:** Territorial/route maps, chronological timelines, cause-and-effect flowcharts, institutional architecture diagrams, and hub-and-spoke mindmaps.
  - **2–4 Structured Comparison Tables:** Crisp HTML tables comparing Acts, Systems, Leaders, Battles, Committees, Schemes, or Constitutional Provisions.

---

## Skill 4: Quick Revision Notes (Short, High-Retention Last-Mile Synopsis)
Unlike the exhaustive Study Material, Quick Revision Notes are strictly **short, crisp, and high-density (2–3 A4 pages)** for rapid 5-minute pre-exam recall:
- Must include the chapter's **core SVG Mindmap & Timeline** in **BOTH** the rendered PDF **AND** the in-app Supabase `ls_revision_notes.html_content` (never strip SVG visuals from in-app web HTML!).
- Rapid-fire high-yield comparison cheat-sheet table.
- **Prelims Elimination Traps** (3–5 specific traps examiners use).
- **Mains Underline Keywords, Committees, Quotes & Historians**.

---

## Skill 5: Authentic 2015–2026 UPSC PYQs Only (Prelims & Mains — Zero Fabrication)
- Map **ONLY authentic, verbatim UPSC CSE Prelims & Mains PYQs (2015–2026)** directly from the software's verified `pyqs` database table (`3,201` official 2015–2026 questions) and `Learning Space\Pyqs\` official UPSC question papers (cross-checkable with SuperKalam).
- **Zero Fabrication & Honest Empty-State Rule:** **NEVER invent, paraphrase from memory, or force a PYQ onto a chapter.** If UPSC has asked genuine 2015–2026 Prelims or Mains questions on that chapter, include **all** of them verbatim with accurate explanations/model answers. If **zero** 2015–2026 UPSC PYQs were asked on that chapter, leave `ls_pyq_questions` empty (`0` rows) so the UI honestly displays *"No UPSC PYQs (2015–2026) on this chapter"* — practice is always provided by the 10 Prelims MCQs + 3 Mains Model Questions.
- **Schema Compliance (`ls_pyq_questions`):**
  - Prelims PYQs: `exam_stage = 'prelims'`, `question_type = 'objective'`, `year` strictly `2015–2026`, verbatim `question_text`, full `options_json`, exact `correct_option` (0-indexed), and option-by-option `explanation`.
  - Mains PYQs: `exam_stage = 'mains'`, `question_type = 'descriptive'`, `year` strictly `2015–2026`, verbatim `question_text`, `marks` (10 or 15), `word_limit` (150 or 250), and structured `model_answer`.

---

## Skill 6: UPSC-Caliber Practice Bank (10 Prelims MCQs + 3 Mains Model Questions)
Every chapter must include **13 practice items** in `ls_mcq_questions`:
- **10 Prelims Practice MCQs (`exam_stage = 'prelims'`):**
  - Calibrated to **2023–2026 UPSC CSE difficulty**: include multi-statement questions, *"How many of the above statements/pairs are correct?"* formats, Assertion-Reason, chronological sequencing, and conceptual elimination traps — NOT trivial 1-line GK trivia.
  - Every MCQ must include a thorough conceptual `explanation` explaining why the right option is right AND why the traps are wrong.
- **3 Mains Model Questions (`exam_stage = 'mains'`):**
  - Balanced mix of 10-marker (150 words) and 15-marker (250 words) analytical UPSC directives (*Critically examine, Evaluate, Compare and contrast, Elucidate, Discuss*).
  - Full `option_explanations_json` containing `marks`, `wordLimit`, `directive`, `evaluationCriteria[]`, and `modelFramework: { introduction, coreArguments[], valueAdditionTip, conclusion }`.

---

## Skill 7: Subject-Adaptive Reference Cross-Check (All 19 UPSC Subjects)
Before authoring any chapter, **first inspect `F:\My Projects\Notutorr Dashboard\Learning Space\<Subject>\Reference Books\`** for admin-supplied reference books/PDFs and cross-check every syllabus sub-topic against them (synthesizing originally in Notutorr's own authoritative voice — zero verbatim copy-paste) alongside the gold-standard UPSC sources so **zero high-yield Prelims facts or Mains dimensions** are missed:
- **Modern / Ancient / Medieval History & Art & Culture:** Old & New NCERTs, Spectrum, Bipan Chandra, R.S. Sharma, Satish Chandra, Nitin Singhania — include historiography, chronologies, treaties, maps, newspapers, commissions, and cultural impact.
- **Polity & Governance:** Indian Constitution (Bare Act), M. Laxmikanth, 2nd ARC, Law Commission, Punchhi/Sarkaria Commissions — include verified Articles, Amendments, Schedules, and Landmark SC Judgments.
- **Economy:** NCERT Macroeconomics, Economic Survey, Union Budget, RBI/NITI Aayog reports — include conceptual graphs/flowcharts, monetary/fiscal transmission mechanics, and India data trends.
- **Geography, Environment & Disaster Management:** NCERT Class 11–12, G.C. Leong, NDMA/MoEFCC/IPCC — include physical process diagrams, India/world spatial maps, treaties/acts, and ecological linkages.
- **Science & Tech, IR, Society, Internal Security & Ethics (GS-4):** Include working principles, India's strategic/policy frameworks, ethical thinkers/philosophers, constitutional morality, and practical administrative case studies.

---

## Skill 8: Executable Pre-Publish Quality Gate (`scripts/audit_chapter.mjs`)
Before ANY chapter is uploaded to Supabase or marked complete, it MUST pass the automated code gatekeeper:
```bash
node scripts/audit_chapter.mjs <path-to-chapter-bundle.json>
```
The gatekeeper hard-fails (exit code `1`) if ANY of these standards are violated:
1. **Word Floor:** Study Material < **4,000 words** (for major chapters; 3,000+ for shorter specialized chapters).
2. **Visual Density:** Total purposeful visuals < **6** OR curated photos < **2** OR inline SVG diagrams < **2** OR comparative tables < **2**.
3. **Zero Broken Assets:** Every referenced image file must exist on disk and be > 5 KB; both Study Material PDF and Revision Notes PDF must exist in BOTH `Learning Space\...` and `public\learning-space\...`.
4. **In-App Revision Visual Parity:** `revisionHtmlWeb` MUST retain at least **1 inline SVG diagram/mindmap** (never strip visuals from in-app Revision Notes).
5. **Zero AI/Agent Branding:** Hard-fails if any prohibited string (`AI-generated`, `Notutorr Professor`, `LLM`, `ChatGPT`, `Antigravity`) appears anywhere in the content.
6. **Complete Exam Practice:** Verifies verified 2015–2026 Prelims & Mains PYQs + exact **10 UPSC-caliber Prelims MCQs + 3 structured Mains Model Questions**.

If `audit_chapter.mjs` exits with code `1`, **publishing is strictly blocked** until every failed check is fixed.

---

## Skill 9: Cognitive Retention & Confusion-Proofing Craft
Great textbook notes do not overwhelm with walls of text — they actively engineer memory and exam-hall recall:
- **"Don't Confuse X with Y" Contrast Mini-Boxes:** Place crisp side-by-side distinction boxes wherever UPSC Prelims sets traps (e.g., *Charter Act 1813 vs. 1833*, *Aligarh vs. Deoband*, *1919 Provincial Dyarchy vs. 1935 Central Dyarchy*).
- **"Why It Matters / First-Principles Logic" Callouts:** Explain counter-intuitive cause-and-effect in crystal-clear mentor voice (e.g., *why Ryotwari still trapped peasants in debt despite removing zamindars*).
- **Natural Chronology Hooks & Mnemonics:** Provide clean memory anchors for multi-item sequences (Commissions, Acts, Treaties, Annexation order, Movements).

---

## Skill 10: Cross-Paper Mains Interlinkage & Modern India Connects
- Weave **PESTLE / Multi-Dimensional Analysis** (Political, Economic, Social, Cultural, Administrative, Strategic) naturally into every chapter's evaluation.
- Explicitly highlight **Modern Constitution & Governance Linkages** (e.g., *Cornwallis Code 1793 → Article 50*, *Karachi Session 1931 → Part III & IV*, *Tribal Revolts → Fifth & Sixth Schedules*, *Asian Relations Conference 1947 → Non-Alignment*).
- Maintain balanced, objective, non-partisan UPSC neutrality with quotable historians, committees, and primary sources.

---

## Skill 11: Visual Storytelling Pedagogy (Zero Decorative Filler)
- Every image, map, flowchart, or mindmap must **teach a mechanism, relationship, or evolution faster than prose alone** — never drop generic photos just to hit a count.
- Pair every visual with a **1–2 sentence exam-takeaway caption** explaining *what* the aspirant should remember from that visual for Prelims or Mains.

---

## Skill 12: NCERT-Style Contextual Visual Integration & Side-by-Side Layout
Modeled directly on NCERT *Themes in Indian History* (`lehs101.pdf`, `lehs203.pdf`), visuals must never sit isolated at the bottom or far away from the concept they illustrate:
1. **Immediate Text-to-Visual Anchoring (Zero Orphaned Visuals):** Place every photo, map, or artefact diagram **immediately beside or directly below the exact paragraph** that discusses it, and explicitly cross-reference it inside the prose (e.g., *"(see Plate 1.1)"* or *"as shown in Figure 1.2"*).
2. **Side-by-Side / Wrapped Contextual Layout:** For compact photographs, artefact plates, and primary-source excerpts, use clean **two-column flex/grid side-by-side blocks** (text on left + compact visual on right, or visual on left + explanatory prose/source box on right) just like NCERT textbooks—saving vertical page space while keeping eye-to-concept proximity tight. Reserve full-width blocks for wide maps, multi-column comparison tables, and multi-stage timelines.
3. **Active Observation Prompts inside Captions:** Every figure caption (`Plate X.Y` / `Figure X.Y`) must pair identification with a crisp **observation cue or micro-question** (e.g., *"Note the corbelled vs. true-arch masonry"*, *"Observe how the riverfront terrace modifies the standard Charbagh"*) so aspirants actively inspect the visual rather than skimming past it.
4. **Source-Paired Visuals:** Whenever quoting a primary historical source, traveller's account, or constitutional excerpt, pair it directly beside the matching physical artefact, monument, or spatial map whenever possible.

---

## Skill 13: Verified Official PYQ Sourcing & Credibility Gate (2015–2026 Only)
To protect 100% aspirant trust and platform credibility:
1. **Single Source of Truth for PYQs:** Every PYQ placed into `ls_pyq_questions` MUST be sourced verbatim from the software's official `pyqs` table (2015–2026 Prelims & Mains) or the official UPSC PDFs in `Learning Space\Pyqs\` (cross-verified with official UPSC answer keys / SuperKalam).
2. **Strict 2015–2026 Year Window:** Never include pre-2015 questions or unverified dates. Any PYQ outside `2015–2026` fails `audit_chapter.mjs`.
3. **All Relevant PYQs Shown — Zero Padding When None Exist:** Show **every** authentic 2015–2026 UPSC PYQ that genuinely belongs to the chapter. When a chapter has **no** 2015–2026 UPSC PYQ, show `0` PYQs honestly — never fabricate or shoehorn unrelated questions to fill a quota. Practice is served by Skill 6 (10 Prelims MCQs + 3 Mains Model Questions).
