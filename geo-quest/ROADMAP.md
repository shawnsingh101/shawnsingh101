# Intelligence Quest: roadmap

What's next and how a new idea gets in. *How* things are built is in [GUIDELINES.md](GUIDELINES.md). What shipped is
in `src/changelog.ts`; finished plans and their build notes are in `archive/ROADMAP_DONE.md` (read only if needed).

## How a new topic gets in

1. **Proposal**, short: **home** (one subject/section), **tags and lenses** (where else it shows, never copied), **items**
   (Wikidata *collection*, written *deck*, or built data), **card types** (and anything new they need), **sources and
   pictures**, **size** (a core starter set; deep decks later), **outline** with section sizes and three sample cards,
   **links**.
2. **Decision**: build now, or queue it.
3. **Build** per GUIDELINES.md and the subject guide, with the release steps.
4. **Done**: update its *In progress* entry; a rule learned goes into the guide.

## In progress

**Punjabi voice, take 2** (owner request 2026-12-19). **UPDATE v1.179.0: 509 Guru Granth Sahib lines now play real Sehaj Path recordings (owner rated the pilot all Good and approved adding them; CC BY-NC-SA 4.0, credited in Settings and `public/voice/LICENSE.txt`; remove them if the app ever earns money). Built by `scripts/gurbani-audio.py` (rerun after adding verse lines). Still on the Hindi device voice: about 90 more GGS lines with only weaker clips, the 90 Dasam Granth lines, names/places/vocabulary. Next: modern Punjabi lane (IndicF5 won; needs speed-up, batches of 50, owner listens first; ask what was wrong in ਜਲੰਧਰ). The older MMS generator is obsolete for scripture. The sweep has not been re-run since this build.** Older notes follow. Take 1 (Meta MMS clips, v1.179 draft) was listened to by the owner and every clip sounded wrong, so the clips, changelog line and credit were removed (never merged); the code stays: `src/punjabiVoice.ts` + `speak()` in `Native.tsx` play `public/voice/pa/index.json` clips when present (none now: falls back to the Hindi voice), `scripts/gen-punjabi-voice.py` (needs a better voice and a pronunciation step), `data/punjabi-voice-respell.json`. Why take 1 failed: MMS is the weakest Punjabi model in the 2025 Interspeech benchmark; raw Gurmukhi spelling was fed in with no pronunciation step; silence trimming at -45 dB may have clipped soft onsets; shipped without anyone listening. **Rule: never bulk-generate before the owner has listened to a pilot.** Findings: Commons has 4,374 Lingua Libre Punjabi recordings (Category:Lingua_Libre_pronunciation-pan, one speaker made 3,802) but they match only 18 of our 906 texts (mostly Punjab districts); the Gurbani Foundation guide (gurbanifoundation.com/pronouncing-gurbani) says a final sihari/aunkar is silent unless a case ending (ਹੁਕਮਿ hukam-e) and a final ਹੁ is -o, which depends on each word's grammar; no open Gurbani recitation audio with a clear license was found. Plan: (1) pilot of about 30 texts (names, vocabulary, 15 scripture lines with tricky features) through candidate voices (IndicF5, indic-tiny-tts-punjabi, optionally a cloud Punjabi voice), shown unlabeled on a listening page for the owner to rate; (2) modern Punjabi: human recording (Commons/Lingua Libre, family can record gaps) > winning machine voice > Hindi; (3) Gurbani: ask the Gurbani Foundation/SikhNet about recordings, check Shabad OS data for word grammar, machine voice plus a per-word fix list; (4) batches of 50, owner listens before the next. Status: step 0 done; step 1: the 30-text blind listening page is built (`scripts/punjabi-pilot/`, key in `key.json`), waiting for the owner's ratings; pick the winner per lane from them, then pilot-batch 50. **Pilot 1 result (owner ratings, 1 wrong to 3 good, avg): IndicF5 names 2.6 / everyday 3.0 / scripture 1.8; tiny female 2.5 / 2.4 / 1.4; tiny male 1.8 / 2.8 / 1.7; MMS 1.4 / 2.8 / 1.4. IndicF5 wins modern Punjabi (but about 75 s per text on CPU: 208 names/terms is hours; try fewer steps or a GPU); no machine voice is good on scripture. Owner notes: a final sihari or aunkar is normally silent in Gurbani words (ਸੋਚਿ ਨਾਲਿ ਸਚੁ ਜਾਨਿ ਹਰਿ ਵਿਣਾਸੁ ਨਿਰੰਜਨੁ; the inner sihari of ਹਰਿਮੰਦਰ too); `prep2.py` implements that. ਜਲੰਧਰ was wrong in every voice (ask what is wrong). Scripture lane: owner suggests free human Gurbani audio: Hugging Face `Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati` (line-level, 10 GB), `gurbani-nitnem-bani-v4`, `gurbani-sehaj-path-v3` (all CC BY-NC-SA 4.0, gated: the owner must accept the terms on their own Hugging Face account), `khalisfoundation/GurbaniAutopilotBench` (license 'other', gated), karanbirsingh/live-gurbani-captioning-benchmark-v1 (GitHub, CC BY 4.0). Check after access: README sources and who recorded it, whether clips are one line each, ShareAlike on our clips, coverage of our lines, disk (stream and keep only matches).** **Scripture lane, human recordings (owner accepted the Hugging Face terms 2026-12-19):** `Gurbani-AI-sevadaar/gurbani-sehaj-path-v3-pangati` (CC BY-NC-SA 4.0; 114,682 clips, 220 Sehaj Path recordings, 78 readers among our matches; one clip per SGGS line, labeled with the STTM text, `sggs_line_id`, `ang`, quality fields; the source audio belongs to the original recorders and is shared for research, education and sewa). Coverage of our verse lines (`scripts/punjabi-pilot/gurbani/index.py`): 599 of our 641 Guru Granth Sahib lines have at least one `good` clip (1,299 clips); the 90 Dasam Granth lines (Jaap, Savaiye, Benti Chaupai) are not in it; most misses are headings and colophons. Method: read only the text columns of the 23 parquet shards through `HfFileSystem` (no 10 GB download), match by squashed text, then pull only the chosen rows' audio (`pick.py`). Pilot: 10 pilot lines, up to 3 readers each, on a private listening page for the owner to rate (key in `key2.json`); **no audio is in the repo yet: ask the owner before committing any, because of the original-recorders rights and the ShareAlike condition (clips would carry CC BY-NC-SA and credit Gurbani-AI-sevadaar and the recorders)**. Also: Nitnem v4 (mostly Sukhmani Sahib, 341,759 clips) for the Banis; the Internet Archive Namdhari uploads have no license (not usable). Notes: IndicF5 loads only by hand (its remote code breaks on transformers 5; see `run_f5.py`); Indic-Speak (bodhan-ai, 22 languages) is gated with a custom license, not tried; `ai4bharat/vits_rasa_13` (CC BY 4.0, gated) not tried yet.

**Skill trees** (Philosophy first, then Art, Music, Literature, Critical theory, International relations, Psychology, Sociology, Political thought, Government, Science built from their decks by `genericSpec`; owner request 2026-12-19; PROTOTYPE, merged; Today tab replaced by a slim study bar): Library › Philosophy has a *Skill tree | List* switch (`src/views/Tree.tsx`). Code: `src/components/SkillTree.tsx` (scrolls with the page, no zoom; era bands and Library sections both use Notion-style covers (`src/components/Cover.tsx`: Change cover by pasting a Commons link or uploading, drag to reposition, saved in localStorage `geoquest:covers`; defaults in `src/banners.ts`, the owner chose this over a side-by-side painting); a thinker's deck sheet shows the thinker's photo, branch, era, influences and sibling-deck chips; era bands with thinkers packed in a grid and grouped by branch colour; a face is grey until you know cards, then fills with its branch colour and its ring fills; the line to the thinker it came from lights up once started; tap a thinker for their decks), data in `src/philosophyTree.ts` (about 125 thinkers, `from` = main influence, `also` = second influence, DRAFT links to be checked). A Philosophy deck whose thinker is not listed shows under a "More thinkers" branch. Decisions for the owner: (1) should the tree's links be the real locks (a thinker unlocks at half of the one they came from) or stay a picture over today's `after:` locks; (2) extend to other subjects (People, Film, Critical theory)? (3) the Movements and Big questions decks are not on the tree yet. Seen only with Wikipedia faces blocked in the sandbox, and with fake progress on a 430 px phone; not tried on a real phone.

**Film › Japanese cinema** (owner request 2026-12-17; proposal accepted, batch 1 built v1.174, batch 2 built v1.175, batch 3 built v1.176, batch 4 built v1.177, batch 5 built v1.178; all five batches are built. **Batch 5 (v1.178)**: `Film/5 British cinema/` (11 decks: history; Ealing and Hammer; documentary to New Wave; Powell and Pressburger; Reed and The Third Man; Loach and Leigh; Lean's films; and four on Lawrence of Arabia: the film, the making, truth and legend, T. E. Lawrence and Seven Pillars) plus Life deck `People/8 Writers and filmmakers/20 David Lean` (Faces Q55260), from Wikipedia raw (read 2026-12-17; the Lawrence of Arabia article almost in full, the others their leads and key sections). Not done: Hitchcock's British period and the other British directors (Olivier, Reed's other films, Powell's Life deck, Hitchcock), British actors, Brief Encounter, Great Expectations, Black Narcissus and The Red Shoes as separate deep dives, the 1970s to today (Channel 4, Merchant Ivory, Danny Boyle and so on, since the article's later sections were not read), and `also in:` links between Lean's films deck, the Lawrence decks and his Life deck. **Batch 4 (v1.177)**: `Film/4 Film theory/` has 15 decks (map; early theorists; Soviet montage; Bazin and Kracauer; auteur theory; semiotics and Deleuze; psychoanalysis and the gaze; feminist film theory; cognitive and analytic; realist movements; French New Wave; Third Cinema and Dogme; critics; terms; writing film history), built from Wikipedia raw articles on each theorist, theory and movement (read 2026-12-17; no syllabus was given, so the choice of topics is mine). The Wikipedia articles *Classical film theory*, *Realist film theory*, *Expressionist cinema*, *Suture* and *Film historiography* did not exist or loaded as errors, so German Expressionism, suture, Cavell and Sobchack's phenomenology, Nichols on documentary, Metz's other works, Deleuze's own arguments (only the titles and sources are covered), the Frankfurt School's film writing (Benjamin, Adorno), Third Cinema beyond the manifestos, and *Screen* theory are not covered; the historiography deck is thin (one deck from film-history titles named in the Bordwell and Film theory articles). No primary texts were read. **Batch 3 (v1.176)**: `3 Directors/1 Akira Kurosawa: films` and Life deck `People/8 Writers and filmmakers/19` (Faces Q8006), plus short combined life-and-films decks `2`–`13` (Ozu, Mizoguchi, Naruse, Honda, Kobayashi, Ōshima, Imamura, Suzuki, Kitano, Miyazaki, Kore-eda, Hamaguchi), from the Wikipedia articles on each (raw, read 2026-12-17; only part of the Akira Kurosawa article's style and legacy sections, and the first part of each other article, were read). Not done: Life decks and Faces for the twelve (the combined decks stand in), Yojimbo, Ran, Kagemusha, High and Low and Throne of Blood have no own film decks (they sit in the Kurosawa films deck), Kurosawa's collaborators (Mifune, Shimura) and the Ozu/Mizoguchi/Naruse films themselves, Ghibli beyond Miyazaki, and no `also in:` links. The tatami shot is now covered in the Ozu deck (batch 1 had left it out). Batches 4 and 5 remain. **Batch 2 (v1.175)**: `5 Japanese horror/` is five decks, not six (roots; the classic ghost films; the J-horror boom; themes and readings; ghosts and their names) from Wikipedia raw *Japanese horror*, *Kaidan*, *Yūrei*, *Onryō*, *Ugetsu*, *Onibaba*, *Kuroneko*, *Kwaidan*, *Ring*, *Ju-On*, *Dark Water*, *Audition* (read 2026-12-17); `6 Film deep dives/1–7` Rashomon, Kwaidan, Godzilla (1954), Cure, Pulse, Akira, The Wind Rises; `Film/1 Soviet cinema/2 Andrei Rublev.md` beside Tarkovsky's films. Not done: a 'Film deep dives' shelf in `src/tags.ts` (the decks sit in their own folder instead), `also in:` links between the deep dives and the Kurosawa and Tarkovsky films decks (Cure and Pulse deep dives were written to avoid repeating those cards, so linking is optional), scholarly critics of Japanese horror (no source for them was read: the themes deck cites only critics named in the Wikipedia articles), Yūrei's Buddhist ghosts and Ikiryō beyond a card each, Lafcadio Hearn's own life, and the Ju-On remake sequels. The *Akira* themes cards rest on the article's summary of Napier and Lamarre, not on their books. Still to build: batches 3 to 5 as below, without the horror and deep-dive parts. **Batch 1 notes follow.** Built: `decks/Film/3 Japanese cinema/` with `1 History of Japanese cinema/` (8 decks, from the silent era and benshi to the 2020s; Wikipedia *Cinema of Japan*, *Benshi*, *Japanese New Wave*, raw, read 2026-12-17), `2 Forms and terms/` (3 decks: genres, the stage and the narrator, studios and ideas; *Jidaigeki*, *Kaiju*, *Mono no aware*), `4 Kiyoshi Kurosawa/` (3 films decks: 1990s, 2000s, 2010s and after; Wikipedia articles on each film) and his Life deck `People/8 Writers and filmmakers/18` (Faces Q53834, found by SPARQL with birth date 1955-07-19). Number 3 (Directors), 5 (Japanese horror) and 6 (Deep dives) are left free in the folder. Not built, in this order: **batch 2** Japanese horror (6 decks: kaidan roots, Ugetsu/Onibaba/Jigoku/Kuroneko/Kwaidan, the onryo and the J-horror boom, themes, critical debates, terms and critics; scholarship, e.g. Balmain, McRoy) and the deep dives (Rashomon, Kwaidan, Godzilla 1954, Cure, Pulse, Akira, The Wind Rises; Cure and Pulse are already taught inside the Kurosawa films decks, so their deep dives must go further than plot and carry `also in:`; Andrei Rublev goes beside Tarkovsky's films with `also in:`); **batch 3** Akira Kurosawa and the directors (Ozu, Mizoguchi, Naruse, Honda, Kobayashi, Oshima, Imamura, Suzuki, Kitano, Miyazaki, Kore-eda, Hamaguchi); **batch 4** Film theory (classical, continental, analytic, criticism, historiography, movements; ask the owner for a syllabus first); **batch 5** British cinema and *Lawrence of Arabia*. Left out of batch 1 on purpose: Noh, *ma* and the tatami shot (not in the sources read), the Kurosawa open letter of 2023, Doppelganger and *Eyes of the Spider* (the articles would not load), and *The Samurai and the Prisoner* (its release date in Wikipedia was stale). Thin: the Golden Age deck follows one overview article, so Ozu, Mizoguchi and Naruse each need a Life deck. No pictures yet (no Commons file names checked), no `also in:` links yet.

**REMOVE AFTER THE OWNER'S FINAL INTERVIEW (Mon 2026-12-21), when the owner asks:** the Foreign Service decks hold personal prep in a public repo, by the owner's choice. **Foreign Service interview questions, staged** (v1.173, owner request 2026-12-17): `decks/Foreign Service/2 Interview questions/` (3 decks x 48 cards: which story, bottom line, STAR triggers; stages unlock in order via new `after:` front matter in `src/notes.ts`). Source: the owner's FSO final-interview PDF (26 pages; read in full). Built from our own short wording; every bottom line and trigger is a draft for the owner to edit. Not built: the 23 questions left blank in the PDF, a final stage of unseen questions, and what the red question labels in the PDF mean (asked, not yet answered). Same release: autoplay read-aloud fix (`speakAnswer` in `src/components/Native.tsx`: stale end events from a cancelled voice, a dropped utterance and cancel-then-speak could release the card early; now only the newest voice reports its end, with a length-based backstop). Tested with a simulated voice, not on a real phone.

- **Dashboard: macro health, trade rebuild, company charts, release alerts and reports (owner request 2026-12-16; owner said go; v1.171 built parts 1–3, parts 4 (alerts, reports) NOT started)**. DONE in v1.171: new cards (producer vs consumer prices with the gap line, growth/jobs/sentiment, consumer credit, home prices, financial stress, Fed balance sheet and fiscal, dollar, world stocks, metals/gas/bitcoin); trade rebuilt as a country report (HS 4-digit products, 15 sectors, partners, trend, oil; code in `scripts/sync-dashboard.mjs`, view `TradeCard`); company chart (share price 1D/1M/3M/1Y/5Y/Max from Yahoo, then market value); every chart has Value / % change (value is the default), Start at 0, and Max (history now goes back as far as each source: FRED 80y, monthly points before 5y); every card has an (i) explainer pop-up (`src/dashboardHelp.ts`: add an entry when adding a card). Needs `NODE_USE_ENV_PROXY=1` to run the sync inside the cloud sandbox. Known gaps: the World Bank was returning 502 during the build, so the trade card's 'Over time' view is empty until a nightly run succeeds (the script keeps last night's trend if the bank is down); Wikipedia's company list answered 429 so market-value bars are last night's; the Petroleum card needs the `EIA_KEY` repo secret for the nightly job; CN/IN/RU monthly unemployment series do not exist on FRED (annual estimates used, each tries 4 times: could skip); dashboard.json is ~1.3 MB (300 KB gzipped). PART 4 BUILT (v1.172, UNTESTED end to end: sending email and the scheduled runs can only be tried on GitHub): release watch + flash emails (CPI, PPI, jobs, FOMC), weekly briefing; rules in `guides/economics.md`. Owner must add repo secrets SMTP_USER, SMTP_PASS, ALERT_TO (optional ANTHROPIC_API_KEY, EIA_KEY) and merge to main (scheduled workflows run only from the default branch). Next: GDP/PCE releases, a BLS API key for faster detection. ORIGINAL PROPOSAL: Home: Dashboard (Today tab), `scripts/sync-dashboard.mjs` and `src/views/Dashboard.tsx`; no new cards or decks. Facts found: the sync runs once a night (07:17 UTC, `geo-quest-sync.yml`); the Petroleum section is empty (needs the `EIA_KEY` secret in the repo); Russia has no trade data. Sandbox cannot reach bls.gov, federalreserve.gov or newyorkfed.org (host allow-list asked for). Parts: (1) **New numbers**, all on FRED unless noted: producer prices (PPI final demand `PPIFIS`, core `PPICOR`, with a "PPI minus CPI" gap line), credit (consumer credit `TOTALSL`, revolving `REVOLSL`, card delinquency `DRCCLACBS`, card interest rate `TERMCBCCALLNS`; household debt by type from the NY Fed is blocked for now), stress (high-yield spread `BAMLH0A0HYM2`, investment-grade spread, 10y-2y curve `T10Y2Y`, financial conditions `NFCI`), dollar and currencies (`DTWEXBGS`, euro, yen, yuan), growth and jobs (GDP, payrolls `PAYEMS`, jobless claims `ICSA`, job openings), housing (Case-Shiller `CSUSHPINSA`), inflation expectations (`T10YIE`), Fed balance sheet (`WALCL`), world stocks (Nikkei, Stoxx, FTSE, Shanghai, Sensex, as FRED or BIS allows), gold and copper, US deficit and interest cost. (2) **Trade rebuild**: Comtrade HS 4-digit products (`AG4`, tested: works) with top 10 per country, trade balance, top partners, 5-year trend; products grouped the way IMF and WTO reports do (energy, chips and electronics, vehicles, machinery, pharma, food, metals). (3) **Companies**: line chart first (1D, 1M, 3M, 1Y, 5Y; prices from a free source, to be chosen), market-cap bars second. (4) **Alerts and reports**: a GitHub Actions workflow watches release days (BLS CPI, PPI, jobs; FOMC; GDP) from a calendar file, pulls the number within minutes, rebuilds `dashboard.json`, and emails a flash note; a Monday weekly report (what changed, then an analysis of all the numbers together). Open decisions: how email is sent (Gmail app password as repo secret, or a Claude scheduled task using the connected Gmail), and where the analysis text is written.

- **History tidy-up, owner request 2026-12-16 (v1.168)**: History folders now sit on seven shelves (`HISTORY_SHELVES` in `src/notes.ts`; display only, ids unchanged). About 110 cards across History were reworded to stand alone (the audit only catches "That/Its…" openers; `scripts/suggest-pictures.mjs` is new for finding pictures). Open: (1) pictures: v1.170 ran `scripts/suggest-pictures.mjs decks/History --apply` then `--apply --sentence`; History went from ~410 to 1,720 pictures on 3,891 cards. The rest are mostly abstract cards (dates, ideas); a few matches are loose and the owner can fix them by hand; (2) Library front page: built v1.169 (districts in `src/subjects.ts` `DISTRICTS`/`SHORT`; a new subject not listed there lands in "More"). `npm run sweep` takes over 20 minutes here; its Library selectors were updated but it did not finish, so a focused check opened all 33 subject tiles at both sizes.

- **AI queue** (done, v1.136–1.142; see the AI entry below): Dante life deck, AI people, History of AI, how AI works, companies, cross-links. The old `QUEUE-ai.md` is now only a record.

- **History, owner request 2026-12-14 (second list)**: built v1.161: Ottoman Empire (7 decks) and History of Turkey (5). History of Central Asia was already built (v1.148). v1.162: South America (9 decks, from the whole *History of South America* article; no pictures). v1.163: Middle East (11 decks, 11th century to 2026; no pictures; 2023–2026 only from the one article, marked `as of`). v1.164: South Asia (11 decks, built from *History of India* and *History of Pakistan*; Bangladesh, Sri Lanka and Nepal added in v1.165: 3, 4 and 3 decks). All six requested topics are done.

**History and religion queue** (owner request 2026-12-14): Ancient Greece, Ancient Persia, French history, Napoleonic Wars, Crimean War, Japan, African civilizations, then Christianity, Islam, Judaism, Buddhism, Hinduism, plus deeper Mandela and Pushkin. Proposals and build order in [QUEUE-history.md](QUEUE-history.md); statuses there.

**AI people, concepts, companies and links** (owner request 2026-12-14; built one row at a time, owner says "Continue"). Order: (1) Dante life deck, People; (2) AI people batch 1: Dario Amodei, Sam Altman, Mustafa Suleyman, Geoffrey Hinton, Jensen Huang, each a life deck (Demis Hassabis already has one); (3) batch 2: Satya Nadella, Elon Musk, Mark Zuckerberg; (4) fill the empty History of AI deck, era by era from the 1950s to now; (5) How AI works in build-up order: machine learning basics, neural networks and deep learning, language models and tokens, the transformer, pretraining and scaling, making models useful (RLHF, reinforcement learning), reasoning, agents and self-improvement (RSI), looking inside (mechanistic interpretability); (6) Companies: new decks for Google and Meta (OpenAI, Anthropic, Google DeepMind exist in `Artificial intelligence/6 AI models/`; Gemini goes with DeepMind); (7) links between related decks: a card shows in every related deck (person, company, technology) with one set of progress (`also in:`). Done: row 1, v1.136, Dante Alighieri: `decks/People/8 Writers and filmmakers/17 Dante Alighieri.md` (~50 cards; lesson; Faces Q1067 under new heading Italian literature, id checked by SPARQL). Source: Wikipedia raw (read 2026-12-14); pictures are files that article uses, checked on Commons. Not on cards: the Divine Comedy's contents (circles, cantos, characters), which would be a separate Works deck; the Eclogues and *Quaestio de aqua et terra*; Dante's Latin letters; the Henry Holiday and Botticelli portraits' own histories. Row 2 done, v1.137: `People/10 Technology leaders/1–4` (Amodei, Altman, Suleyman, Huang; new folder, row 3 goes here as 5–7) and `People/4 Scientists and mathematicians/7 Geoffrey Hinton.md`; Faces under Artificial intelligence (Q103335665, Q7407093, Q16847797, Q92894, Q305177, by SPARQL with birth dates). Source: Wikipedia raw (read 2026-12-14; the 2026 events come only from those articles, so check them). Left out on purpose: Altman's sister's dismissed lawsuit and other family or private matters, Amodei's wife's past business, Huang's tax trusts. Kept, attributed: Altman's firing and Toner's account, Suleyman's 2019 leave, Huang's 2026 resignation (marked `as of`). Not on cards: Hinton's capsule/GLOM detail, Suleyman's Reos clients, Altman's Worldcoin countries one by one. Row 3 done, v1.138: `People/10 Technology leaders/5–7` (Nadella, Musk, Zuckerberg), Faces Q7426870, Q317521, Q36215 (SPARQL). Source: Wikipedia raw (read 2026-12-14); 2026 events (Musk's March and May 2026 verdicts, xAI joining SpaceX, 2026 donations, Nadella's Jan 2026 remarks) come only from there, so check them. Left out: marriages, children and the Epstein section for Musk; Musk's Grok section was empty in the article, so Grok has no card; Zuckerberg's Llama and Meta AI are not in his article and go in the Meta deck (row 6). Wikipedia says Musk gave OpenAI $50 million while Altman's article cites OpenAI's $45 million; the card says 'according to Wikipedia'. Row 4 done, v1.139: `Artificial intelligence/1 History of AI.md` stays ONE lens deck (the audit and `also in: History of AI` from the Empire of AI notes need that title) and now has its own ~100 cards in ten era headings plus a lesson; a folder of era decks would clash with the deck's name, so split it only if the owner wants. Source: Wikipedia *History of artificial intelligence* (raw, read 2026-12-14; 2017–2026 only from there). No pictures yet (no Commons filenames checked); no `also in:` links yet (row 7). Not on cards: the article's long precursor and 'arts and literature' passages, the Cyc and frames detail, the 2025 China/US government sections beyond one card, the period after 2024's models. Row 5 done, v1.140: `Artificial intelligence/2 How AI works/` is now a folder: `0 AI notes from your books` (the old lens deck, renamed; the Empire of AI notes' `also in:` lines now say that title) and `1`–`8` the eight concepts in the owner's build-up order, each with a plain-English lesson and about 20–30 cards. A deck and a folder can't share the name 'How AI works', hence the rename. Sources: Wikipedia raw (Machine learning, Neural network (machine learning), Deep learning, Large language model, Byte-pair encoding, Transformer (deep learning), Neural scaling law, RLHF, Reinforcement learning, Reasoning model, AI agent, Recursive self-improvement, Mechanistic interpretability; read 2026-12-14). NOT from those articles (standard published work, check): superposition, the Golden Gate Claude feature (2024), induction heads, Chinchilla being DeepMind's, the 'query/key/value' plain-English glosses, the lesson sentences on RLHF's role in ChatGPT. Left out on purpose: the AI agent article's 2026 incidents (OpenAI models breaching Hugging Face and an Australian Medicare site) because they rest on one source; the RSI article's legislative details beyond one card. No pictures, no `native:` lines. Row 6 done, v1.141: `Artificial intelligence/7 AI companies/1 Google.md` and `2 Meta.md` (new folder; ~65 and ~70 cards, a lesson each). OpenAI, Anthropic and Google DeepMind keep their model-lineup decks in `6 AI models`; Gemini stays there. Sources: Wikipedia raw (Google, Meta Platforms, Llama (language model), Tensor Processing Unit, Google Brain; read 2026-12-14); 2026 items (Muse Spark, the 2026 court cases and settlements, Google's Finland data centers) come only from there, marked `as of`, so check them. Left out on purpose: executives' private matters, Google's long list of products by year and privacy/pay-equity lawsuits, Meta's tax affairs and election-related items. No pictures, no `also in:` links yet (row 7). Not built: Meta (Llama) as an `aimodels.ts` lab with `lineup:` cards (still queued). Row 7 done, v1.142: about 100 `also in:` lines added to existing cards (no card text changed, so no progress reset): person decks (Amodei, Altman, Suleyman, Huang, Nadella, Musk, Zuckerberg, Hassabis, Hinton) link to the company, model, concept and History of AI decks, and those decks link back to the people. Rules found: one `also in:` line per card (a second line replaces the first); a deck title with a comma (only 'Reasoning, agents and self-improvement') can be the sole target of a line, never one of several; cards written with 'he/she' were not linked, because they would show in another deck without a name. Not linked yet: Huang/Nvidia cards beyond the GPU one (no Nvidia deck), Hinton's and Hassabis's later-life cards, and the model decks' cards beyond the main ones. Plan complete; next topic per the queue above.

**History › Russia and ancient Rome** (owner request 2026-12-14; v1.135): `decks/History/History of Russia/` (11 decks, ~330 cards, chapters of Wikipedia's *History of Russia*: prehistory to the Federation; the Russo-Ukrainian war stays in its own deck) and `decks/History/History of ancient Rome/` (11 decks, ~280 cards, the history section of Wikipedia's *Ancient Rome*; deck 11 is `depth: deep`, themes from Mary Beard's *SPQR*). Sources: Wikipedia raw wikitext only (read 2026-12-14); pictures are the files those articles use, checked against Commons. Not read: *SPQR* itself (public repo, and not available), so deck 11 is Wikipedia plus general knowledge with only the citizenship-edict view credited to Beard; ask the owner which chapters of the book to build out. Not done: Russian names are in the `native:` lines of leaders and terms only, not every place; no Faces entries yet for the Russian and Roman figures (Wikidata ids not looked up); `also in:` links to People and to History by place; the Eastern (Byzantine) Empire; Wikipedia's Ancient Rome *Society, Culture, Technology* sections (separate decks); Russia's Historiography and the Time of Troubles in more detail. Check any card that surprises you: written fast from the articles, no second read.

**Poetry** (owner request 2026-12-12; v1.134): `decks/Poetry/`: `0 Best known` (23 cards, global mix), `1 Chinese poetry` (Tang poetry; Li Bai 4 poems, Du Fu 2, Wang Wei 2, More Tang poems 6: 14 poems), `2 Russian poetry` (Pushkin: 2 poems; Lermontov, Tyutchev, Blok), `3 American poetry` (Dickinson 2, Frost 2, Hughes and Williams). Rules in [guides/poetry.md](guides/poetry.md). Code: parts blocks take `lang:` and `line | respelling` (`parseRecall` in `src/notes.ts`, `RecallCard` in `components/Recall.tsx`: a speaker per line, one for the whole poem); voices prefer a woman's (`woman` in `Native.tsx`); music is now generative folk (`startFolk` in `src/sound.ts`, setting `musicFolk`), Korobeiniki removed. Next: check every line, pinyin and respelling with a reader of the language; add the poets to People › Faces (Wikidata ids); more Tang poems (Du Fu's *Climbing the Heights*, Li Bai's *Drinking Alone Under the Moon*, Wang Wei's *Farewell*), Song poems (Su Shi, Li Qingzhao), more Russian (Akhmatova and Mandelstam are mostly still in copyright: check), more American (Whitman, Poe); a "Words worth remembering" shelf (sayings, speeches) using the same parts cards; a poem-per-day Today card.

**Languages › Russian** (owner request 2026-12-12; v1.131): `decks/Languages/Russian/`, `1 Alphabet` (3 decks, 38 letter and rule cards) and `2 Starter vocabulary` (7 decks, ~140 words, two cloze cards each, native line with stress + respelling + speaker). Rules in [guides/languages.md](guides/languages.md). Music: `setMusicStyle` in `src/sound.ts` plays Korobeiniki (synthesized) while the card on screen is in Languages › Russian (Settings → `musicRu`, default on); not listened to on a real device yet. v1.133: `3 Everyday vocabulary` (9 decks, ~120 words, `depth: deep`: unlocks after half of the starter words). Next: **check every stress mark, plural and verb form against OpenRussian/Wiktionary** (not reachable from the sandbox; ask to allow `en.wiktionary.org` or paste a list); tier 3 (frequency-ordered, about 300 more), then example sentences, noun cases, a second tune (Kalinka), then other languages (siblings of Russian under `decks/Languages/`).

**Autoplay** (owner request 2026-12-12; v1.127): `src/autoplay.ts` (the timing rule, the estimate, which cards play), `components/AutoButton.tsx`
(button with the estimate, on deck sheets and sections), Quiz page button, Settings → Autoplay, player in `Study` (`auto` prop: step clock, drain bar,
pause, speed −/+, skip, `AutoRecall` for parts cards). Rules: passive = nothing recorded; a pressed grade counts as in Study (or as a quiz answer
from the Quiz page); never writes a quiz score; practice cards are left out; map-tap cards flip. Plays every card in the selection in deck order
(setting to mix), not just what's due. v1.128: speed cap 4.5; Settings → Autoplay "Read answers aloud" (`autoRead`, device English voice via `speakAnswer` in Native.tsx, the step timer waits for the voice) and "Still there?" (`autoAway`, 20 untouched cards, overlay in Study). Ideas not built: reading the question too / names in their own language, a time budget ("play 10 minutes"), starting from Today.

**AI models** (owner request 2026-12-12; v1.126): decks `Artificial intelligence/6 AI models/1–3` for OpenAI (15 cards), Anthropic (13) and
Google DeepMind (10). New `lineup: Lab | Model` line after a card; its back draws `src/aimodels.ts`'s lineup for that lab (component
`ModelLineup`), the model lit, newest tagged *frontier*; the audit checks the names. Next: xAI (Grok), Meta (Llama), Mistral, Alibaba
(Qwen), DeepSeek, one deck and one lab entry each (not yet built); an "AI frontier now" overview (one card per lab, as of) on The AI race.
Sources: my knowledge through 2025; for 2026, WebSearch (Wikipedia's API was rate-limited), mostly press and the labs' own blog pages.
**Check before trusting** the 2026 entries marked `reported: true` (GPT-6 Astra, GPT-6.3 Astra, Gemini 4 Argon, Claude Fable 5.2) and the
dates of GPT-5.5, Mythos Preview, Gemini 3 against the labs' own posts; search results disagreed on several (which Gemini 4 model is newest,
whether GPT-5.6 belongs in the lineup).

**Philosophy, Presocratics to today** (owner request 2026-12-10; plan, tiers and order in [QUEUE-philosophy.md](QUEUE-philosophy.md)):
everyone in Russell's *History of Western Philosophy*, then everything since, by person (Life + Ideas decks) and later by topic
(problem decks). Batch 1 (v1.90): Thales, Pythagoras, Heraclitus, Parmenides. Life decks `People/3 Philosophers/3–6`; Ideas decks
in a new folder, `decks/Philosophy/0 Ancient philosophy/1–4` (`school:` Milesian school, Natural philosophy; Pythagoreanism;
Process philosophy; Eleatic school, each with Presocratic philosophy); Faces: new heading Ancient Greek philosophy (Thales Q36303,
Pythagoras Q10261, Heraclitus Q41155, Parmenides Q125551, ids read from the Wikipedia articles; Thales is not Q9312, which is
Kant). Sources: the four Wikipedia articles and SEP's Presocratics, Heraclitus, Parmenides and Pythagoras entries (iep.utm.edu and
plato.stanford.edu added to the environment's allowed hosts; read 2026-12-10). Wikipedia rate-limits: one request per minute worked.
Thin or contested, marked on the cards: everything about Thales and Pythagoras is reported long after (Diogenes Laertius, Porphyry,
Iamblichus); the eclipse, the Halys, the theorem and the number philosophy carry the historians' doubt. Not on cards: the SEP's
long discussions of Parmenides's fragment 6 and the modal reading, Heraclitus's fragment numbering. Batch 2 (v1.91): Anaximander, Anaximenes, Empedocles, Anaxagoras. Life decks `People/3 Philosophers/7–10`; Ideas decks
`Philosophy/0 Ancient philosophy/5–8` (`school:` Milesian school, Natural philosophy; Pluralism). Faces: Q42458, Q80612, Q83375,
Q83041, found by SPARQL on query.wikidata.org (English label plus occupation philosopher; Wikipedia's API was rate-limited
again). Sources: SEP (Presocratics, Empedocles, Anaxagoras) and IEP (Anaximander, Anaximenes; SEP has no Anaximander entry);
read 2026-12-10, Wikipedia articles not read for these four. Thin, marked: Anaximenes's and Anaximander's lives (a few
reports); Anaxagoras's dates (scholars disagree). Not on cards: Anaxagoras's five principles beyond mixture and predominance,
Empedocles's double-cosmogony scholarship in detail. Left out as unsourced here: Empedocles's "immortal god" self-description.
Batch 3 (v1.92, owner asked to continue with Aristotle): Democritus, Protagoras, Aristotle. Life decks `People/3 Philosophers/11–13`;
Ideas decks `Philosophy/0 Ancient philosophy/9–15` (Democritus `school:` Atomism; Protagoras Sophism, Relativism; Aristotle five decks:
ideas, nature and life, logic, ethics, politics and the arts, `school:` Aristotelianism, Peripatetic school, plus Virtue ethics and Logic
where they fit). Faces: Democritus Q41980, Protagoras Q169243, Aristotle Q868 (read from query.wikidata.org by label plus occupation
philosopher; Wikipedia's API stayed rate-limited and wikidata.org is blocked here). Sources: SEP (Democritus, Protagoras, Aristotle and
his logic, ethics, politics, metaphysics, natural philosophy and psychology entries) and the Wikipedia articles on Protagoras and
Aristotle; Wikipedia's Democritus article was not read (rate limit), so his Life deck is short and follows the SEP. Not on cards: the SEP's
long scholarly detail on the syllogistic moods and the modal syllogistic, Aristotle's Metaphysics books VII to IX in depth, the
"agent intellect", Aristotle's lost dialogues, his biology book by book. Left out as unsourced here: the Aristotle-poisoned-Alexander story
(mentioned once as speculation), anything about Democritus from the doxographers beyond the SEP. Thin or contested, marked on the cards:
the Democritus-as-Protagoras's-teacher story (the SEP calls it highly improbable), Protagoras's trial and shipwreck, whether Aristotle taught
Alexander for two years or eight. Aristotle was built before Socrates and Plato at the owner's request; they come next and link back with
`also in:` where Aristotle replies to Plato.
Batch 4 (v1.93, same branch as batch 3): Socrates and Plato. Life decks `People/3 Philosophers/14–15`; Ideas decks `Philosophy/0 Ancient
philosophy/16–19` (Socrates: ideas, `school:` Socratic philosophy, Virtue ethics; Plato: ideas; Plato: the Republic; Plato: love, the soul and
the later dialogues, `school:` Platonism). Faces: Socrates Q913, Plato Q859 (SPARQL). Sources: SEP (Socrates, Plato, Plato's Ethics, Plato's
Middle Period Metaphysics and Epistemology; Plato's Myths fetched but little used) and the IEP Plato article (the biography, the Forms,
the soul, love, late dialogues); Wikipedia's Plato article was rate-limited, so it was not read. Socrates's Ideas deck is the Socrates of
Plato's early dialogues (marked). Not on cards: the Socratic fallacies, the Symposium's speeches one by one, the Theaetetus and Sophist in depth
(the SEP and IEP entries on them were not read), Plato's mathematical-astronomical details in the Timaeus, the Seventh Letter's authenticity
debate beyond a note. Plato's Ideas decks should link to Aristotle's with `also in:` in a later pass.
Open for the owner: should
Tier B thinkers get one short deck (assumed) or the full two? 

Batch five (v1.94, Ancient era finished): Epicurus (Life plus two Ideas decks: ideas, and pleasure and the good life), Zeno of Citium (Life plus
two Stoicism Ideas decks: nature and knowledge, and virtue and the good life, which cover the school as a whole, with Chrysippus and Cleanthes on the cards),
Pyrrho (Life plus Ideas, `school: Pyrrhonism`) and Plotinus (Life plus Ideas). Faces: Q43216, Q171303, Q192313, Q134189 (SPARQL). Sources: SEP
(Epicurus, Stoicism, Pyrrho, Plotinus), IEP Stoicism (Zeno's teachers), Wikipedia's Zeno article (the life; the lentil-soup and shipwreck stories are marked as anecdotes).
Not on cards: Stoic logic (propositions, the paradoxes, modality) and the later Stoics, left for Seneca, Epictetus and Marcus Aurelius; Lucretius; the Cyrenaics;
later Pyrrhonism beyond what the Pyrrho entry mentions (the Skepticism entry was fetched but not read, so Sextus and Aenesidemus need their own pass).


Batch six (v1.95, Book II begins; new folder `decks/Philosophy/2 Medieval philosophy`): Augustine (Life plus three Ideas decks: knowledge and the mind; will, evil and
grace; the two cities and time) and Boethius (Life plus two: logic and theology; the Consolation). Faces: new heading "Medieval philosophy", Q8018, Q102851 (SPARQL).
Sources: SEP Augustine and SEP Boethius only. Not on cards: Augustine's Trinity psychology beyond the image of God, sexuality and gender (SEP section 9), the Donatist
theory of coercion, the Confessions' memory book beyond time; Boethius's Categories commentary in depth, Boethius on music. 

Batch seven (v1.96): Avicenna (Life plus two Ideas decks), Averroes (Life plus one) and Anselm (Life plus two). Faces: Q8011, Q39837, Q43939 (SPARQL).
Sources: SEP Ibn Sina, SEP Ibn Sina's Metaphysics, SEP Ibn Rushd, SEP Anselm. Not on cards: Avicenna's Floating Man and his medicine (the SEP entries
read say little), Avicenna's natural philosophy, Averroes's medicine and the Latin condemnations in detail, Anselm's Cur Deus Homo argument beyond a summary,
the motto's two "misunderstandings" (that section was not read), al-Ghazali and al-Farabi (Tier B).

Batch eight (v1.97): Aquinas (Life plus three Ideas decks), Duns Scotus (Life plus two) and Ockham (Life plus two). Book II is done. Faces: Q9438, Q190089, Q43936 (SPARQL).
Sources: SEP Aquinas, SEP Duns Scotus, SEP Ockham. Not on cards: Aquinas's treatment of the passions, the Eucharist and the Trinity, Scotus's divine-will arguments in the Reportatio beyond a summary,
Ockham's theory of consequences and obligations, his physics beyond the mathematics point, and Tier B scholastics (Bonaventure, Albert the Great, Abelard, Eriugena, Anselm's successors). Next: Book III (Modern), starting with Machiavelli.

Batch nine (v1.98, Book III begins; folder `Philosophy/3 Early modern philosophy`): Machiavelli (Life plus two Ideas decks), Erasmus (Life plus one), More (Life plus one), Bacon (Life plus two). Faces: Q1399, Q43499, Q42544, Q37388 (SPARQL; Wikidata gives Erasmus 1466, the deck follows SEP's 1469).
Sources: SEP Machiavelli, Erasmus, Thomas More, Francis Bacon. Not on cards: Machiavelli's Florentine Histories, Art of War detail and the last third of the SEP entry (republican leaders), Erasmus's last political sections, More's Richard III and polemics, Bacon's Salomon's House, his moral and political philosophy and substantial natural philosophy. Next: Hobbes, Descartes, Spinoza, Leibniz.
  Batch ten (v1.99, Book III continues): Hobbes (Life plus two Ideas), Descartes (Life plus two), Spinoza (Life plus three), Leibniz (Life plus three). Faces: Q37621, Q9191, Q35802, Q9047 (SPARQL). Gaps: Hobbes's Method and Philosophy of Religion sections, Descartes's science detail, sense perception and the Passions of the Soul, and Spinoza's Part V proofs and Political Treatise are not on cards. Next: Locke, Berkeley, Hume, Rousseau.
  Batch eleven (v1.100, Book III continues): Locke (Life plus three Ideas), Berkeley (Life plus two), Hume (Life plus three), Rousseau (Life plus two). Faces: Q9353, Q82049, Q37160, Q6527 (SPARQL). Gaps: Locke on personal identity, freedom and philosophy of science (separate SEP entries), Berkeley's Alciphron, language, Passive Obedience and economics (supplements), Hume's passions and the missing middle of the external-world and ethics sections, Rousseau's language, the Confessions and the sections on place in history. Next: Kant (Ideas decks), Hegel, Schopenhauer.
  Batch twelve (v1.101, Book III continues): Kant (three Ideas decks; Life deck already existed), Hegel (Life plus three Ideas), Schopenhauer (Life plus two). Faces: Q9235, Q38193 (SPARQL; Kant already listed). Sources: SEP entries on Kant, Kant's moral philosophy, Hegel and Schopenhauer. Gaps: Kant's Transcendental Aesthetic in detail, the Analogies, Paralogisms and Antinomies, his political philosophy and *Perpetual Peace*, religion, and the Formula of Autonomy and the Realm of Ends; Hegel's Logic beyond the opening (essence and the concept), the Philosophy of Right on morality and the state in detail, and the lectures on aesthetics and the history of philosophy; Schopenhauer's *Parerga*, ethics essays, and his later qualification of the thing in itself. Next: Nietzsche (books), Bentham, Mill, Marx (Ideas decks), Bergson, William James, Dewey, Russell's logicians.
  Batch thirteen (v1.102, Book III continues): Nietzsche (three Ideas decks in `Philosophy/1 Friedrich Nietzsche/`; Life and the first three book decks already existed), Bentham (Life plus two), Mill (Life plus three). Faces: Q60887, Q50020 (SPARQL). Sources: SEP entries on Nietzsche, Bentham and Mill. Gaps: Nietzsche's self and self-fashioning, his style, the individual later books (Daybreak, Zarathustra, Beyond Good and Evil, Twilight, The Antichrist, Ecce Homo) as book decks, and the political side; Bentham's civil law and political economy in depth, the Constitutional Code detail and his influence; Mill's associationism, psychology and freedom, relativity of knowledge, the Hamilton book, and his writings on authority, representative government and political economy. Next: Marx (Ideas decks), Bergson, William James, Dewey, Russell's logicians.
  Batch fourteen (v1.103, Book III continues): Marx (three Ideas decks; Life deck existed), Bergson (Life plus two), William James (Life plus three), Dewey (Life plus two). Faces: Q42156, Q125249, Q131805 under a new heading "French and American philosophy" (SPARQL; James's label is shared by many items, id picked by birth date 1842). Sources: SEP entries on Marx, Bergson, James and Dewey. Gaps: Marx's early writings in detail, the Manifesto, politics of revolution and the Paris Commune on the philosophical side (a Sociology Marx deck also exists, so this one avoids overlap); Bergson on laughter, relativity (Duration and Simultaneity) and his reception; James on the Principles chapters on the self and on pragmatism's critics, and the Pragmatism/Meaning of Truth debates; Dewey's psychology (reflex arc), metaphysics of experience, religion (A Common Faith), aesthetics in depth and his political books. Next: Russell's logicians (Frege, Cantor, Peano, Wittgenstein), then Book III's remaining names.
Batch (v1.104, owner asked for "Russell's logicians and the rest"): Frege, Cantor, Peano, Whitehead, Russell. Life decks `People/3 Philosophers/50–52` (Frege, Whitehead, Russell) and `People/4 Scientists and mathematicians/5–6` (Cantor, Peano; `shelves: Math, Philosophy`); Ideas decks in a new folder `Philosophy/5 20th century and now/1–6` (Frege; Cantor; Whitehead; Russell in three: logic and number, language and knowledge, religion and society; `school:` Logicism, Analytic philosophy, Philosophy of language, Set theory, Philosophy of mathematics, Process philosophy, Logical atomism, Neutral monism, Humanism). Peano is one short Tier B deck (life and axioms together). Faces: new heading Analytic philosophy and logic (Frege Q60028, Russell Q33760, Whitehead Q183372) and Cantor Q76420, Peano Q191029 under Mathematics and physics (ids from query.wikidata.org by label). Sources: SEP (Frege, Russell, Russell's paradox, logicism, early set theory) read 2026-12-10; Wikipedia raw wikitext (`action=raw`, works without rate limits) for Cantor, Peano, the Peano axioms, Whitehead and Principia Mathematica. Not on cards: Frege's Julius Caesar problem and the neo-Fregean revival, Russell's logical-atomist lectures in detail, his ethics beyond emotivism and error theory, Whitehead's mathematics (universal algebra, extensive abstraction) beyond one card, Cantor's Cantor set and trigonometric series. Thin or contested, marked: Cantor's depression (Wikipedia gives both the hostility and a bipolar reading), Frege's debt to the Stoics (one scholar's cumulative case), Peano versus Dedekind on the axioms, Russell versus Zermelo on who found the paradox first. Frege's 1924 diary is in his Life deck as part of the record. Principia's 1+1=2 page and the 600-pound loss are on Whitehead's Life deck only (from his Wikipedia article). Wittgenstein is next in this era (a Life deck and two Ideas decks: *Tractatus*, *Investigations*); his logical atomism links back to Russell's language deck. Open for the owner: should Tier B thinkers get one short deck (assumed) or the full two? Next: Wittgenstein, then Carnap and the Vienna Circle, Popper, Quine; or return to Socrates, Plato, Epicurus, Zeno of Citium, Pyrrho, Plotinus.
Batch (v1.105, owner asked for "Wittgenstein next and rest"): Wittgenstein, Popper, Carnap. Life decks `People/3 Philosophers/53–55`; Ideas decks `Philosophy/5 20th century and now/7–13` (Wittgenstein x3, Popper x2, Carnap x2). Faces: Q9391, Q81244, Q76519 under Analytic philosophy and logic. Next: Quine, then Kripke, Rawls, Nozick, Parfit, per QUEUE-philosophy.md.
Batch (v1.106, owner said "continue"): Quine. Life deck `People/3 Philosophers/56`; Ideas decks `Philosophy/5 20th century and now/14–15`. Faces: Q214969. Source: SEP Quine. Next: Kripke, Rawls, Nozick, Parfit, per QUEUE-philosophy.md.
Batch (v1.107, owner said "go"): Rawls, Kripke. Life decks `People/3 Philosophers/57–58`; Ideas decks `Philosophy/5 20th century and now/16–19`. Faces: Q172544, Q298521. Sources: SEP Rawls; Wikipedia (Kripke; the SEP has no Kripke entry). Next: Nozick, Parfit, Nagel, Searle, Dennett, Chalmers, Singer, then the continental list, per QUEUE-philosophy.md.
Batch (v1.108, owner said "Nozick and Parfit"): Nozick, Parfit. Life decks `People/3 Philosophers/59–60`; Ideas decks `Philosophy/5 20th century and now/20–23`. Faces: Q205927, Q962160. Sources: Wikipedia raw (the SEP URLs for both returned 404). Next: Nagel, Searle, Dennett, Chalmers, Singer, then the continental list, per QUEUE-philosophy.md.
Batch (v1.109, owner said "Nagel, Searle, Dennett and Chalmers"): Life decks `People/3 Philosophers/61–64`; Ideas decks `Philosophy/5 20th century and now/24–30` (Nagel x2, Searle x2, Dennett x2, Chalmers x1). Faces: Q350239, Q295012, Q215263, Q366123. Sources: Wikipedia raw. Searle's Life deck states the 2019 university finding briefly and neutrally. Next: Singer, then the continental list (Heidegger, Sartre, Merleau-Ponty, Gadamer, Arendt), per QUEUE-philosophy.md.
Batch (v1.110, owner said "Singer and the continental list"): Singer, Heidegger, Sartre, Merleau-Ponty, Gadamer, Arendt. Life decks `People/3 Philosophers/65–70`; Ideas decks `Philosophy/5 20th century and now/31–39`. Faces: Q211539, Q48301, Q76356, Q60025, Q9364, Q212639 (Singer under Analytic; Heidegger, Gadamer, Arendt under German philosophy; Sartre, Merleau-Ponty under French and American philosophy). Sources: Wikipedia raw. Heidegger's Nazi Party membership is stated plainly in his Life deck. Thin spots: Heidegger's later thought (one short deck), Sartre and Arendt Ideas could take a second deck. Next: remaining gaps, e.g. Husserl, Camus, Levinas, Ricoeur, Rorty, MacIntyre, Anscombe, Foot, Williams, per QUEUE-philosophy.md.
Batch (v1.111, owner said "Husserl, Camus, Levinas and the rest"): Husserl, Camus, Levinas, Ricoeur, Rorty, MacIntyre, Anscombe, Foot, Williams. Life decks `People/3 Philosophers/71–79`; Ideas decks `Philosophy/5 20th century and now/40–48`. Faces: Q58586, Q34670, Q153034, Q192066, Q215258, Q310178, Q229646, Q297493, Q345641. Sources: Wikipedia raw. Camus's affairs left out; Levinas's war service stated plainly. Thin spots: one Ideas deck each. Next: Murdoch, Nussbaum, Kuhn, Feyerabend, per QUEUE-philosophy.md.
Batch (v1.112, owner said "Murdoch, Nussbaum, Kuhn and Feyerabend"): Murdoch, Nussbaum, Kuhn, Feyerabend. Life decks `People/3 Philosophers/80–83`; Ideas decks `Philosophy/5 20th century and now/49–52`. Faces: Q217495, Q235470, Q184980, Q78497 (all under Analytic philosophy and logic). Sources: Wikipedia raw. Murdoch's affairs and Feyerabend's wartime service are stated briefly and plainly. Thin spots: one Ideas deck each; Feyerabend's quantum-mechanics work and Nussbaum's political books could take second decks. Next: topic decks, effective altruism, philosophy of technology, per QUEUE-philosophy.md.
Batch (v1.113, owner said "the next philosophy batch"): Elisabeth of Bohemia, Anne Conway, Margaret Cavendish, Émilie du Châtelet. Life decks `People/3 Philosophers/84–87`; Ideas decks `Philosophy/3 Early modern philosophy/50–53`. Faces: Q61389, Q260404, Q242640, Q7286 (under Renaissance and early modern philosophy). Sources: Wikipedia raw. Elisabeth left no systematic work, so her Ideas deck rests on the Descartes letters. Thin spots: one Ideas deck each. Next: Hypatia, Hildegard of Bingen, Wollstonecraft, then the topic decks and 21st-century philosophy, per QUEUE-philosophy.md.
Batch (v1.114, owner said "Hypatia, Hildegard and Wollstonecraft"): Hypatia, Hildegard of Bingen, Mary Wollstonecraft. Life decks `People/3 Philosophers/88–90`; Ideas decks `Philosophy/0 Ancient philosophy/26`, `2 Medieval philosophy/18`, `3 Early modern philosophy/54`. Faces: Q11903 (Ancient), Q70991 (Medieval), Q101638 (Early modern). Sources: Wikipedia raw. Hypatia's murder is stated briefly and without detail; Wollstonecraft's suicide attempts and affairs are left out. Thin spots: one Ideas deck each; Hildegard's music and medicine could take a second deck. Next: the topic decks and 21st-century philosophy (effective altruism, philosophy of technology), per QUEUE-philosophy.md.
Batch (v1.115, owner said "the topic decks"): nine problem decks in `Philosophy/6 Big questions/1–9` (free will, mind and body, knowledge and doubt, induction and cause, universals, the good life, justice and the state, God and the proofs, personal identity). Each has a lesson summarizing the positions by era, then who-said-what cards with `related:` links to the thinkers. No `also in:` borrowing yet (it is built for History by place); the cards are new, so progress is separate. Written from the thinkers' decks and standard positions, not new source reading; check any card that surprises you. Thin spots: no Eastern or non-Western voices yet (separate plan); deck depth is about 20 cards each. Next: 21st-century philosophy (effective altruism, philosophy of technology), then more problems (time, language, beauty).
Batch (v1.116, owner said "21st-century philosophy"): MacAskill, Ord, Bostrom, Floridi. Life decks `People/3 Philosophers/91–94`; Ideas decks `Philosophy/5 20th century and now/53–56`; topic decks `Philosophy/6 Big questions/10–11` (effective altruism; the philosophy of technology). Faces: Q20684655, Q7811863, Q460475, Q214119 (Analytic philosophy and logic). Sources: Wikipedia raw. MacAskill's FTX ties and Bostrom's 2023 apology for a 1996 email are stated neutrally in the Life decks, with no cards on the email. Thin spots: Ord's Ideas deck is short (the source is thin); other voices to add: Hilary Greaves, Shannon Vallor, Kate Crawford. Next: more problem decks (time, language, beauty), then the non-Western traditions plan.
Batch (v1.117, owner said "the next philosophy batch"): five more problem decks in `Philosophy/6 Big questions/12–16` (time; language and meaning; beauty and art; truth; right and wrong). Written from the thinkers' decks and standard positions, as in v1.115, with `related:` links; no new source reading, so check any card that surprises you. Thin spots: about 20 cards each; Eastern and other non-Western voices absent. Next: more problems (death and meaning, the self and others, causation and science, war and peace), more people (Hilary Greaves, Shannon Vallor, Kate Crawford, Foucault, Habermas and Beauvoir as Ideas decks), then the non-Western traditions plan.
Batch (v1.118, owner said "build that first batch and wrap up the western canon"): Kierkegaard, Peirce, Smith, Ayer, each with a Life deck (`People/3 Philosophers/95-98`) and Ideas decks (`Philosophy/3 Early modern philosophy/55-60` for Kierkegaard x2, Peirce x2, Smith x2; `5 20th century and now/57` for Ayer). Faces: Q6512, Q187520, Q9381, Q243757 (SPARQL; under "French and American philosophy"). Tier B, one combined Ideas deck each: Seneca, Epictetus and Marcus Aurelius (`0 Ancient philosophy/27`), Pascal (`3 Early modern philosophy/61`), Voltaire (`62`), Fichte (`63`), G. E. Moore (`5 20th century and now/58`). No Faces entries or Life decks for Tier B. Sources: SEP (Kierkegaard, Peirce, Smith's moral and political philosophy, Vienna Circle, Seneca, Epictetus, Marcus Aurelius, Pascal, Voltaire, Moore) and Wikipedia raw (Kierkegaard, Peirce, Smith, Ayer, Fichte; the IEP page for Ayer and the Wikipedia page for Language, Truth and Logic would not load). Gaps: Kierkegaard's hope and virtues section, Peirce's probability, continuum and logic sections, Smith's jurisprudence and the Adam Smith problem, Ayer's sense-data and other-minds chapters and the 1946 introduction in detail, Voltaire's Newton wars and Maupertuis dispute, Fichte's Jena system detail and economics. Still open in the western canon: Montesquieu, Schelling, Xenophanes, Zeno of Elea, Diogenes, Burke, Strawson, Davidson, Putnam, Godel, plus movement decks (phenomenology, existentialism, virtue ethics, feminist philosophy, philosophy of science). Non-Western proposal is in QUEUE-philosophy.md.
Batch (v1.119, owner's free will and determinism course list): one short Ideas deck each in `Philosophy/5 20th century and now/59-71`: Frankfurt, van Inwagen, Lewis, Pereboom, Chisholm, Clarke, Ginet, P. F. Strawson, Wolf, Fischer, Wallace, Earman, Marilyn McCord Adams (the hard-fact article is hers, not Robert Adams'). Ayer and Nagel were already built. Cards also added to `6 Big questions/1 Free will and determinism`. Source: SEP (compatibilism, incompatibilism arguments and theories, free will, moral responsibility, causal determinism, free will and foreknowledge, agency). Not built: Salmon (Wesley or Nathan? ask the owner). No Faces entries.
Batch (v1.120): six short Ideas decks: Xenophanes (`0 Ancient philosophy/28`), Zeno of Elea (`29`), Diogenes (`30`), Montesquieu (`3 Early modern philosophy/64`), Schelling (`65`), Burke (`66`). Sources: SEP (Xenophanes, Zeno, Montesquieu, Schelling, Burke) and Wikipedia raw (Diogenes). Still open in the western canon: Davidson, Putnam, Godel, Spencer, Feuerbach, and movement decks (phenomenology, existentialism, virtue ethics, feminist philosophy, philosophy of science, German idealism, pragmatism, logical positivism). Their SEP texts were already fetched in the previous session's scratchpad but may be gone; refetch.
Batch (v1.121): Davidson (`5 20th century and now/72`), Putnam (`73`), Godel (`74`), short Ideas decks from SEP and Wikipedia raw. New folder `Philosophy/4 Movements/1-7`: phenomenology and existentialism, virtue ethics, feminist philosophy, philosophy of science, German idealism, pragmatism, logical positivism, built like Big questions (short lesson, then who held which). Movement decks are written from general knowledge plus the SEP entries and are brief; deepen later if wanted. The western canon is now closed except Spencer and Feuerbach (optional). Salmon from the owner's free-will list is waiting on which Salmon. Next: the Non-Western proposal in QUEUE-philosophy.md, waiting on the owner's four answers.
Clean-up (v1.124, owner request): (1) surname-only answers to "who?" cards now give the full name when the person has a Life deck (227 cards; Hegel as G. W. F. Hegel); other surname answers (people without a deck, other hints) were not touched. (2) Cards that leaned on a neighboring card ("wrote it", "this view", "the goddess") were rewritten to stand alone: about 30 in the philosophy and People decks, found by pattern search, not a full read. Other subjects were scanned the same way and looked fine. Not done: a model read of every deck for dangling references. Rule to follow: a card never says it, this or the goddess without naming what it means.
Follow-up fix (v1.125): every follow-up card in the Foreign Service scenario decks now starts with a "Case:" line restating the situation (64 cards), since they leaned on the card before.

**Foreign Service interview practice** (v1.122, owner request; applying economic track, wants equal coverage of every track): new subject `decks/Foreign Service/1 Interview hypotheticals/` with `1 The playbook`, `2 Consular officer scenarios` (39 cards incl. follow-ups), `3 The eleven competencies`; rules in guides/foreign-service.md. Source: the owner's hypotheticals file (old practice material, not official); answers written from general guidance, NOT checked against the FAM (travel.state.gov/fam.state.gov were allowed but returned a bot check; verify by hand). v1.123 done: decks 4 to 7 (Economic 13 situations, 9 of them written new plus the 2 from the file and an added follow-up; Political 13, 9 new; Management 12; Public Diplomacy 14), same format. Written-new scenarios are marked in the deck intro and have no source; the owner should read them. Next: check all model answers against the FAM, add competency tagging by hand, then situational judgment and the negotiation exercise. Possible new card type for say-it-aloud practice with a checklist.

**BAAJA debate decks** (owner request 2026-12-10; branch `claude/baaja-debate-decks`): the law as one Major-laws deck
(`decks/Government/1 United States/4 Congress/2 Major laws/3 Bipartisan American Affordability and Jobs Act.md`) and four
Policy decks under `decks/Policy/8 Energy/Permitting and the grid/` (history, the two sides, your take, explain it on the
street), plus a "Debates" rule in guides/policy.md. Sources checked: CRS R49506, R49510 (everycrsreport.com), Wikipedia,
Earthjustice's policy guide, USGS (Stava et al. 2025). Settled from the handoff: three divisions (C is the Survivor Justice
Tax Prevention Act, Sec. 3001); the 150-day window (Sec. 1110, 1134, 1205, 1305, 2201); NPDES 5→10 years (Sec. 1203); the
two-year EIS deadline is existing law, kept (the clock start narrowed); Sec. 2114 is EIA data collection, not a FERC
270-day rule (the 270 days in CRS is ESA state-assumption rules), so that claim is left off. Not on cards: CBO's totals (cbo.gov blocks
automated access), the $35 billion data-center estimate (Wikipedia, source unchecked), party tallies other than Wikipedia's.
Open: the owner should read "Your take" (built from the owner's assessment text) and edit it; Pub. L. 119-155 comes from
Wikipedia, GPO had not yet published it; the separate technical-corrections bill (S. 5848) is not on cards. The weekly
briefing for 2026-12-09 was not rebuilt here.

**Math rebuild** (v1.67; owner request 2026-12-04): the old single Calculus deck (built from Wikipedia, no structure) is replaced by
`decks/Math/1 Prelude to calculus/` (Active Calculus: Prelude to Calculus, Boelkins, CC BY-SA 4.0; chapters 1–5 as 14 decks)
and `decks/Math/2 Calculus/` (CLP-1 Differential Calculus, Feldman, Rechnitzer and Yeager, UBC, CC BY-NC-SA 4.0; limits,
derivatives, applications, antiderivatives as 11 decks). Cards are in our own words, each deck credits and licenses its source.
Equation definitions in `equations/Calculus.md`. Next: Active Calculus Multivariable (`activecalculus.org/multi/`, chapters 9–13:
vectors, vector-valued functions, partial derivatives, multiple integrals, vector calculus), then CLP-2 (integral calculus) if
wanted; worked-example practice cards need the Practice mode (row 2 below).

**Thinkers, leaders, writers and the International relations reading list** (v1.64, People + new subjects Sociology, Psychology,
International relations…; list and statuses in [QUEUE-people-ir.md](QUEUE-people-ir.md); rules in guides/people.md "Thinkers"):
about 125 people and a 134-book reading list, built a few per session. Decisions (owner, 2026-12-03): one Life deck and
one Ideas deck per thinker (Life under People by field; Ideas under the discipline's own subject, tagged `school:` so
*By school of thought* compares figures across folders); Che Guevara and Fidel Castro separate; International relations is
a new subject (reading list as 8 decks, one per Part); card counts stay as the guides set them (deeper dives later as
`depth: deep` decks); no bare tally cards; criticism/limitations cards only for ideas, books, laws, arguments; leaders and
the controversial get the same care for failures as for achievements. Built so far (v1.63): the `school:` lens (code,
`src/notes.ts`), rules in GUIDELINES §1 (8, 9, 10, 14) and the guides, the queue file, and the pilot, Émile Durkheim
(Life in `decks/People/6 Social scientists/`, Ideas in `decks/Sociology/1 Classical theory/`, about 50 cards).
Batch 2 (v1.64): Max Weber, Auguste Comte, W. E. B. Du Bois (Life in `decks/People/6 Social scientists/`) and Karl Marx
(Life in `decks/People/9 Political thinkers/`, a new folder); all four Ideas decks in `decks/Sociology/1 Classical theory/`
(`school:` Interpretive sociology, Antipositivism; Marxism, Conflict theory; Positivism; Atlanta School, Pan-Africanism).
Wikidata ids checked against Wikipedia (Comte Q12718, Du Bois Q158060, Weber Q9387, Marx Q9061) and added to Faces.
Decisions: Marx's Ideas deck sits in Sociology (his `shelves:` list Economics and Philosophy); the Life decks leave
criticism out, so Du Bois's Stalin eulogy sits in his Life deck as part of the record and the regimes-in-Marx's-name
question sits in Marx's Ideas deck with both readings; headings must not contain an answer (the audit refuses it).
Batch 3 (v1.65): Skinner, Piaget, Freud, Jung. Life decks `decks/People/6 Social scientists/5–8`; Ideas decks
`decks/Psychology/1 Major thinkers/1–4` (`school:` Behaviorism; Constructivism, Developmental psychology; Psychoanalysis,
Depth psychology; Analytical psychology, Depth psychology), so Freud and Jung compare under Depth psychology. Added the
`people` and `brain` icons (the Sociology Ideas decks had used `people`, which didn't exist and drew blank), and blurbs for
Sociology and Psychology in `src/subjects.ts`. Fixed italics in card text (`Rich` in `src/components/Code.tsx` now draws
`*italic*`, also around a blank; Lessons use the same rule). Jung's Nazi-era record and the Spielrein relationship are in
his Life deck; the Temple Grandin allegation about Skinner was left out as not established.
Batch 4 (v1.68): Lévi-Strauss and Mead, a new subject, Anthropology. Life decks `decks/People/6 Social scientists/9–10`;
Ideas decks `decks/Anthropology/1 Major thinkers/1–2` (`school:` Structuralism; Culture and personality, Cultural
relativism), `globe` icon, Anthropology blurb, `samoan` speaker code. Wikidata Q128126, Q180099 (Faces headings
Structuralism, Cultural anthropology). Sources: both Wikipedia articles (read 2026-12-04); Mead's *Culture and
Commitment* three cultures and the Arapesh/Mundugumor/Tchambuli temperaments are the standard summaries of her books,
not from the article. Her criticism (Freeman, Fortune, the covert Omaha notes, the Manus photos) is in the Ideas deck.
Batch 5 (v1.69): a new subject, International relations. Carr, Morgenthau, Waltz, Keohane: Life decks in
`decks/People/12 International relations scholars/1–4`, Ideas decks in `decks/International relations/1 Major thinkers/1–4`
(`school:` Classical realism; Neorealism, Defensive realism; Neoliberal institutionalism, Liberalism), `flag` icon, blurb,
`latvian` speaker code; Faces Q274764, Q77161, Q356069, Q544500. Reading list Part I as one deck,
`decks/International relations/2 Reading list/1 Part I The foundations.md` (a table of the ten books in the lesson, a section
per book, a Which book? section); *Man, the State, and War* is taught in Waltz's Ideas deck and shown in Part I with `also in:`.
Thin sources, marked on the cards: Betts's anthology, Braumoeller, Doyle, Howard (only the authors' articles); Ames's Sun Tzu
cards rely on the Art of War article (Yinqueshan slips). Not from Wikipedia: Morgenthau's "a Machiavelli without virtù" on
Carr (his 1948 review), Clausewitz's trinity as people / army / government (Howard–Paret wording), Keohane's
sensitivity/vulnerability, harmony/cooperation, Grieco and Mearsheimer's critiques (standard textbook content).
Carr's Life deck carries his appeasement and pro-Soviet record (Mirsky, Katyn, Orwell); his Ideas deck the critiques.
Batch 6 (v1.70): Nye, Huntington, Tickner, Wendt: Life decks in `decks/People/12 International relations scholars/5–8`,
Ideas decks in `decks/International relations/1 Major thinkers/5–8` (`school:` Neoliberal institutionalism, Liberalism;
Historical institutionalism, Conservatism; Feminism; Constructivism), `bengali` speaker code; Faces Q210362, Q19074,
Q608112, Q68578. Reading list Part II as one deck, `decks/International relations/2 Reading list/2 Part II States power and
international order.md` (13 books). Thin sources, marked on the cards: Goldstein, Hudson, Hironaka, Liberman, Barnhart (no
book article), Copeland and Fieldhouse (authors' articles only); those cards follow publishers' descriptions and common
summaries. Tickner is thin on Wikipedia: her Life deck is short, her Ideas deck follows her works as commonly summarized
(1988 reformulation of Morgenthau, multidimensional security, hegemonic masculinity, "You Just Don't Understand").
Not from Wikipedia: Nye's three-level chessboard, Huntington's three marks of professionalism and snowballing, Wendt's
500 British vs 5 North Korean weapons (standard textbook content). Huntington's Life deck carries his apartheid-era advice
and the Lang affair; his Ideas deck the critiques of the clash thesis.
Batch 7 (v1.71): Mearsheimer, Walt, Fearon, Buzan, Finnemore: Life decks in `decks/People/12 International relations scholars/9–13`,
Ideas decks in `decks/International relations/1 Major thinkers/9–13` (`school:` Offensive realism, Neorealism; Defensive realism,
Neorealism; Rational choice, Bargaining theory; Copenhagen School, English School; Constructivism); `pashto`, `dari`, `chechen`,
`kinyarwanda` speaker codes; Faces Q461830, Q535356, Q6133798, Q2634998, Q6774399 (new Faces headings Offensive realism, Rational
choice, Copenhagen School). Reading list Part III as one deck, `decks/International relations/2 Reading list/3 Part III Military
institutions.md` (21 books; core Howard, Biddle, Shaara with 8–13 cards each). Decisions: no duplicate cards for a book taught in a
thinker's deck: *The Soldier and the State* lives in Huntington's Ideas deck (`also in: Part III: Military institutions`), *The Great
Delusion* and *The Purpose of Intervention* stay in Parts I and II and are shown in Mearsheimer's and Finnemore's Ideas decks with
`also in:`. Mearsheimer's Life deck carries his Ukraine record (2014 article, Feb 2022 prediction) with his critics in a note, the
Atzmon blurb and the Noelle-Neumann affair in the lesson; Walt's the Libya column; the Epstein/Dershowitz claim about Walt's
deanship was left out as not established. Thin sources, marked on the cards: Fearon and Finnemore Life decks (short articles);
in Part III, Finer, Cohen, Brooks and Stanley, Rosen, Adamsky, Kier, van Creveld, Talmadge, Mukhopadhyay, Tuunainen (no book
article; publishers' descriptions and common summaries). Not from Wikipedia: Howard's chapter titles, Biddle's modern system,
Finer's four levels, Cohen's four statesmen and "unequal dialogue", Brooks's four attributes, Posen's Fighter Command case, Kier's
1928 conscription argument, van Creveld's mission command and replacement system, Pollack's six armies, Talmadge's four practices
and cases, Finnemore's three cases in *National Interests* and her *Rules for the World* cases (standard textbook content).
Wikipedia read through its API with a User-Agent (2026-12-05); Commons pictures checked with the API (`action=query&titles=File:…`).
Batch 8 (v1.72): reading list Part IV as one deck, `decks/International relations/2 Reading list/4 Part IV Strategy and operational
art.md` (17 books; core Schelling, 12 cards, and Pape, 9; the two *Global Logistics and Strategy* volumes share one section).
Thin sources, marked on the cards: Pape (author's article), Nolan, Hattaway and Jones, Corbett and Brodie (authors' articles),
O'Hanlon, van Creveld's *Supplying War*, Leighton and Coakley, Betts, Kapstein. Not from Wikipedia: Schelling's brute force vs the
power to hurt, commitment and the Berlin garrison, competition in risk-taking; Pape's four strategies, Japan 1945; Mahan's six
elements; Corbett's "land" point; Spykman's Rimland quote (from *The Geography of the Peace*, 1944); van Creveld on living off the
land and Rommel; Betts's operational vs structural readiness (standard textbook content). Schelling has no thinker deck; he is
not on the people list (owner's call whether to add one, with *The Strategy of Conflict* in Part VII).
Batch 9 (v1.73): Thomas Schelling (owner said yes), Life and Ideas decks numbered 14 (school: Rational choice, Bargaining
theory, Deterrence theory; Faces under Rational choice); the 11 *Arms and Influence* cards in Part IV carry `also in: Thomas
Schelling: ideas`. *The Strategy of Conflict* (Part VII #109) is taught in his Ideas deck: when Part VII is built, give it a short
section whose cards carry `also in:` rather than repeating them. Reading list Part V as one deck, `decks/International
relations/2 Reading list/5 Part V Insurgency terrorism and unconventional war.md` (21 books; 77 duplicates 62; Long's two books
share one section). Thin sources, marked on the cards: Porch, Hazelton, Long, Hoffman, Blaufarb, van Creveld, Biddle. Not from
Wikipedia: Galula and the 2006 Army manual, Summers vs Krepinevich, the "failure of imagination" phrase, Mao's fish and water,
Hazelton's, Porch's, Long's and Biddle's theses (publishers' descriptions and standard textbook content).
Batch 10 (v1.74): reading list Part VI as one deck, `decks/International relations/2 Reading list/6 Part VI Total war limited war
and political decisions.md` (14 books; core Fussell's *Wartime*, 12 cards with a parts card; Gordon and Trainor's three Iraq books
share one section, "Three books on Iraq"). Thin sources, marked on the cards: Fussell's two books, Overy, Greenfield, Morison,
Woodward, Clark, Gelb and Betts, Rich, Paret (no book article; authors' articles and common summaries). Not from Wikipedia:
Fussell's three stages of a soldier's belief, the chickenshit and euphemism chapters, the Whitman chapter title; Overy's
empire thesis and 1931 start; Greenfield on Roosevelt and Torch; Morison's Channel vs Mediterranean; the Republican Guard
escape; the 30,000-troop surge; Gelb and Betts's "not to lose" thesis; Rich's Lebensraum and New Order (standard summaries).
Wikipedia rate-limits fast fetches: one request every few seconds with a generic User-Agent works. The owner added René Girard
to the people queue (under Critical and literary theorists).
Batch 11 (v1.75): the owner supplied Betts's anthology *Conflict After the Cold War* (6th ed., 2022) as a text file in their
Google Drive (ask the owner for it; download it with the Drive connector into the scratchpad, never into the repo, which is
public). Its readings start at lines beginning "Reading N.N"; grep that first and read only the reading needed. It holds
Fukuyama, Mearsheimer, Huntington, Kagan, Waltz, Carr, Keohane and Nye, Mead, Freud, Tickner, Jervis, Galula, Mao, Lawrence,
Hazelton, Sagan, Crenshaw and others. Used so far: Part I's Betts section (rewritten, 14 cards: three visions, three phases,
"Is Strategy an Illusion?") and Part V's *Bullets Not Ballots* (Hazelton's coercion theory). Reading list Part VII as one deck,
`decks/International relations/2 Reading list/7 Part VII Nuclear weapons deterrence and existential risk.md` (23 books; Krepon,
Levi and O'Hanlon, Martin share "Treaties and limits"; *The Strategy of Conflict* is shown from Schelling's Ideas deck by
`also in:` on its Mixed motives, Meeting without talking and two Commitment cards). Code: an `also in:` line naming a deck
title with commas now matches the whole title first (`src/notes.ts`, `tests/audit-decks.ts`). Thin sources, marked: most of
Part VII except Ellsberg, Sagan's *Limits of Safety*, Kahn, Hoffman. Not from Wikipedia: Jervis's claims (superiority, risk,
status quo), Green's and Lieber and Press's theses, Ellsberg's 600 million and China, Narang's three postures and cases,
Freedman's Light Brigade line, Snyder's punishment/denial, the countervailing strategy, Kroenig's thesis, Schwartz, Betts
(standard summaries).
Batch 12 (v1.76): reading list Part VIII as one deck, `decks/International relations/2 Reading list/8 Part VIII Intelligence
threat assessment and grand strategy.md` (12 books; core Betts's *Enemies of Intelligence*, 9 cards with a parts card; the two
Oxford handbooks share "The Oxford handbooks"; Kapstein and O'Hanlon, the list's duplicates 131 and 134, are shown from Part IV by
`also in:`). A closing section, "Threat assessment in Betts's anthology", teaches the anthology's Part IX: Betts's introduction
(deterrence vs security dilemma, 1914 vs Munich), Crowe and Sanderson 1907, Henderson 1938, Beckley vs Tunsjø, Thomson's Vietnam
autopsy; Jervis's "War and Misperception" (reading 4.3) supplies four cards in the *Perception and Misperception* section and May's
conclusions. Code: `filipino` speaker code (`src/notes.ts`). Thin sources, marked: all but Wohlstetter and Pillar. Not from
Wikipedia: Betts's inevitability, false alarms, politicization dilemma and false negative/positive; *Surprise Attack*'s warning vs
response; Jervis's spiral model, cognitive consistency, lessons of history, centralization, and his Iran and Iraq verdicts;
Yarhi-Milo's indicators and cases; Freedman's Air Force estimates; Enthoven and Smith's marginal and mission budgeting (standard
summaries). Wohlstetter's TIF portrait is served as a Commons thumbnail.
Batch 13 (v1.77): the pass over the thinker decks against Betts's anthology (the owner's Drive copy, see batch 11). Each deck's
lesson now says which reading it draws on, and new cards sit under the deck's own headings: Carr (2.4 "Realism and Idealism":
three tenets, consistent realism's four gaps, ideals vs institutions, guns and butter, League sanctions, aggressive vs defensive
war), Waltz (2.5 and 7.3: safety not lust, hot and cold wars, the firm analogy, power as means, 1914 vs Suez, miscalculation vs
overreaction, the defensive ideal, de-escalation), Keohane (3.5: realist assumptions, ideal types, channels, Canada, linkage,
agenda; every Interdependence card now also shows in Nye's deck), Huntington (1.3: "What are you?", kin-country, the West and the
Rest with three responses, torn countries), Mearsheimer (1.2: new section "Europe after the Cold War"), Tickner (4.7: gendered
levels, arete, fortuna, Pateman, Sacajawea, autonomy; her source note updated), Mead (4.5: new section "War"), Freud (4.1: new
section "Einstein's question"). Left out on purpose: Tickner's "15 percent fired" figure (S. L. A. Marshall's contested study);
Freud's call for an elite of independent thinkers. No thinker decks exist for the anthology's other authors (Fukuyama, Jervis,
Doyle, Gilpin, Blainey, Mueller, Sagan...).
Batch 14 (v1.78, owner's people plan approved 2026-12-05; batches C1–W4 and homes for Ideas decks in QUEUE-people-ir.md):
C1, Saussure, Bakhtin, Derrida, Lyotard. Life decks in `decks/People/7 Critical and literary theorists/1–4`; Ideas decks in a
new subject, `decks/Critical theory/1 Major thinkers/1–4` (`school:` Structuralism, Semiotics; Dialogism; Deconstruction,
Post-structuralism; Postmodernism, Post-structuralism), `pencil` icon, blurb in `src/subjects.ts`; Faces Q13230 (under
Structuralism), Q185375, Q130631, Q193257 (new headings Dialogism, Deconstruction, Postmodernism). New rule from the owner
(guides/people.md "Works decks"): a card about a book or film teaches its insight with the title as context, never "which
book?"; applied to these Life decks too; older decks still have title-answer cards (a rewording pass later, if wanted).
Sources: Wikipedia (Saussure, Course in General Linguistics, Bakhtin, Derrida, Deconstruction, Lyotard, The Postmodern
Condition; read 2026-12-05). Thin: Saussure's life (short biography). Not from Wikipedia (standard summaries): Bakhtin's
outsidedness, the veiled-Stalin reading of *Rabelais*, Kristeva's intertextuality, Eagleton's safety valve; Derrida's
différance as differ/defer, pharmakon, Rousseau's supplement, the "center" in "Structure, Sign, and Play", Searle and
Austin, democracy to come; Habermas's "unfinished project" against Lyotard. The Bakhtin cigarette story is noted as disputed.
Batch 15 (v1.79): C2, the Frankfurt School: Horkheimer, Adorno, Marcuse, Habermas. Life decks in `decks/People/7 Critical and
literary theorists/5–8`; Ideas decks in `decks/Critical theory/1 Major thinkers/5–8` (`school:` Frankfurt School for all four, plus
Western Marxism for the first three, Freudo-Marxism for Marcuse, Discourse ethics for Habermas); Faces under a new heading,
Frankfurt School (Q76826, Q152388, Q60030, Q76357); subject blurb updated. No title-answer cards (owner confirmed 2026-12-05:
older decks may keep theirs, new ones never ask for titles). Sources: Wikipedia (the four people, *Dialectic of Enlightenment*,
*One-Dimensional Man*, *The Theory of Communicative Action*; read 2026-12-05; Habermas died 14 March 2026). Not from Wikipedia
(standard summaries): Horkheimer's Odysseus and the Sirens reading, projection theory of antisemitism; Adorno's pseudo-individuality,
regressive listening, "the whole is the false", "wrong life", education after Auschwitz, the F-scale's acquiescence critique,
Kracauer, Thomas Mann, the January 1969 police call; Marcuse's soldiers' council, letter to Heidegger, surplus repression and the
performance principle, liberating tolerance; Habermas's 1953 Heidegger article, "left fascism", the three validity claims, the
Ratzinger debate, and the critics Fraser, Mouffe and the Foucauldians.
Batch 16 (v1.80): C3, Foucault, Deleuze, Baudrillard, Butler. Life decks in `decks/People/7 Critical and literary theorists/9–12`;
Ideas decks in `decks/Critical theory/1 Major thinkers/9–12` (`school:` Post-structuralism for all; Postmodernism for Baudrillard;
Queer theory and Feminism for Butler); Faces: Baudrillard under Postmodernism, new headings Post-structuralism (Q44272, Q184226)
and Queer theory (Q219368). Butler is written with they/them. Deleuze's portrait is hosted on en.wikipedia, not Commons, so his
decks carry no picture (Faces shows it). Sources: Wikipedia (the four people, *Discipline and Punish*, *Anti-Oedipus*, *Simulacra
and Simulation*, *Gender Trouble*; read 2026-12-05; criticism sections only partly read). Not from Wikipedia (standard summaries):
Foucault's Warsaw setup, Tunisia printing press, "face drawn in sand", the great confinement and its historians' critique, the three
tools of discipline, Fraser's and the feminist critiques; Deleuze's "taking an author from behind", Foucault's "Deleuzian century",
"daddy-mommy-me", the rhizome's principles, Badiou's One, Žižek; Baudrillard's four values, Borges's map, Disneyland, silent
majority, Norris and Kellner; Butler's São Paulo effigy, "no gender identity behind the expressions", reclaimed "queer",
*Frames of War*, Nussbaum's and Bordo's charges. Left out: Foucault's 1977 age-of-consent petition (not in what was read).
Batch 17 (v1.81): C4, Said, Fanon, Beauvoir, hooks. Life decks in `decks/People/7 Critical and literary theorists/13–16`; Ideas
decks in `decks/Critical theory/1 Major thinkers/13–16` (`school:` Postcolonialism; Existentialism, Feminism; Feminism, Black
feminism); Faces under new headings Postcolonialism (Q201538, Q193670) and Feminism (Q7197, Q259507). New rule from the owner
(guides/people.md): read past the biography (the book, concept and controversy articles), and leave out what none of them says.
So this batch is written only from Wikipedia: the four people, *Orientalism*, *Culture and Imperialism*, *Black Skin, White Masks*,
*The Wretched of the Earth*, *The Second Sex*, *The Ethics of Ambiguity*, *Ain't I a Woman?*, *Feminist Theory: From Margin to
Center*, and *French petitions against age-of-consent laws* (read 2026-12-05). Left out as not in those articles: Said's contrapuntal
reading and *Mansfield Park*, Fanon's "Look, a Negro!" and Arendt's critique, hooks's oppositional gaze (named, not defined),
Beauvoir's Zaza. Also in this batch: the 1977 petitions added to the Life decks of Foucault (signed May only), Deleuze (both),
Lyotard (January), Derrida (May only) and Beauvoir (January); Foucault's critics rewritten from the article (Habermas, Fraser,
Wehler, the feminist and race critiques, Chomsky, Baudrillard), dropping the unsourced "great confinement" card.
Batch 18 (v1.82): C5, Gramsci, Žižek, Sontag, Girard, plus a fact-check of C1–C3. Life decks in `decks/People/7 Critical and
literary theorists/17–20`; Ideas decks in `decks/Critical theory/1 Major thinkers/17–19` (`school:` Western Marxism, Marxism;
Lacanian psychoanalysis, Marxism; Cultural criticism) and `decks/Anthropology/1 Major thinkers/3 René Girard` (`school:` Mimetic
theory; Girard's Life deck also shelved under Anthropology and Religion); Faces under new headings Western Marxism (Q83003),
Lacanian theory (Q184750), Cultural criticism (Q152824), Mimetic theory (Q129228). Written only from Wikipedia (the four people and
their book and concept articles: cultural hegemony, organic intellectual, war of position, passive revolution; Žižek's works and
reception; *Against Interpretation*, *Notes on "Camp"*, *On Photography*, *Illness as Metaphor*, *Regarding the Pain of Others*;
mimetic theory, scapegoat mechanism; read 2026-12-05). Fact-check (owner, 2026-12-05): every card in the twelve C1–C3 decks was
compared with the person, book and concept articles; wrong details fixed, and the "Not from Wikipedia" items listed under
batches 14–16 above were either found in an article or cut (cut, among others: Bakhtin's veiled Stalin and Eagleton's safety
valve, Derrida's democracy to come, Adorno's "the whole is the false" and "wrong life", Marcuse's surplus repression and
performance principle and his letter to Heidegger, Habermas's "left fascism", Foucault's "face drawn in sand" and history of the
present); in C3 also Deleuze's desire as factory and the drifters at Vincennes, Baudrillard's *America* card,
Montparnasse burial, stucco angel and Disneyland argument, Butler's "no gender identity behind the expressions", failed copies,
reclaimed "queer" and the witch effigy). Not added yet: the checkers' "missing" lists (e.g. Deleuze's *Logic of Sense* and
univocity, Baudrillard's symbolic exchange and four stages of the sign, Butler's *Undoing Gender* and 2024 remarks on 7 October);
offer them to the owner as a later top-up.
Batch 19 (v1.83): L1, Lenin, Trotsky, Stalin, Luxemburg. Owner's order (2026-12-06): L1, L2, W1–W4, then Nietzsche by book
(plan in QUEUE-people-ir.md). Life decks in `decks/People/5 Political leaders/3–6`; Ideas decks in a new subject,
`decks/Political thought/3 Marxism and communism/1–3` (Lenin, Trotsky, Luxemburg; `school:` Leninism, Trotskyism, Luxemburgism, each
with Marxism; `flag` icon, blurb in `src/subjects.ts`; folder number 3 leaves room for the classical and liberal thinkers of T1–T2).
Decisions: Stalin gets a Life deck only (the queue lists doctrine decks for Lenin, Trotsky, Mao, Castro, Che, Ho Chi Minh), with
socialism in one country taught there; Luxemburg gets an Ideas deck (a theorist first). Faces: Luxemburg Q7231 under Marxism,
new heading Bolshevism (Lenin Q1394, Trotsky Q33391, Stalin Q855), ids read from the Wikipedia articles. Written only from Wikipedia
(the four people; Leninism, What Is to Be Done?, Imperialism the Highest Stage of Capitalism, The State and Revolution, April Theses,
Vanguardism, Democratic centralism, Permanent revolution, Uneven and combined development, The Revolution Betrayed; read 2026-12-06).
Pictures: lead images from Commons, checked to exist. Wikipedia's API rate-limits fast: fetch with pauses and retries.
Batch 20 (v1.84): L2. Mao Ideas deck (`school:` Maoism, Marxism) at `Political thought/3 Marxism and communism/4`, with a
pointer line added to his Life deck; Ho Chi Minh, Castro, Che: Life decks `People/5 Political leaders/7–9`, Ideas decks
`Political thought/3 Marxism and communism/5–7` (`school:` Ho Chi Minh Thought, Castroism, Guevarism, each with Marxism). Faces:
new headings Vietnamese communism (Ho Q36014) and Cuban Revolution (Castro Q11256, Che Q5809). Sources: the four people, Maoism, On
Contradiction, On Practice, Mass line, People's war, New Democracy, Continuous Revolution Theory, Three Worlds Theory, Ho Chi Minh
Thought, his declaration of independence, Land reform in North Vietnam, History Will Absolve Me, P.M. affair (Words to the
Intellectuals), Cuban medical internationalism, Foco, Guevarism, Guerrilla Warfare (book). The Castroism article is empty on
Wikipedia, so Castro's ideas come from the Ideology and Legacy sections of his article.
Batch 21 (v1.85): W1, Pushkin, Gogol, Tolstoy, Dostoevsky. Life decks `People/8 Writers and filmmakers/1–4` (`shelves:`
Literature); Works decks in a new subject, `decks/Literature/1 Russian literature/1–4` (title "Name: works", `book` icon, `school:`
the movement; blurb in `src/subjects.ts`). Works decks teach what happens in each book and what critics said; a work's title is
never the answer. Faces: new heading Russian literature (Pushkin Q7200, Gogol Q43718, Tolstoy Q7243, Dostoevsky Q991). Sources:
the four people and the articles on their main works (Onegin, Bronze Horseman, Queen of Spades, Captain's Daughter, Dead Souls,
Overcoat, Nose, Government Inspector, Taras Bulba, Dikanka, War and Peace, Anna Karenina, Ivan Ilyich, Kreutzer Sonata, Kingdom of
God, What Is Art?, Crime and Punishment, Notes from Underground, Brothers Karamazov, Grand Inquisitor; read 2026-12-06).
Batch 22 (v1.86): W2, Chekhov, Bulgakov, Nabokov, Solzhenitsyn. Life decks `People/8 Writers and filmmakers/5–8`, Works decks
`Literature/1 Russian literature/5–8`, same rules as batch 21. Faces: added under Russian literature (Chekhov Q5685, Bulgakov Q835,
Nabokov Q36591, Solzhenitsyn Q34474). Sources: the four people and the articles on their main works (Chekhov's gun, Seagull, Uncle
Vanya, Three Sisters, Cherry Orchard, Lady with the Dog, Ward No. 6, Master and Margarita, Heart of a Dog, White Guard, Lolita,
Pale Fire, Speak Memory, One Day, Gulag Archipelago, Cancer Ward,
First Circle, Red Wheel; read 2026-12-06).
Batch 23 (v1.87): W3, Borges, Pynchon, Bukowski, Tarkovsky. Life decks `People/8 Writers and filmmakers/9–12` (Tarkovsky
`shelves:` Film). Works decks `Literature/2 Latin American literature/1` (Borges) and `Literature/3 American literature/1–2`
(Pynchon, Bukowski); Tarkovsky's films open a new subject, `decks/Film/1 Soviet cinema/1` (title "Name: films", new `film`
icon in `src/components/Icons.tsx`, blurb in `src/subjects.ts`). Faces: new headings Modern literature (Borges Q909, Pynchon
Q35155, Bukowski Q76409) and Film (Tarkovsky Q853). Sources: the four people and the articles on their works (Ficciones,
The Aleph, Library of Babel, Tlön, Pierre Menard, Funes, Garden of Forking Paths, V., Lot 49, Gravity's Rainbow, Mason &
Dixon, Inherent Vice, Post Office, Factotum, Ham on Rye, Women, Ivan's Childhood, Andrei Rublev, Solaris, Mirror, Stalker,
Nostalghia, The Sacrifice, Sculpting in Time; read 2026-12-06).
Batch 24 (v1.88): W4, Loos, Wilder, Chayefsky, Kaufman. Life decks `People/8 Writers and filmmakers/13–16` (Loos
`shelves:` Film, Literature; the others Film). Works decks `Literature/3 American literature/3` (Loos) and
`Film/2 American cinema/1–3` (Wilder, Chayefsky, Kaufman). Faces under Film: Loos Q272088, Wilder Q51547, Chayefsky
Q180251, Kaufman Q312751. Sources: the four people and the articles on their works (Gentlemen Prefer Blondes, Double
Indemnity, Sunset Boulevard, Ace in the Hole, Some Like It Hot, The Apartment, Marty, The Hospital, Network, Being John
Malkovich, Adaptation, Eternal Sunshine, Synecdoche New York, Anomalisa; read 2026-12-06).
Batch 25 (v1.89): N1, Nietzsche by book. `decks/Philosophy/1 Friedrich Nietzsche/1–3` (The Birth of Tragedy, Untimely
Meditations, Human, All Too Human), `school:` Existentialism, Perspectivism, title "Nietzsche: <book>"; Philosophy blurb in
`src/subjects.ts`. Sources: Wikipedia (the three books, Apollonian and Dionysian, David Strauss, Friedrich Nietzsche,
Philosophy of Friedrich Nietzsche) and the books on Project Gutenberg (51356, 51710, 38226, 38145; www.gutenberg.org now in
the environment's allowed hosts). Read 2026-12-06.
Next: the later Nietzsche books (Daybreak, The Gay Science, Zarathustra, ...) when the owner asks; otherwise the other tracks in
QUEUE-people-ir.md. The International relations course plan
below waits until after. The owner reviews batches 2–18. Open: Faces portraits for the new people need the nightly collection sync;
Marx is alone in folder 9 (row or wait?).

**War, Peace, and Strategy: Betts's course** (planned 2026-12-05, not started; owner: "save the plan, we'll continue later").
The reading list (Parts I–VIII) covers the course's *books*, but Betts's Columbia course (PoliSci GU4895, Fall 2022; the
syllabus is a PDF in the owner's Google Drive, "Syllabus.pdf": download it into the scratchpad, never into the repo, and
never copy its wording) is built mostly on the short readings in his anthology and on journal articles, and about 35 of the
41 anthology readings it assigns have no cards yet. All 41 are in the owner's 6th-edition copy (batch 11), though the
syllabus cites the 5th. Ten pull requests, about 4 people per people pull request:
- **A. One deck per syllabus week** in a new folder `decks/International relations/3 War, Peace, and Strategy/` (13 decks).
  Each lesson restates the week's questions in our own words and lists its readings; cards only for required readings not
  yet carded; readings already carded get `also in:` (reading list Parts, thinker decks), never duplicates. Supplementary
  titles are listed in the lesson; only the famous ones get a card or two (Milgram's *Obedience to Authority*, Browning's
  *Ordinary Men*, *The Kennedy Tapes*, Jünger's *Storm of Steel*, FM 3-24, Gene Sharp, Allison's "Thucydides Trap",
  Hersey's *Hiroshima*). Five pull requests:
  1. Weeks 1–2: the three visions plus Kagan and E. O. Wilson; Clausewitz Book I and Sun Tzu's assigned chapters (shown
     from Part I); Fussell; Walzer's *Just and Unjust Wars* (no cards yet: the week's core) and "Thank God for the Atom Bomb".
  2. Week 3 alone (the heaviest): Thucydides' Melian Dialogue, Machiavelli, Hobbes, Blainey (two), Lebow, Kant's *Perpetual
     Peace*, Mueller, Angell, Lenin vs Schumpeter on imperialism, Waltz, Rosecrance, Doyle; Goldstein and McDermott on
     gender; Pinker vs Braumoeller (shown from Part I). Carr, Mead, Tickner shown from their decks.
  3. Weeks 4–7: Gilpin, Woodrow Wilson, Ikenberry and Slaughter (Keohane and Nye shown); the humanitarian-intervention debate
     (Western and Goldstein vs Valentino); Schelling, Pape, Sagan shown; Borghard and Lonergan on cyber coercion; Chenoweth
     and Stephan, *Why Civil Resistance Works* (no cards yet); Machiavelli on money, Milward, Jervis and Healey; Howard and
     Mahan shown; Till, Peterson; Clausewitz on friction and attack and defense; Biddle shown; Jervis's "Cooperation Under
     the Security Dilemma", Levy on the offense-defense balance; *The Killer Angels* shown.
  4. Weeks 8–10: Clausewitz Books VII–VIII; Gordon and Trainor, Woodward (shown); Biddle on Afghanistan; Crenshaw, bin
     Laden, Lawrence, Mao, Huntington's "Patterns of Violence", Cohen–Crane–Horvath–Nagl, Hazelton; Post's "Terrorist
     Psycho-Logic"; Clausewitz on the people in arms; Mansfield and Snyder, Kaufmann vs Kumar on partition; Armstrong,
     *Fields of Blood* (no cards yet); Shils and Janowitz vs Bartov; Pollack and Talmadge (shown).
  5. Weeks 11–13: Jervis, Green, Ellsberg, Narang, Freedman (shown from Part VII); Waltz vs Sagan on proliferation;
     Krepinevich, "The New Nuclear Age"; Gartzke and Lindsay; week 12 shown from Part VIII plus Cohen's "Kind of Thing"
     crisis and Posen and Ross's four grand strategies; Iklé, Homer-Dixon, Libicki, Huntington's "Peace Among
     Civilizations?", Betts's "Is Strategy an Illusion?" (shown from Part I).
- **B. People** (Life and Ideas decks), five pull requests:
  1. Strategists, a new People group: Thucydides, Sun Tzu, Clausewitz, Mahan.
  2. Machiavelli, Hobbes, Lenin, Fukuyama: already in the people queue (Political thinkers, Leaders); built once, in
     whichever plan reaches them first.
  3. IR scholars: Richard K. Betts, Robert Jervis, Michael Walzer, Robert Gilpin.
  4. IR scholars: Michael Doyle, John Mueller, Scott Sagan, Robert Pape.
  5. IR scholars: Martha Crenshaw, Stephen Biddle (room for Schumpeter and Angell, or Woodrow Wilson).
- **C. Links**, done alongside: `also in:` from the Waltz, Huntington, Tickner, Mead, Kant and Carr decks to the week decks.
Order: A before B (A fills the readings and ideas the owner studies from). Second-rank anthology authors (Blainey, Lebow,
Rosecrance, Ikenberry, Slaughter, Kaufmann, Homer-Dixon, Libicki, Iklé, Michael Howard) stay as cards in the week decks, no
people decks unless the owner asks.

**Sikhism** (v1.58–v1.62, new topic under Religion; guides/religion.md): the Guru Granth Sahib in its own order, Sikh history
from Wikipedia's History of Sikhism, Nitnem's Dasam Granth banis kept apart. Built for it: the ```` ```gurbani ```` block
(Gurmukhi, transliteration, English, with the ang; every line checked against the Shabad OS database by
`scripts/build-sggs.mjs` → `data/gurbani-checked.json`, refused by the audit otherwise; Dasam Granth lines purple and
labelled), the map of the Granth (`data/sggs.json`, `src/sggs.ts`, ```` ```granth ```` in lessons, `[granth: …]` cards),
the ghar → taal table with beats, claps and waves (```` ```taal ````, `ghar:` anchor), and a bani's anchors atop its
lesson (`granth`, `angs`, `raag`, `author`, `form`, `ghar`). Decisions: English in our own words; where Prof. Sahib
Singh, Manmohan Singh and Sant Singh Khalsa differ, one card per reading, named; transliteration hand-written to the
guide's scheme (word count checked); ghar 5–17 shown as beats and claps only (no standard form). The owner's plan, one
step per session, each ending with a pull request and the text to paste into the next session:
1. ~~Structure, map, three-line rule, How the Granth is built (62 cards), Japji Sahib (103 cards)~~ (v1.58).
2. ~~So Dar, So Purakh, Sohila; History of Sikhism, chapter 1~~ (v1.59): `1 Before the raags/` 2 So Dar, 3 So Purakh,
   4 Sohila (anchors, a table of where each shabad stands again in its raag, literal/inferential/evaluative cards);
   `decks/History/History of Sikhism/1 Early modern (1469–1708).md` (Wikipedia's chapter title; one section per Guru,
   portraits from each Guru's Wikipedia lead image on Commons, a Which Guru? section with Gurmukhi names; `shown in:
   Sikhism`). Decisions: the headings on angs 8–13 name no ghar, so So Dar's `ghar: 1` is the one its first shabad
   carries at ang 347 (said in the lesson), So Purakh and Sohila say "none named"; a compound verse number (॥੪॥੩॥)
   fails the word count, so quote it with the first number only (guides/religion.md). No new `BANIS` entries were
   needed. Facts Wikipedia's chapter leaves out were kept to the standard ones (1606 at Lahore, 1675, Vaisakhi 1699,
   Chamkaur, Nanded 1708, Baba Bakale).
3. ~~After the raags and the Dasam Granth's Nitnem banis~~ (v1.60): `3 After the raags/` 1–12 (Salok Sahaskriti,
   Gatha, Phunhe, Chaubole, Salok Kabir, Salok Farid, Swayye Sri Mukhbak, Swayye of the Bhatts, Salok Vaaran te
   Vadheek, Salok Mahala 9, Mundavani, Raagmala; 409 cards) and `2 Banis of the Dasam Granth/` (Jaap Sahib, Tav Prasad
   Savaiye, Benti Chaupai; 105 cards). Decisions: the Swayye are two decks (the Guru's own and the Bhatts'); no `BANIS`
   entries were needed, since every part after the raags is its own section; Raagmala's place is given as each side's
   view plus the Rehat Maryada's ruling, one card each; the Dasam Granth decks name Kohli and Jaggi (the database's two
   translations) and their `angs:` anchor is labelled Pages; Benti Chaupai is the core 377–401, with the Rehras dohra
   (page 290) quoted and the longer traditions mentioned, not quoted. Code: lessons now render `*italic*` (it had shown
   raw asterisks in about 60 decks, the earlier Sikhism lessons among them). Counts per author follow the database's
   headings (Farid 130 with 3 of Guru Amar Das and 8 of Guru Arjan; Kabir 243 with 1 and 5; Vadheek 152).
4. ~~The raags~~ (v1.61): `2 The raags/` 1 Sri … 31 Jaijavanti, each `1 Raag <name>.md` (one template: angs, place in
   order, sub-raags and ghars from the headings, mood, time where a source gives one, Gurus and Bhagats, vars and their
   dhunis, one or two shabads; 10–22 cards each), and five bani decks inside their raags: Sukhmani Sahib (Gauri), Asa di
   Var (Asa), Anand Sahib (Ramkali), Laavan (Suhi), Alahniyan (Vadhans) (33–45 cards each; about 670 cards in all). Decisions: Gauri's
   headings name no ghar (checked: none from ang 151 to 346), said on a card; Laavan carry `ghar: 1` (the chhant heading
   above them) and Alahniyan `ghar: 5`; the other banis name none. Moods are Wikipedia's *Sikh music* list (the list
   SikhiWiki gives); times from SearchGurbani's and SikhiWiki's time tables as quoted in search results, since
   sikhiwiki.org, searchgurbani.com and fandom.com were blocked from this environment. A line standing at two angs can
   be checked at only one (the Aarti: Dhanasri quotes another shabad instead; rule in guides/religion.md). No new
   `BANIS` entries were needed. Not built: By raag / By author lenses (ask the owner).
5. ~~Authors and History chapters 2–8~~ (v1.62): `4 Authors/` 1 The Gurus (six decks), 2 The Bhagats (fifteen, by
   share: Kabir … Pipa), 3 The Bhatts (one deck, a section each), 4 Satta, Balwand, Sundar and Mardana (about 330 cards);
   `decks/History/History of Sikhism/` 2–8 with Wikipedia's chapter titles (Late modern age 1708–1748 … Present day
   1978–present; about 180 cards), `shown in: Sikhism`. Decisions: shares are the database's lines (headings included),
   given as shares, not hymn counts (only Guru Nanak's commonly cited 974 is used); the database files Mardana's saloks
   under Guru Nanak and the "Mahala 5, Surdas" shabad under Surdas, so both are given as each reading's view; the
   Bhatts are one deck, not eleven; Chhota Ghallughara and the SGPC are placed by date (chapters 3 and 6), where
   Wikipedia's chapters put them a chapter off; contested death tolls are given as the official count plus "others
   higher". New `BANIS`: Majh ki Var, Bavan Akhri (Kabir), Patti (Guru Nanak), Ghoriaan, Ramkali ki Var (Satta and
   Balwand). Code: `marathi`, `rajasthani`, `braj` speaker codes (src/notes.ts). The Laavan deck moved from a stray
   `19 Suhi/` folder into `15 Suhi/`. Pictures checked on Commons with Special:Redirect/file (rule in the guide).
Next: deep dives where the owner points. Proposed, in order: (a) Guru Nanak as a People deck (life, udasis, Kartarpur;
guides/people.md), listed in Sikhism; (b) Japji Sahib by sections (`depth: deep`: pauris 1–7, 8–15, 16–27, 28–38);
(c) Sukhmani Sahib by ashtpadi groups; (d) Kabir's Bavan Akhri and Salok Kabir in depth; (e) a word deck (hukam, nām,
haumai, gurmukh/manmukh, sahaj, nadar), each word with its lines across the Granth; (f) By raag / By author lenses.
Open: times are still missing for 11 raags (Gauri, Vadhans, Jaitsri, Bairari, Tilang, Gond, Mali Gaura, Maru, Tukhari,
Kedara, Kalyan): sikhiwiki.org and searchgurbani.com were unreachable again on 2026-11-30 (DNS from the fetch tool, 403
from the sandbox proxy), so the owner was asked to paste SikhiWiki's "Timings For Gurbani Raag" table. The moods in the
raag decks match Wikipedia's *Sikh music* list (read 2026-11-30); SikhiWiki's own wording not yet compared. The
landing page's What's new is clamped to two lines.

**Policy** (v1.53–v1.57, new subject; guides/policy.md): CAP's 21 topics as the outline (`src/policy.ts`), CRS's 32 areas as a
lens, the policy map on the subject page, state maps (`[members:]` with `states:`). Done: How policy works (seven
questions, the tools of government); **step 1, AI policy › United States**: The landscape, Federal, What the states
are doing, New Jersey (all checked November 2026); **step 2, the federal budget** (v1.54): `BudgetChart` on the Policy
and Economics pages (spending and revenue columns on one scale, the deficit as the gap; by category or by kind; the
debt against the limit), `data/budget.json` synced nightly by `scripts/sync-budget.mjs` (Treasury MTS Table 9, Debt to
the Penny, DTS debt limit; GDP from FRED), decks How the budget works (hand-written) and The numbers (built from the
data, `[budget: spending|revenue|kinds]` cards). Filed at Policy › Macroeconomics › The federal budget without a country
folder, as the owner named it. Open: the mandatory/discretionary split is CBO's February 2026 estimate (cbo.gov was
blocked, again on 2026-11-29); replace `split` in `data/budget.json` with CBO's final FY2026 split when it can be read. The owner's plan, one
step per session, each ending with a pull request and the text to paste into the next session:
1. ~~Skeleton + AI policy~~ (v1.53).
2. ~~The US federal budget as a picture~~ (v1.54).
3. ~~Big bills, broken down~~ (v1.55): `decks/Government/1 United States/4 Congress/`: Funding the government now
   (live; FY2027: no bill law, the CR to Dec 11, 2026; FY2026's shutdowns), Major laws › One Big Beautiful Bill Act and
   NDAA for fiscal year 2026 (with FY2027's status). The format is in guides/government.md. The CRS lens now always
   files under Policy. Budget cards shown in these decks with `also in:`. Next bills when the owner names them; Funding the
   government now updated 2026-12-12 (v1.129.1): Congress passed H.R. 1520 on December 11 (CR to March 19, 2027;
   full-year Military Construction–VA and Legislative Branch); the president's signature wasn't reported yet, so
   confirm it and check again right after March 19, 2027.
4. ~~Taxes~~ (v1.56): `decks/Policy/1 Macroeconomics/Taxes/` (How America taxes, Tax history and major laws, A South
   Jersey township, The 1040 line by line) and `decks/Government/1 United States/5 Department of the Treasury/The IRS`
   (`shown in: Taxes`, a new front-matter key). New: `src/form1040.ts` + `components/Form1040.tsx`, the 2025 Form 1040
   with the Rivera family flowing through every line (```` ```form1040 ```` in the lesson, `[1040: n]` cards); the audit
   checks the tax against the IRS Tax Table. Checked 2026-11-29. Open: the township's county/township/school split
   (0.634 / 0.903 / 1.812 + library 0.049, open space 0.042 = 3.440) is from the county's rate table as republished;
   the state's list confirms only the 3.440 total (nj.gov blocked): ask the owner to compare with a 2025 bill. Stay NJ's
   2026 tiers ($6,500 under $100,000, then less up to $200,000) are from news reports of the June 2026 budget; the exact
   tier amounts above $100,000 were left off the cards. Next: step 5.
5. ~~Business and rental income on the 1040~~ (v1.57): `decks/Policy/1 Macroeconomics/Taxes/5 Business and rental
   income.md` (lesson, 54 cards) and a second household in `src/form1040.ts`, Jordan and Casey Brooks (a convenience
   store as a sole proprietorship, a W-2 job, a rental house): Schedule C → SE → E → 1 → 2 → Form 8995 → 1040, one tab
   per form in the form view, a household switch, `[1040: C 31]`-style cards. Checked 2026-11-29 against the 2025 IRS
   forms and instructions (irs.gov/pub/irs-prior/…--2025.pdf; the current irs-pdf copies of Schedules C and SE are
   already 2026). NJ cards: NJ-BUS-1 (lines 18 and 23 of the 2025 NJ-1040, from search results), no QBI deduction, losses
   stay in their category, estimated tax over $400; nj.gov still blocked. Not done, and why: CBO's final FY2026 split
   (cbo.gov still blocked; its Monthly Budget Review summary of Nov 9, 2026 exists, but no search result gives the
   mandatory/discretionary split, so `split` is unchanged); Funding the government now (the December 11 deadline is
   still ahead on 2026-11-29).
6. **An employer's taxes** (proposed): payroll (Forms W-2, 941 and 940; Social Security, Medicare and unemployment tax,
   what's withheld and what the employer adds), New Jersey's NJ-927/WR-30 and sales tax (ST-50), as the Brooks store's
   payroll and register; and selling a rental (depreciation recapture, Form 4797). First: check Funding the government
   now after December 11, 2026, and replace `split` in `data/budget.json` with CBO's final FY2026 figures if cbo.gov
   can be read.
Ideas: AI policy for other countries (EU AI Act, China), local AI policy, a "which bucket?" card type.

**Games** (v1.52, new subject): Games › Casino games. Blackjack: basic strategy in `src/blackjack.ts`, checked
against the odds by the audit (guides/games.md); a panel on the Games page with Deal me a hand and the color chart;
`[hand: …]` cards with Commons card pictures; How blackjack works (lesson) and Basic strategy decks. Craps: How craps
works (lesson, table picture, dice) and Craps bets. Rules assumed: dealer hits soft 17 (owner unsure), no surrender,
double after split. Next: a payout drill for craps (odds and place bets, numbers that change each time: queue #2),
a Card games section if the owner wants poker or others; confirm hits/stands soft 17 at the owner's casino.

**People** (v1.50, new subject): one deck per life (lesson + 14–22 cards) under Composers, Painters, Philosophers,
Scientists and mathematicians, Political leaders; listed in other subjects with `shelves:` (guides/people.md). Done:
Mozart, Chopin, Mahler, Van Gogh, Kline, Kant, Nietzsche, von Neumann, Oppenheimer, Gödel, Hassabis, Mao, Havel; a
Faces collection (`collections/People/0 Faces.md`) filled by the nightly sync. Next: check Faces after the first sync
(origins: Kant → Prussia, today Russia; Gödel, von Neumann → Austria-Hungary); missing pictures (Kant's Critique,
Zarathustra, Gödel with Einstein, Los Alamos, AlphaFold, the Mozart family); more people as the owner names them.
**Painters** (v1.166): Van Gogh in depth in `decks/People/2 Painters/2 Van Gogh by period/` (6 decks by period: life cards from Wikipedia's article plus 51 paintings, each with a metadata note on the flip, rule in `guides/art.md`); Gauguin's life deck and 15-painting deck (`3`, `4`). Unverified: Commons file names (rate-limited while checking; copied from Wikipedia pages) and the Dutch/French titles in `native:` lines. Next: Gauguin by period (Brittany, Martinique, Arles, Tahiti, Marquesas) with more paintings and a deeper life; then Monet, Cézanne, Picasso; apply the metadata rule to the Art collections. **v1.167:** Gauguin by period (`3 Gauguin by period/`, 7 decks) and the pronoun fix; Impressionism: `decks/Art/1 Impressionism/` (origins and exhibitions, how they painted, who was who) and `decks/People/3 Impressionists/` (a life deck and a paintings-by-period deck, with date/place/size/museum notes, for Manet, Monet, Renoir, Degas, Pissarro, Morisot, Sisley, Cassatt, Cézanne; numbered 1–18). Sources: Wikipedia raw articles for each painter and Impressionism (read 2026-12-15); painting sizes, dates and picture file names from Wikidata (P2048/P2049/P571/P18; sizes recorded in mm were converted to cm); places and months from memory or the articles. Unverified: Commons file names (Commons rate-limited with HTTP 429; Wikidata/Wikipedia names), the French titles in `native:` lines (from memory), and places/dates marked c. Not built: the Impressionist periods in more than one deck per painter, Caillebotte, Bazille, Guillaumin, Gonzalès, Bracquemond, Durand-Ruel decks; Franz Kline's pronouns. Next: Caillebotte, Bazille, Guillaumin, Gonzalès, Bracquemond; Seurat, Signac, Toulouse-Lautrec; Picasso.

**Government** (v1.38, v1.45). Done: United States › Foundations (Declaration, Constitution, Bill of Rights, amendments
11–27, the three branches as org charts, who runs foreign policy), Department of State (11 decks, incl. the June 2026 org
chart), Department of Defense (what it is, organization and combatant commands, who leads it now: live). International
organizations and treaties (how treaties work, membership map, UN family, landmark treaties, the US and the world now:
live). New card types: ```` ```org ```` org charts, `[members:]`/`[whose:]` maps (`src/memberships.ts`). Next: Congress
in depth (how a bill becomes law, committees, leadership), the presidency (EOP, NSC org chart, executive orders), the
courts (landmark cases), other departments as org charts (Treasury, Justice, Homeland Security); more treaty maps
(ICC, NPT parties, Commonwealth); then **Law** as its own subject. Unverified as of Nov 2026: the Army Chief of Staff and
Chief of Space Operations (left out), the UN Secretary-General race (being decided).

**Astronomy** (new, v1.45): Science › Astronomy follows the owner's 30-chapter outline (`decks/Science/README.md`).
Done: chapter 4 sections 5–7 (Moon phases, tides, eclipses). Next: 4.1–4.4 (sky coordinates, seasons, time, calendar),
then chapters 1–3; later the star chart on the map engine (queue #5). Cards are original (NASA, NOAA, Wikipedia,
Commons pictures); the OpenStax PDF only sets coverage and order.

**Life** (started): the tree of life files the sections. Done: whales and dolphins, dinosaurs, the **blue whale** deep
dive (v1.45, Wikipedia + Spying on Whales cards shown in it). Next: more species deep dives, birds with calls, trees and
plants, The Rise and Fall of the Dinosaurs (send the PDF).

**Home systems** (v1.46–v1.49): `decks/Home systems/`, one folder per system in the owner's order. Done: foundation
decks for all seven systems with Commons photos, **Tools**, and the whole of *How Your House Works* (Charlie Wing, 4th
ed.) as deep dives, one chapter per system (guides/home-systems.md › Following the book): **v1.47** Plumbing (two new
core decks, four deep decks); **v1.48** Lights and alarms, Heating, Heating rooms, Cooling, Air quality (new core
deck), the kitchen and laundry appliances; **v1.49** Windows and doors, Foundation and Framing deep dives (drainage cards
also in Drainage and grading, radon also in Air quality), two new systems with a core and deep decks, `9 Solar home`
and `10 Outdoor equipment` (generator cards also in Distribution and Life safety), and in `8 Tools` A home tool bag,
Batteries, Fasteners and Adhesives. 21 drawn SVG figures in `public/figures/home/`. Parts 1–3 went out as one pull
request from `claude/eloquent-maxwell-3lvcm5`. **Next: labelled diagrams (queue #1)**, turning the drawn figures into
tap-the-part cards. Small loose end: the Home systems blurb in `src/subjects.ts` still lists seven systems.

**Physics and Calculus**: Done: Units and Measurement, Vectors, Limits/Derivatives/Integrals (v1.40). Next: Chapter 3
Motion Along a Straight Line with calculus beside it. No OpenStax text, figures or assessments.

**Economics**: Macro lectures 1–17 done (10–17 from the topic list, not the notes: check against the notes when shared).
Next: International Trade, International Finance, Micro, Capital Markets, IPE, Econometrics.

**Cybersecurity**: all nine parts built (v1.39). Next: deepen parts 2 and 4–9, Commons diagrams, a network-map card.

**Programming**: Python chapters 1–3 and Under the hood (repo, Git). Next: Decisions, Loops, Functions; Data and the sync.

**Cocktails** (v1.39). Next: wine from the same study guide. **Books**: The Changing World Order needs its Wikidata id.

**Classical music**: Essential themes, 63 clips so far; next free recordings from Musopen and Commons only.

**Owner controls** (v1.41–v1.44, v1.50.1, v1.51) are done. v1.51: Library › Browse (decks | cards | editor and preview),
Edit on every card (deck lines; collection facts → `data/collection-fixes.json`, now also applied when the app loads, so
a fix is live after the rebuild; anything else → `data/fix-requests.md`), the Insert bar, pasted or dropped pictures
(`public/uploads/`, resized with `![caption|300](…)`), and My changes sent as one pull request (Git data API, one commit).
**Next session:** act on any lines in `data/fix-requests.md`. Ideas left: lessons and deck intros from the app, Wikidata
collections from the app, reorder or delete cards, Browse for geography places (they have no deck file).

## Queue

| # | What | Notes |
| --- | --- | --- |
| 1 | **Labelled diagrams**: house systems, car, bike | New card type: tap the part on a diagram (Home systems first) |
| 2 | **Practice mode, part 2**: math and statistics | Numbers that change each time, worked steps |
| 3 | **Quotes** | Fill in the key words; quote ↔ who said it |
| 4 | **Astronomy star chart** | Constellations on the map engine |
| 5 | **Periodic table** | An interactive chart like the time scale |
| 6 | **Finance** | Linked to coursework and the Dashboard |

Ideas for later: movies, political science, international relations, AI, languages, jazz recordings (1926 recordings
are free from 1 January 2027), holidays (Thanksgiving first), put-in-order cards, wine regions and grapes.
