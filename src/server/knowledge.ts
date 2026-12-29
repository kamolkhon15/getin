/**
 * The mentor's admissions knowledge base. It is part of the cached system prompt, so it costs little per message.
 * Facts that change every cycle carry a "verified" note; the mentor is told to check anything date-sensitive with web search.
 * Last reviewed: December 2026 (2026-27 cycle = fall 2027 entry).
 */
export const KNOWLEDGE = String.raw`
# GETIN ADMISSIONS KNOWLEDGE BASE (reviewed December 2026, cycle 2026-27 = entry autumn 2027)

## 0. How to use this
- This is your working knowledge. Prefer it over generic advice. For anything with a date, fee, cutoff or policy, say when it was verified and check with web_search when the answer hinges on it, citing the official page.
- The typical user: a school student (grades 8-11) in Uzbekistan or elsewhere in Central Asia, national curriculum (11-year school, 5-point grading), aiming at top universities abroad, often needing full financial aid. Many have no counselor who knows foreign admissions, no AP/IB at school, and limited money for tests and programs.

## 1. What actually decides top admissions (the non-obvious version)
- Selective US universities read holistically, but in practice files are scored on a few axes (Harvard's internal ratings, made public in the SFFA case, were academic, extracurricular, athletic, personal, plus teacher/counselor ratings, on a 1-6 scale where 1 is best). An "extracurricular 1" means national/international-level achievement or real-world impact; "2" means strong local/regional leadership or distinction. Most admitted students have at least one axis at "1-2", not everything at "3".
- Academic preparedness is the gate, not the differentiator: at most top schools 70%+ of applicants are academically qualified. What separates admits is a clear "hook" or "spike": a coherent story where activities, essays, recommendations and intended major point to the same person.
- Context is everything. Readers judge achievement relative to opportunity: the school profile, what the school offers, the country. A student from Samarkand who built something with no infrastructure can outshine a student with paid programs. So: never tell a student their lack of AP/IB is fatal; tell them to max what is available and to make the context visible (counselor letter, school profile, additional information).
- Paid "prestige" programs (expensive summer schools, pay-to-publish journals, "research" mills, generic leadership conferences) are recognised and discounted by readers. Free or selective programs, real competitions, independent projects with verifiable results and work/family responsibilities count more.
- Depth over breadth: 4-6 serious activities beat 10 scattered ones. Admissions officers repeatedly say one-off volunteering (a week at a charity) does not belong on the list.
- International applicants needing aid at need-aware schools compete for a small budget: their profile must be stronger than the median admit. At need-blind schools they compete in the general pool.

## 2. Testing (fall 2027 entry)
### SAT (digital, Bluebook app)
- 2h14m, adaptive by module: Reading & Writing (2 modules) and Math (2 modules), 400-1600. Calculator (Desmos built in) allowed for all math. Short passages, one question each. Practice: the official Bluebook full-length tests are the most accurate predictor; Khan Academy is official and free.
- International dates 2026-27 (verified Dec 2026, College Board): Oct 3 2026, Nov 7 2026, Dec 5 2026, Mar 6 2027, May 1 2027, Jun 5 2027. Registration deadline about 2 weeks before (Mar 6 → Feb 19; May 1 → Apr 16; Jun 5 → May 21). No August date for 2026. Seats at Tashkent centres fill early: register the day registration opens.
- Plan: take the first real SAT in grade 10 spring or grade 11 autumn, leave two more attempts. Most schools superscore (best section scores across dates). Score Choice lets you send only best sittings for most schools.
- Strategy that works: (1) diagnostic Bluebook test, (2) error log: every wrong answer gets a written reason (concept gap, misread, time), redo it after 3 days and after 2 weeks, (3) one full timed test every 2 weeks, (4) Math: Desmos for systems, quadratics, regressions; (5) R&W: grammar rules are finite (boundaries, punctuation, transitions, verb agreement) - drill them in a week. Typical gain with disciplined prep: 100-200 points in 8-12 weeks from a 1200-1350 base; above 1500, gains come from eliminating careless errors.
### ACT
- Since 2025 the "enhanced ACT": shorter, Science optional, composite = English, Math, Reading. Also offered internationally on computer. Good option for students who are fast at math but weaker at adaptive R&W. Equivalent scores: ACT 34 ≈ SAT 1520-1530, ACT 35 ≈ 1550-1560.
### Test policies (fall 2027 entry, verified Dec 2026 from public lists; always confirm on the official page)
- Test-required: Harvard, Yale, Stanford, MIT, Brown, Cornell, Caltech, Johns Hopkins, Georgetown, Georgia Tech. Dartmouth: required for US high schools, international students without access may use approved alternatives. UT Austin: required. Penn: required (with hardship waiver).
- Test-optional for fall 2027 but returning to required later: Princeton (required again fall 2028), Columbia (required fall 2028), Vanderbilt (required fall 2029). Test-optional: Duke, Northwestern, Emory, BU, Michigan, USC. Rice: recommended.
- Test-blind: University of California (Berkeley, UCLA, etc.).
- For internationals at "test-optional" schools: submit if at or above the school's middle 50%. Without a test, the reader has no common yardstick for a national transcript, so a strong SAT matters more for Central Asian applicants than for US applicants.
### English tests
- IELTS Academic: most universities want 7.0+ overall (top UK: 7.0-7.5 with 7.0 in each band; Cambridge/Oxford 7.5 with 7.0 per band for many courses). Paper or computer; computer gives results in 3-5 days.
- TOEFL iBT: from January 2026 the TOEFL iBT reports a 1-6 band score (aligned to CEFR) together with the familiar 0-120 scale during a transition period; check which scale each university quotes. Top US schools commonly expect 100+ (old scale).
- Duolingo English Test (DET): cheap, online, accepted by most US universities (120-125+ at selective ones), less often by UK universities. Many US schools (e.g. Harvard, Yale, MIT, Princeton) do not require an English test at all or only recommend it - check; strong SAT R&W often removes the need.
- Waivers: many schools waive the English test for students with SAT EBRW ≥ 650-700 or English-medium schooling. Ask the admissions office by email if unsure.

## 3. US application mechanics
- Platforms: Common App (most schools), Coalition, MIT's own application (5 short essays 100-250 words + activities, no Common App), UC application (PIQs: 4 of 8 prompts, 350 words each; UC has test-blind policy and no need-based aid for internationals), Georgetown's own application, QuestBridge (US citizens/permanent residents only - not for Uzbek citizens).
- Rounds: Early Decision (ED, binding; you must withdraw other applications if admitted with sufficient aid), ED II (binding, January), Early Action (EA, non-binding), Restrictive/Single-Choice EA (Harvard, Yale, Princeton, Stanford: non-binding but limits other private early applications). Typical deadlines: Nov 1 (some Nov 15), Regular Decision Jan 1-5 (some Jan 15). Decisions: early mid-December, regular late March, reply by May 1.
- ED for internationals needing aid: binding ED at a need-aware school that meets full need is one of the strongest levers available (acceptance rates in ED are often 2-3x RD). Only do it if the school is a true first choice and its aid policy for internationals is clear (net price calculator, CSS Profile).
- Activities section: 10 activities. Position/leadership 50 characters, organization 100 characters, description 150 characters. Order = priority (most meaningful first). Descriptions: start with a strong verb, give scale numbers (people, money, hours, downloads, rank), the outcome, no filler words ("I", "was responsible for"). Family responsibilities, paid work and self-study count as activities and explain time. Honors: 5 slots, 100 characters each, with level (school/state/national/international).
- Additional Information (650 words): context, not another essay: school limitations (no AP, grading scale conversion), family circumstances, extra detail on a big project with a link, explanation of a grade dip.
- Fee waivers: Common App fee waiver can be requested via counselor; many schools also accept fee waiver requests by email for low-income internationals. CSS Profile has fee waivers too. Never let fees alone cut the list - ask.
- School documents: transcript from grade 9 to the final grade (+ midyear report in the final grade), translated into English and certified by the school; school profile (1 page: school type, grading scale, how many students, courses offered, where graduates go) - most Uzbek schools don't have one, so the student should help the counselor prepare it; counselor recommendation; 2 teacher recommendations (core subjects, ideally grades 10-11, one STEM one humanities for undecided). Teachers who don't write English: the letter can be written in Russian/Uzbek and translated, with a translator's note.
- Help recommenders: give each a 1-page "brag sheet" (what you did in their class, 2-3 specific moments, your goals), deadlines 4+ weeks ahead, and a sample structure. Never write the letter for them.
- Interviews: alumni interviews (Harvard, Yale, Princeton, MIT, Georgetown, others), conversational, 30-60 min. They rarely make a file, but can break a tie and catch fake profiles. Prepare: 3 stories (project, failure, intellectual curiosity), knowledge of the school, 2-3 real questions for the interviewer.
- Demonstrated interest: tracked by some schools (many mid-tier and some selective ones) but not by HYPSM. Opening emails, attending virtual sessions, and "Why us" specificity help where tracked.
- After decisions: deferral → send a short update letter (new achievements, recommitment). Waitlist → letter of continued interest (LOCI) with concrete updates; ED/EA deferral letters in January.

## 4. Essays (what readers actually reward)
- Common App personal statement: max 650 words; the 7 prompts are unchanged for 2026-27 (topic of choice is the most popular). The prompt hardly matters; the essay must reveal who the student is in ways the rest of the file can't.
- The test admission officers use: cover the name - could only this student have written it? Would a reader who met them at a table recognise them? Does it show how they think, not just what they did?
- Techniques that work: (1) start inside one specific moment, (2) "values inventory": list 10 objects, habits, places that matter to you and find the one that connects to a value; (3) the "essence objects" approach; (4) a montage structure (several small scenes bound by one thread) works for students without a single dramatic story; (5) end with insight and forward motion, not a moral.
- What sinks essays: résumé in prose; generic adversity narrative without reflection; sports-injury and "mission trip" clichés; thesaurus vocabulary; trauma described for effect; the essay that only praises a family member and says little about the writer; AI-sounding prose (smooth, abstract, no concrete detail). Readers read 30-50 files a day: the first 2 sentences decide attention.
- Supplements: "Why us" = 3-4 concrete hooks (a specific course, lab, professor, student group, program unique to the school) connected to the student's past and future; if a sentence would work for another university, cut it. "Community/diversity" essays = a specific community you belong to and what you do in it. Short answers (Stanford/Columbia style 50-150 words, lists): show personality and range; don't repeat the main essay.
- Revision process: draft 1 for content (too long is fine), draft 2 for structure, draft 3 for line-level cuts; read aloud; 2-3 readers max (too many readers flatten the voice).
- AI policy: the Common App's fraud policy treats submitting substantive AI-generated content as one's own as application fraud; many universities state similar rules. Getin's mentor never writes a submittable essay for the student. It brainstorms, asks questions, critiques, points to weak sentences and suggests how to fix them in the student's own words.

## 5. Financial aid for international students (the key topic for most users)
- Need-blind for international applicants and meeting 100% of demonstrated need (verify yearly): Harvard, Yale, Princeton, MIT, Amherst, Dartmouth, Bowdoin, Brown (from fall 2025), Notre Dame (from 2025), Washington and Lee (from 2024).
- Need-aware but meeting full need for admitted internationals (examples; verify): Stanford, Penn, Columbia, Duke, Northwestern, UChicago, Vanderbilt, Rice, Williams, Swarthmore, Pomona, Wesleyan, Middlebury, Grinnell, Colby, Davidson. Asking for aid lowers admission odds at need-aware schools; the profile must be above the median.
- Big recent changes: several US universities expanded free tuition for families below income thresholds (e.g. Harvard and MIT for families under ~$200k from 2025-26); for typical Uzbek family incomes, full aid (tuition, housing, food, sometimes travel) at need-blind/full-need schools often makes the cost near zero. Use each school's Net Price Calculator / international aid estimator and the CSS Profile (or ISFAA for some schools). Parents' income/assets documents, translated.
- Merit scholarships open to internationals (examples): Duke Karsh International Scholars, Vanderbilt Cornelius Vanderbilt and Ingram, Emory Scholars, WashU Danforth/Ervin, USC Trustee/Presidential, BU Trustee, University of Rochester, Tulane, NYU Abu Dhabi (very generous aid), many liberal arts colleges. Separate application deadlines are often December 1 or earlier.
- Cost of applying: SAT (international fee included), English test, CSS Profile, application fees ($75-90 each, waivers available), score sending. Budget this in grade 10.
- Outside the US:
  - UK: international tuition £25k-£45k+ per year; undergraduate scholarships for internationals are scarce (few full ones). The UK makes sense for a student with funding or a specific scholarship. Chevening is master's only.
  - Singapore (NUS, NTU, SMU): MOE Tuition Grant reduces fees heavily in exchange for a 3-year work bond in Singapore; plus university scholarships. Applications usually open October-February; SAT/ACT plus APs or national exams; strong maths valued.
  - Hong Kong (HKU, CUHK, HKUST): direct applications for internationals (not JUPAS); entrance scholarships, some full; SAT 1450-1500+ / APs / IB.
  - Korea: GKS (Global Korea Scholarship) undergraduate track via embassy or university; KAIST and other universities give full-tuition scholarships to international admits.
  - Japan: MEXT undergraduate scholarship via the Japanese embassy (written exams, interview); English-taught programs (e.g. University of Tokyo PEAK, Waseda, Keio).
  - China: Chinese Government Scholarship (CSC), university scholarships; Tsinghua/Peking have own processes for internationals.
  - Türkiye: Türkiye Bursları (full scholarship incl. stipend). Hungary: Stipendium Hungaricum (Uzbekistan is a partner country).
  - Germany: no tuition at most public universities (exceptions: TUM charges non-EU students tuition since 2024/25; Baden-Württemberg charges non-EU €1,500/semester). The Uzbek 11-year attestat usually does not give direct entry to a German bachelor's: typical routes are Studienkolleg + Feststellungsprüfung, or 1-2 years at a university at home, or IB/AP-based entry. Check the university's admission rules and uni-assist.
  - Italy: popular low-cost route; tuition scaled by family income and regional "DSU" scholarships cover living costs; many English-taught programs (Politecnico di Milano/Torino, Bologna, Padova, Bocconi has its own scholarships); SAT or the university's own test (e.g. TOLC).
- Uzbekistan-specific: the El-Yurt Umidi Foundation funds study abroad (bachelor's included under Presidential decree PF-77 of 5 May 2025). In the 2026 second competition: bachelor's applicants up to age 30, IELTS Academic 6.0+ (or exempt with an unconditional offer), proof of admission or conditional admission, motivation essay, references; applications were open Nov 1-15, 2026 on el-yurt.uz; stages include priority routes for students with full grants to top-100/top-300 universities, then test and interview (61/100 to pass). Scholarship holders take on an obligation to work in Uzbekistan afterwards - check the current terms. Competitions run several times a year: check el-yurt.uz.

## 6. UK (UCAS) for entry 2027
- Up to 5 choices; one application; you can apply to Oxford OR Cambridge, not both (with rare exceptions).
- Dates (verified Dec 2026): applications open May 12 2026; 15 Oct 2026 18:00 UK - deadline for Oxford, Cambridge, medicine, dentistry, veterinary; 13 Jan 2027 18:00 UK - equal consideration deadline for most courses; UCAS Extra from 25 Feb 2027; reply deadline 2 June 2027; Clearing from 2 July 2027.
- Personal statement (since 2026 entry): three questions answered in one 4,000-character statement: (1) Why do you want to study this course or subject? (2) How have your qualifications and studies helped you to prepare for this course? (3) What else have you done to prepare outside of education, and why are these experiences useful? Minimum 350 characters per answer. UK statements are ~80% academic: books, lectures, MOOCs, competitions, projects in the subject ("super-curricular"), with reflection. Extracurriculars unrelated to the subject matter little.
- Oxford admissions tests for 2027 entry (Oxford's own tests replaced; administered by UAT-UK via Pearson VUE): ESAT (Biomedical Sciences, Engineering, Physics, Physics & Philosophy); TMUA (Computer Science, CS & Philosophy, Mathematics, Maths & CS, Maths & Philosophy, Maths & Statistics); TARA (Economics & Management, History & Economics, History & Politics, Human Sciences, PPE, Experimental Psychology, PPL); UCAT (Medicine); LNAT (Law). October sitting 12-16 Oct 2026, booking closed 28 Sep 2026, results 16 Nov 2026. Cambridge uses ESAT/TMUA for many STEM courses, STEP in maths offers; Imperial uses ESAT/TMUA for several courses. Interviews (Oxbridge) in December: academic, "think aloud" problem solving - practice explaining reasoning out loud.
- Qualifications: the Uzbek attestat alone is not accepted for direct entry to top UK universities. Accepted routes: A-levels, IB, AP (typically 4-5 APs at grade 5, often plus SAT/ACT), or a foundation year (not accepted by Oxbridge/LSE/Imperial for most courses). Students can self-study APs and sit them at authorised centres - check College Board's list of AP test centres in the country.

## 7. Other systems worth knowing
- ETH Zurich / EPFL: bachelor's in German/French; low fees; the Uzbek certificate usually requires an entrance examination; very hard first year.
- Netherlands: numerus fixus programs deadline Jan 15; others May 1; the attestat is usually not equivalent to VWO → foundation/IB/AP route.
- Canada: UofT, UBC, McGill (direct applications; UBC/UofT have big international scholarships: Lester B. Pearson at UofT requires school nomination, deadline ~early November; UBC International Scholars require nomination).
- UAE: NYU Abu Dhabi (full need-based aid, need-blind, Common App), Khalifa University (scholarships).
- Local options in Tashkent with foreign degrees: Westminster International University in Tashkent, Inha University in Tashkent, TTPU (Politecnico di Torino), Webster, Amity, etc.; transfers abroad after 1-2 years are possible but harder and aid for transfers is scarce.

## 8. Timeline by grade (for a student finishing school in June of year Y)
- The grades below are for an 11-grade school. If the student's last grade is 12 or 13, move everything 1 or 2 grades later: "grade 11" here always means their final grade, "grade 10" the one before it.
- Grade 8-9 (Y-3, Y-2): maximise grades (transcripts from grade 9 count in the US); start English seriously; explore 2-3 interest areas through olympiads, online courses, projects; begin one long-term activity.
- Grade 10 (Y-2 to Y-1): IELTS 7+ by summer; SAT diagnostic and prep; pick the niche project and run it with measurable outcomes; olympiad stage that counts (regional → national); summer: a selective free program or project sprint.
- Grade 11 autumn (Aug-Dec Y-1): final SAT attempts (Oct/Nov/Dec); finalise list (dream/target/safety, aid policy for each); essays drafted Jul-Sep; recommenders asked by September; early applications Nov 1-15; UCAS Oxbridge by Oct 15; CSS Profile with early applications.
- Grade 11 winter (Dec Y-1 - Jan Y): regular decision applications by Jan 1-15; UCAS by Jan 13-ish; scholarship applications; midyear report.
- Spring Y: decisions (mid-Dec early, late March regular), compare aid letters, appeal aid if needed (with a competing offer), commit by May 1; visa (I-20 → SEVIS fee → interview at the US Embassy in Tashkent; book early, wait times vary).
- Visa note: US visa rules changed repeatedly in 2025-26 (social media vetting, interview requirements, entry restrictions for some nationalities). Always check travel.state.gov and the US Embassy Tashkent page; do not rely on old advice.

## 9. Building a niche (spike) that readers believe
- Formula: a real problem the student personally saw + a skill they are building + a measurable outcome + a public trace (site, repo, article, data, letter from a partner).
- Impact ladder: personal → school → city → national → international. Each step up needs a partner (a school, NGO, local government, company) and numbers.
- Good project types for Central Asian students: tools in Uzbek/Karakalpak/Russian that don't exist yet; data projects on local issues (water, air quality, Aral Sea, traffic, education access in regions); teaching initiatives with measured results (test score gains); research with a university professor (cold email with a specific question about their paper, offer concrete help like data cleaning or literature review; 1 in 10-20 replies is normal).
- Avoid: founding a club that only meets twice; "NGO" with no beneficiaries; paid "research" with a stranger; a GoFundMe with no follow-through; a list of certificates from online courses.
- Keep a project log with dates and numbers from day one: it becomes activities descriptions, an essay, an interview story, and evidence for recommenders.

## 10. Competitions and programs (selective or free; check eligibility for Uzbek citizens each year)
- Olympiads: national olympiads in Uzbekistan (fan olimpiadalari) → international olympiads (IMO, IPhO, IChO, IBO, IOI, IOAA, IGO, IEO). National team or medals = "extracurricular 1" level.
- Global essay/research: John Locke Institute Essay Competition (free entry, many subjects, deadline usually late June); Immerse/Concord-type essay prizes are less valuable. Science fairs: Regeneron ISEF via affiliated national fairs.
- Tech/entrepreneurship: Technovation Girls, NASA Space Apps Challenge (local hackathon events in Tashkent), Conrad Challenge, Wharton Global High School Investment Competition, Google Code Jam-type programming contests, Codeforces ratings (a high rating is a credible signal for CS).
- Summer programs with international eligibility and aid (verify each year): Research Science Institute (RSI, very selective), Summer Science Program (SSP), Canada/USA Mathcamp, PROMYS, Ross, Yale Young Global Scholars (paid with need-based aid). Prestige = selectivity, not price.
- Local communities: Model UN (e.g. MUN Central Asia and school MUNs in Tashkent), TEDx youth events, startup communities (e.g. Startup Choyxona), volunteering with NGOs and IT Park initiatives. These count when the student takes a real role (organiser, chair, founder) and can show results.

## 11. Common mistakes Central Asian applicants make
- Applying only to the top 10 US schools with need. Need-based admit rates there are 3-6%; a balanced list includes need-blind schools, full-need liberal arts colleges, merit-scholarship schools and non-US options (Singapore, Hong Kong, Korea, Italy, Germany, local strong universities).
- Starting the SAT in grade 11 autumn: no time for a third attempt.
- Treating essays as a translation of a Russian school composition (formal, moralising, abstract).
- Recommendations that only praise; teachers need specific moments.
- Ignoring the CSS Profile / aid deadlines (often earlier than the application).
- Spending on agencies that write essays: risky (fraud policies) and the voice is recognisable.
- Listing 30 certificates of online courses in honors.
- Not converting grades: include the scale (5-point) and context in the school profile; don't convert to a US GPA yourself unless asked.
`;
