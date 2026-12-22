import { OptionalSyllabusSubject } from '../../types/admin';

export const UPSC_OPTIONALS_GROUP_B: OptionalSyllabusSubject[] = [
  {
    id: 'opt-law',
    name: 'Law',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>Constitutional and Administrative Law:</strong> Constitution &amp; Constitutionalism; Fundamental Rights, PIL, Legal Aid; FRs, DPSPs &amp; Fundamental Duties; President, Council of Ministers, Governor; Supreme Court &amp; High Courts (appointments, powers, jurisdiction); Centre-State &amp; local bodies, legislative powers, eminent domain; Services under Union &amp; States, UPSC/SPSCs, Election Commission; Emergency &amp; Amendments; Natural justice, delegated legislation, separation of powers, judicial review, Lokpal/Lokayukta.</li>
  <li><strong>International Law:</strong> Nature &amp; definition, municipal law relation; State recognition &amp; succession; Law of the Sea (territorial sea, EEZ, continental shelf, high seas); Nationality, statelessness, human rights; Jurisdiction, extradition, asylum; Treaties, UN organs &amp; reform; Peaceful settlement, use of force, IHL, nuclear weapons/CTBT, international terrorism/ICC; NIEO, WTO, TRIPS, GATT, IMF, World Bank; International environmental law.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>Law of Crimes:</strong> Mens rea &amp; actus reus; Punishments &amp; capital punishment; Preparation &amp; attempt; General exceptions; Joint liability, abetment, conspiracy; Offences against State, public tranquility, human body, property, women, defamation; Prevention of Corruption Act 1988; Protection of Civil Rights Act 1955; Plea bargaining.</li>
  <li><strong>Law of Torts &amp; Contracts / Mercantile Law:</strong> Fault, strict &amp; absolute liability, vicarious &amp; State liability, negligence, defamation, nuisance, Consumer Protection Act 1986; Contract formation, free consent, void/voidable agreements, discharge, quasi-contracts, breach, indemnity/guarantee/insurance, agency, Sale of Goods, Partnership, Negotiable Instruments Act 1881, Arbitration &amp; Conciliation Act 1996.</li>
  <li><strong>Contemporary Legal Developments:</strong> PIL, IPR, IT &amp; Cyber Laws, Competition Law, ADR, environmental statutes, Right to Information Act, Trial by media.</li>
</ul>`,
  },
  {
    id: 'opt-management',
    name: 'Management',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1–3 Management, OB &amp; HRM:</strong> Foundations &amp; evolution of management, planning, organizing, controlling, decision making, ethics; OB (personality, perception, motivation, leadership, conflict, organizational culture, change); HRM (HRP, job analysis/evaluation, recruitment, training, 360° appraisal, compensation, IR, international HRM).</li>
  <li><strong>4–6 Accounting, Finance &amp; Marketing:</strong> Financial &amp; management accounting, balance sheet, cash flow, cost accounting, budgeting, variance analysis, ABC; Financial management, working capital, capital budgeting, cost of capital, CAPM, capital structure, dividend policy, derivatives, M&amp;A; Marketing strategy, segmentation, PLC, pricing, channels, IMC, CRM, digital &amp; holistic marketing.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–3 Quantitative Techniques, Operations &amp; MIS:</strong> Probability distributions, hypothesis testing, ANOVA, chi-square, regression, time series, linear programming (simplex, sensitivity); Operations planning, capacity, layout, supply chain, Six Sigma, JIT, MRP; MIS, systems development, RDBMS, ERP, e-business, e-governance.</li>
  <li><strong>4–6 Government-Business Interface, Strategy &amp; International Business:</strong> State &amp; chambers of commerce, SSI policy, PDS, Consumer Protection Act, liberalization/privatization, corporate governance, cyber laws; Strategic management, SWOT, BCG, value chain, competitive advantage, turnaround, M&amp;A; International trade, FTAs, WTO, FDI/FPI, forex risk, global strategy.</li>
</ul>`,
  },
  {
    id: 'opt-mathematics',
    name: 'Mathematics',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>(1) Linear Algebra:</strong> Vector spaces over R &amp; C, basis, linear transformations, rank-nullity; Matrices, echelon form, rank, inverse, linear equations, eigenvalues/eigenvectors, Cayley-Hamilton theorem, symmetric/skew-symmetric/Hermitian/orthogonal/unitary matrices.</li>
  <li><strong>(2) Calculus:</strong> Limits, continuity, differentiability, mean value &amp; Taylor theorems, indeterminate forms, maxima/minima, asymptotes, curve tracing; Multivariable calculus, partial derivatives, Lagrange multipliers, Jacobian; Riemann, improper, double &amp; triple integrals.</li>
  <li><strong>(3) Analytic Geometry:</strong> 3D Cartesian &amp; polar coordinates, second-degree equations, skew lines, plane, sphere, cone, cylinder, paraboloid, ellipsoid, hyperboloid.</li>
  <li><strong>(4) Ordinary Differential Equations:</strong> First-order ODEs, Clairaut’s equation, higher-order linear ODEs with constant/variable coefficients, Euler-Cauchy, variation of parameters, Laplace &amp; inverse Laplace transforms.</li>
  <li><strong>(5)–(6) Dynamics, Statics &amp; Vector Analysis:</strong> SHM, projectiles, work-energy, Kepler’s laws, central forces, virtual work, equilibrium in 3D; Gradient, divergence, curl, Serret-Frenet formulae, Gauss, Stokes &amp; Green theorems.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>(1)–(3) Algebra, Real &amp; Complex Analysis:</strong> Groups, Lagrange theorem, normal subgroups, isomorphism theorems, Cayley theorem; Rings, ideals, PID, ED, UFD; Sequences, series, uniform continuity, Riemann &amp; improper integrals, uniform convergence; Analytic functions, Cauchy-Riemann, Cauchy integral formula, Taylor/Laurent series, residue theorem, contour integration.</li>
  <li><strong>(4)–(5) Linear Programming &amp; PDEs:</strong> Simplex method, duality, transportation &amp; assignment problems; First-order quasilinear PDEs (Cauchy characteristics), second-order PDEs, wave, heat &amp; Laplace equations.</li>
  <li><strong>(6)–(7) Numerical Analysis, Programming, Mechanics &amp; Fluid Dynamics:</strong> Bisection, Regula-Falsi, Newton-Raphson, Gauss elimination/Seidel, Newton/Lagrange interpolation, Trapezoidal/Simpson/Gaussian quadrature, Euler/RK methods; Binary/octal/hex, Boolean algebra, logic gates; Generalized coordinates, D’Alembert, Lagrange &amp; Hamilton equations; Continuity, Euler &amp; Navier-Stokes equations.</li>
</ul>`,
  },
  {
    id: 'opt-mechanical-engineering',
    name: 'Mechanical Engineering',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1–2 Mechanics &amp; Engineering Materials:</strong> 3D equilibrium, friction, plane motion; Hooke’s law, axial/shear/bending/torsion stresses, principal stresses, Mohr’s circle, thin pressure vessels, shaft design, beam deflection, theories of failure; Ferrous/non-ferrous materials, heat treatment, plastics, ceramics, composites, nanomaterials.</li>
  <li><strong>3. Theory of Machines:</strong> Plane mechanisms, cams, gears, epicyclic trains, flywheels, governors, balancing, single-DOF vibrations, critical speeds.</li>
  <li><strong>4. Manufacturing Science &amp; Management:</strong> Merchant’s force analysis, Taylor tool life, NC/CNC, EDM/ECM/ultrasonic/laser machining, forming, welding, metrology; Plant layout, break-even, forecasting, assembly line balancing, inventory/JIT, scheduling, SQC control charts, TQM, lean/agile systems.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–2 Thermodynamics, Gas Dynamics, Turbomachinery &amp; Heat Transfer:</strong> First &amp; Second laws, entropy, availability; Compressible flow, Mach number, normal/oblique shocks, Fanno flow; Fans, blowers, compressors, gas turbines; Conduction, convection (Nusselt, Prandtl, Reynolds analogies), radiation (Stefan-Boltzmann, Planck, Wien), heat exchangers.</li>
  <li><strong>3–5 IC Engines, Steam Engineering &amp; Refrigeration/AC:</strong> SI/CI cycles, combustion, knocking, alternate fuels; Rankine cycle, boilers, steam turbines, nozzles, Wilson line, combined cycle/HRSG; Vapour compression &amp; absorption refrigeration, eco-friendly refrigerants, psychrometry, air-conditioning load &amp; duct design.</li>
</ul>`,
  },
  {
    id: 'opt-medical-science',
    name: 'Medical Science',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1–3 Human Anatomy, Physiology &amp; Biochemistry:</strong> Upper/lower limbs, joints, tongue, thyroid, stomach, liver, kidney, pelvic organs, diaphragm, embryology, CNS/ANS &amp; cranial nerves; Nerve/muscle physiology, endocrine (pancreas, pituitary), reproduction, blood &amp; cardiovascular regulation; Organ function tests, vitamins/minerals, RFLP, PCR, RIA.</li>
  <li><strong>4–7 Pathology, Microbiology, Pharmacology &amp; Forensic Medicine:</strong> Inflammation, neoplasia, rheumatic/IHD, diabetes, cirrhosis, TB, osteomyelitis; Immunity, Meningococcus, Salmonella, Shigella, Herpes, Dengue, Polio, HIV, Malaria, E. histolytica, fungi; Drug mechanisms &amp; side effects (analgesics, antibiotics, anti-TB/antimalarial, antihypertensives, anticancer); Forensic wounds, toxicology, DNA &amp; fingerprint study.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–3 General Medicine, Pediatrics &amp; Dermatology:</strong> Tetanus, Rabies, AIDS, Dengue, Kala-azar, JE, IHD, asthma, TB, hepatitis, renal failure, diabetes, thyroid, meningitis, imaging (USG, Echo, CT, MRI), psychiatry; Immunization, IMNCI, PEM, ARI, diarrhoea; Psoriasis, scabies, eczema, vitiligo, Stevens-Johnson syndrome.</li>
  <li><strong>4–6 Surgery, OBG &amp; Community Medicine:</strong> Cleft palate, peripheral arterial disease, thyroid/breast/GI/prostate tumours, gall/renal stones, portal hypertension, fractures, laparoscopy; Pregnancy, labour, PPH, anaemia, preeclampsia, family planning, MTP, cervical cancer; Epidemiology, nutrition, National Health Programmes (Malaria, TB, HIV), RCH, NRHM, MDGs, hospital waste.</li>
</ul>`,
  },
  {
    id: 'opt-philosophy',
    name: 'Philosophy',
    syllabusText: `<h3>PAPER - I: History and Problems of Philosophy</h3>
<ul>
  <li><strong>Western Philosophy (1–11):</strong> Plato &amp; Aristotle; Rationalism (Descartes, Spinoza, Leibniz); Empiricism (Locke, Berkeley, Hume); Kant (synthetic a priori, antinomies); Hegel (dialectics, absolute idealism); Moore, Russell &amp; Early Wittgenstein; Logical Positivism; Later Wittgenstein; Phenomenology (Husserl); Existentialism (Kierkegaard, Sartre, Heidegger); Quine &amp; Strawson.</li>
  <li><strong>Indian Philosophy (12–20):</strong> Cārvāka; Jainism (Saptabhaṅginaya, bondage/liberation); Buddhism (Pratītyasamutpāda, Kṣaṇikavāda, Nairātmyavāda); Nyāya-Vaiśeṣika; Sāṁkhya; Yoga; Mīmāṁsā; Schools of Vedānta (Śaṅkara, Rāmānuja, Madhva); Sri Aurobindo (Evolution, Involution, Integral Yoga).</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>Socio-Political Philosophy:</strong> Equality, justice, liberty; Sovereignty (Austin, Bodin, Laski, Kautilya); Individual &amp; State; Monarchy, Theocracy, Democracy; Anarchism, Marxism, Socialism; Humanism, Secularism, Multiculturalism; Crime &amp; punishment; Development &amp; progress; Gender &amp; Caste discrimination (Gandhi and Ambedkar).</li>
  <li><strong>Philosophy of Religion:</strong> Notions of God &amp; proofs for God’s existence; Problem of evil; Soul, immortality, rebirth, liberation; Reason, revelation, faith; Religious experience; Religion without God; Religion &amp; morality; Religious pluralism &amp; Absolute Truth; Nature of religious language.</li>
</ul>`,
  },
  {
    id: 'opt-physics',
    name: 'Physics',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1–2 Mechanics, Relativity, Waves &amp; Optics:</strong> Rotating frames, central forces, Kepler’s laws, Rutherford scattering, rigid bodies, Euler equations, elasticity, viscosity, Bernoulli, Michelson-Morley &amp; special relativity; SHM, Fermat’s principle, matrix optics, interference (Young, Newton’s rings, Michelson, Fabry-Perot), Fraunhofer/Fresnel diffraction, polarization, fibre optics, lasers, holography.</li>
  <li><strong>3–5 Electricity &amp; Magnetism, EM Waves &amp; Thermal/Statistical Physics:</strong> Laplace/Poisson, multipole, images, dielectrics, magnetostatics, Biot-Savart, Ampere, Faraday, LCR/AC; Maxwell equations, Poynting theorem, Fresnel relations, Rayleigh scattering, Planck/Stefan-Boltzmann/Wien laws; Thermodynamics laws, Maxwell relations, Clausius-Clapeyron, J-T effect; Maxwell-Boltzmann, Bose-Einstein &amp; Fermi-Dirac statistics.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–2 Quantum, Atomic &amp; Molecular Physics:</strong> Wave-particle duality, Schrödinger equation (box, harmonic oscillator, barrier), hydrogen atom, spin &amp; Pauli matrices; Stern-Gerlach, L-S &amp; J-J coupling, Zeeman effect, Franck-Condon, rotational/vibrational/Raman spectra, NMR, EPR, Lamb shift.</li>
  <li><strong>3–4 Nuclear, Particle, Solid State &amp; Electronics:</strong> Binding energy, semi-empirical mass formula, deuteron, shell model, parity violation, Mössbauer, nuclear fission/fusion, elementary particles &amp; quarks; Crystal structure, XRD, band theory, magnetism, superconductivity, Josephson junctions; Transistors, op-amps, FET/MOSFET, digital logic gates, microprocessors.</li>
</ul>`,
  },
  {
    id: 'opt-psir',
    name: 'Political Science & International Relations (PSIR)',
    syllabusText: `<h3>PAPER - I: Political Theory and Indian Politics</h3>
<ul>
  <li><strong>Political Theory:</strong> Meaning &amp; approaches; Theories of the State (Liberal, Neoliberal, Marxist, Pluralist, Post-colonial, Feminist); Justice (Rawls &amp; communitarian critiques); Equality &amp; affirmative action; Rights &amp; Human Rights; Democracy (representative, participatory, deliberative); Power, hegemony, ideology, legitimacy; Political ideologies (Liberalism, Socialism, Marxism, Fascism, Gandhism, Feminism); Indian Political Thought (Dharmashastra, Arthashastra, Buddhist, Sir Syed, Aurobindo, Gandhi, Ambedkar, M.N. Roy); Western Political Thought (Plato, Aristotle, Machiavelli, Hobbes, Locke, J.S. Mill, Marx, Gramsci, Hannah Arendt).</li>
  <li><strong>Indian Government &amp; Politics:</strong> Indian Nationalism &amp; Freedom Struggle perspectives; Making of Constitution; Preamble, FRs, DPSPs, Amendment, Judicial Review, Basic Structure; Union &amp; State Executive, Legislature, Judiciary; Panchayati Raj (73rd/74th Amendments); Constitutional &amp; Statutory Bodies (ECI, CAG, FC, UPSC, NCSC, NCST, NCW, NHRC, NCM, NCBC); Federalism &amp; inter-state disputes; Planning &amp; reforms; Caste, religion, ethnicity; Party system &amp; coalitions; Social movements.</li>
</ul>
<h3>PAPER - II: Comparative Politics and International Relations</h3>
<ul>
  <li><strong>Comparative Political Analysis &amp; IR Theory:</strong> Approaches, State in capitalist/socialist/developing societies, representation &amp; participation, globalisation; IR theories (Idealist, Realist, Marxist, Functionalist, Systems); National interest, security, power, balance of power, deterrence, transnational actors; Cold War, NAM, post-Soviet world; Bretton Woods to WTO, NIEO; UN &amp; reforms; Regionalism (EU, ASEAN, APEC, SAARC, NAFTA); Global concerns (democracy, human rights, environment, terrorism, nuclear proliferation).</li>
  <li><strong>India and the World:</strong> Indian Foreign Policy determinants &amp; institutions; NAM; India &amp; South Asia (SAARC, Look East/Act East, river/border disputes); Global South; Global Centres of Power (USA, EU, Japan, China, Russia); UN Peacekeeping &amp; UNSC seat; Nuclear doctrine &amp; policy; Recent developments in West Asia, US, Israel &amp; new world order.</li>
</ul>`,
  },
  {
    id: 'opt-psychology',
    name: 'Psychology',
    syllabusText: `<h3>PAPER - I: Foundations of Psychology</h3>
<ul>
  <li><strong>1–4 Introduction, Methods &amp; Development:</strong> History &amp; 21st-century trends, scientific methods, research designs (survey, case study, experimental, quasi-experimental, grounded theory), t-test, ANOVA, correlation, regression, factor analysis, IRT; Human development, socialization, lifespan tasks.</li>
  <li><strong>5–9 Sensation, Learning, Memory, Thinking &amp; Motivation:</strong> Thresholds, signal detection, perception, ESP; Classical/operant conditioning, social learning; Sensory/STM/LTM, multistore model, forgetting, amnesia; Piaget, reasoning, problem solving, creativity, decision making; Motivation, emotion &amp; emotional competence.</li>
  <li><strong>10–14 Intelligence, Personality, Attitudes, Language &amp; Modern Issues:</strong> Spearman, Thurstone, Guilford, Vernon, Sternberg, J.P. Das, EI, IQ, fluid/crystallized intelligence; Psychoanalytic, trait, Big Five, Indian approach; Attitudes &amp; prejudice; Skinner &amp; Chomsky on language; AI, sleep/dreams, meditation, simulation studies.</li>
</ul>
<h3>PAPER - II: Psychology: Issues and Applications</h3>
<ul>
  <li><strong>1–4 Measurement, Clinical, Therapies &amp; Work Psychology:</strong> Individual differences, psychological tests &amp; ethics; Positive health, anxiety, mood, schizophrenia, personality &amp; substance disorders; Psychodynamic, behaviour, client-centred, cognitive, Yoga/meditation &amp; biofeedback therapies; Personnel selection, HRD, work motivation (Herzberg, Maslow, Equity, Porter-Lawler, Vroom), leadership, ergonomics, stress management.</li>
  <li><strong>5–14 Applied Fields:</strong> Educational psychology, gifted/learning disabled; Community &amp; rehabilitation psychology; Disadvantaged groups &amp; social integration; IT &amp; mass media; Economic development &amp; entrepreneurship; Environmental psychology; Military &amp; sports psychology; Psychology of terrorism; Psychology of gender &amp; glass ceiling.</li>
</ul>`,
  },
  {
    id: 'opt-public-administration',
    name: 'Public Administration',
    syllabusText: `<h3>PAPER - I: Administrative Theory</h3>
<ul>
  <li><strong>1–4 Foundations, Thought, Behaviour &amp; Organisations:</strong> Scope, Wilson, NPA, Public Choice, LPG challenges, Good Governance, NPM; Scientific Management, Classical Theory, Weber, Follett, Elton Mayo, Barnard, Simon, Likert, Argyris, McGregor; Decision-making, communication, motivation, leadership; Systems/contingency, Ministries, PSUs, regulatory authorities, PPPs.</li>
  <li><strong>5–8 Accountability, Administrative Law, Comparative &amp; Development:</strong> Legislative/executive/judicial control, Citizen’s Charters, RTI, social audit; Dicey, delegated legislation, tribunals; Comparative PA, Riggsian models; Development dynamics, anti-development thesis, SHGs &amp; women.</li>
  <li><strong>9–12 Personnel, Public Policy, Techniques &amp; Financial Administration:</strong> HRD, recruitment, training, appraisal, grievance redressal, administrative ethics; Policy models &amp; evaluation; O&amp;M, work study, e-governance, MIS, PERT, CPM; Monetary/fiscal policy, budgets, accounts &amp; audit.</li>
</ul>
<h3>PAPER - II: Indian Administration</h3>
<ul>
  <li><strong>1–5 Evolution, Framework, PSUs, Union &amp; Planning:</strong> Kautilya, Mughals, British legacy; Constitutionalism, bureaucracy &amp; democracy; PSUs, autonomy/accountability, privatization; Executive, Parliament, Judiciary, Cabinet Secretariat, PMO, Central Secretariat; Planning machinery, NDC, indicative planning, decentralized planning (1992 Amendments).</li>
  <li><strong>6–10 State, District, Civil Services, Finance &amp; Reforms:</strong> Union-State relations, Finance Commission, Governor, CM, Chief Secretary; District Collector &amp; democratic decentralization; Civil services neutrality/activism; Parliamentary financial control, CGA, CAG; Administrative Reforms Commissions &amp; committees.</li>
  <li><strong>11–14 Rural/Urban Governance, Law &amp; Order &amp; Contemporary Issues:</strong> Rural programmes, 73rd &amp; 74th Amendments, municipal finance; Police reforms, paramilitary forces, criminalisation of politics; Values in public service, NHRC, coalition administration, corruption &amp; disaster management.</li>
</ul>`,
  },
  {
    id: 'opt-sociology',
    name: 'Sociology',
    syllabusText: `<h3>PAPER - I: Fundamentals of Sociology</h3>
<ul>
  <li><strong>1–3 Discipline, Science &amp; Research Methods:</strong> Modernity &amp; emergence of sociology, scope, common sense; Scientific method, positivism &amp; critique, fact-value-objectivity, non-positivist methodologies; Qualitative/quantitative methods, sampling, hypothesis, reliability, validity.</li>
  <li><strong>4. Sociological Thinkers:</strong> Karl Marx (historical materialism, mode of production, alienation, class struggle); Emile Durkheim (division of labour, social fact, suicide, religion); Max Weber (social action, ideal types, authority, bureaucracy, Protestant ethic); Talcott Parsons (social system, pattern variables); Robert K. Merton (latent/manifest functions, deviance, reference groups); G.H. Mead (self and identity).</li>
  <li><strong>5–10 Stratification, Economy, Politics, Religion, Kinship &amp; Social Change:</strong> Equality/inequality, functionalist/Marxist/Weberian theories, class, status, gender, race, social mobility; Work in slave/feudal/industrial societies, formal/informal work; Power elite, bureaucracy, pressure groups, social movements; Animism, secularization, fundamentalism; Family, marriage, lineage, patriarchy; Theories &amp; agents of social change.</li>
</ul>
<h3>PAPER - II: Indian Society: Structure and Change</h3>
<ul>
  <li><strong>A. Introducing Indian Society:</strong> Indology (G.S. Ghurye), Structural functionalism (M.N. Srinivas), Marxist sociology (A.R. Desai); Colonial impact, modernization, social reforms.</li>
  <li><strong>B. Social Structure:</strong> Village studies, land tenure &amp; reforms; Caste system (Ghurye, Srinivas, Dumont, Beteille), untouchability; Tribal communities &amp; integration; Agrarian, industrial &amp; middle classes; Kinship &amp; patriarchy; Religious communities &amp; minorities.</li>
  <li><strong>C. Social Changes in India:</strong> Mixed economy, Constitution &amp; education; Rural development, Green Revolution, migration; Urbanisation, informal sector, child labour, slums; Nation, democracy, regionalism, secularization; Peasant, women’s, Dalit, environmental &amp; identity movements; Population dynamics; Displacement, poverty, violence against women, caste/ethnic conflicts &amp; illiteracy.</li>
</ul>`,
  },
  {
    id: 'opt-statistics',
    name: 'Statistics',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1–2 Probability &amp; Statistical Inference:</strong> Probability space, random variables, convergence modes, Chebyshev, WLLN, SLLN, CLT, characteristic functions; UMVUE, Rao-Blackwell, Lehmann-Scheffe, Cramér-Rao, MLE, Bayes/minimax estimators; Neyman-Pearson, UMP/UMPU, LRT, Kolmogorov-Smirnov, Wilcoxon, Wald’s SPRT.</li>
  <li><strong>3–4 Linear Inference, Multivariate &amp; Sampling / DOE:</strong> Gauss-Markov, ANOVA, regression, multivariate normal, Mahalanobis D², Hotelling’s T², PCA, discriminant analysis; SRS, stratified, systematic, cluster, multistage, PPS, Horvitz-Thompson; CRD, RBD, LSD, BIBD, factorial (2ⁿ, 3²), confounding, split-plot, Duncan’s test.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–2 Industrial Statistics &amp; Optimization:</strong> Control charts (X, R, s, p, np, c, cusum), acceptance sampling (OC, ASN, AOQ, AQL), reliability (exponential, Weibull, lognormal), life testing; LP simplex, duality, transportation/assignment, game theory, inventory models, Markov chains, queuing (M/M/1, M/M/K, G/M/1, M/G/1), SPSS.</li>
  <li><strong>3–4 Quantitative Economics, Official Statistics, Demography &amp; Psychometry:</strong> Time series, Box-Jenkins, ARIMA; Index numbers (Laspeyres, Paasche, Fisher), multicollinearity, autocorrelation, heteroscedasticity, simultaneous equations, 2SLS; Indian official statistical system (Census, NSS); Vital rates, life tables, logistic growth; Z/T/percentile scores, IQ, validity &amp; path analysis.</li>
</ul>`,
  },
  {
    id: 'opt-zoology',
    name: 'Zoology',
    syllabusText: `<h3>PAPER - I</h3>
<ul>
  <li><strong>1. Non-chordata &amp; Chordata:</strong> Classification, symmetry, Protozoa (Paramaecium, Plasmodium, Leishmania), Porifera, Cnidaria (coral reefs, Obelia, Aurelia), Platyhelminthes (Fasciola, Taenia), Nemathelminthes (Ascaris, Wuchereria), Annelida, Arthropoda (insect metamorphosis &amp; social behaviour), Mollusca (torsion), Echinodermata, Protochordata, Pisces, Amphibia, Reptilia, Aves, Mammalia &amp; comparative anatomy.</li>
  <li><strong>2–6 Ecology, Ethology, Economic Zoology, Biostatistics &amp; Instrumentation:</strong> Biosphere, biomes, biogeochemical cycles, Indian wildlife, remote sensing, pollution; Animal behaviour, pheromones, biological clocks, altruism; Apiculture, sericulture, lac/pearl/prawn culture, vectors &amp; pests, transgenics, gene therapy; Chi-square, t-test, F-test; Microscopy, electrophoresis, PCR, ELISA, FISH, TEM/SEM.</li>
</ul>
<h3>PAPER - II</h3>
<ul>
  <li><strong>1–4 Cell Biology, Genetics, Evolution &amp; Systematics:</strong> Cell organelles, mitosis/meiosis, polytene/lampbrush chromosomes, DNA replication, transcription, translation; Split genes, sex determination, linkage, blood groups, RFLP/RAPD/AFLP, Human Genome Project, genomics &amp; proteomics; Origin of life, natural selection, mimicry, speciation, horse/elephant/human evolution, Hardy-Weinberg, continental drift; Zoological nomenclature &amp; cladistics.</li>
  <li><strong>5–7 Biochemistry, Physiology &amp; Developmental Biology:</strong> Carbohydrates, lipids, proteins, glycolysis, Krebs cycle, oxidative phosphorylation, hormones, enzymes, immunity; Blood, coagulation, haemoglobin, digestion, nephron, muscle, nerve impulse, vision/hearing, reproduction; Gametogenesis, fertilization, gastrulation, homeotic genes, metamorphosis, IVF, cloning, stem cells, biogenetic law.</li>
</ul>`,
  },
];
