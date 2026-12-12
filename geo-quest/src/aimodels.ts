// The milestone models of each AI lab, for the lineup drawn on the back of a model card ("lineup: Anthropic | Claude 3"
// right after a card in a deck). One line per model that moved the frontier or changed how people used AI; not every
// version number. To add a new release: append a line to its lab (newest last) and move `frontier` to it; every lineup
// redraws itself. Dates are year-month. Through 2025 these come from the labs' own announcements; entries marked
// `reported: true` rest on press coverage and should be checked against the lab's own post before a card leans on them.
export interface AiModel {
  name: string;           // as the lab names it: "Claude 3 Opus"
  date: string;           // "2024-03"
  new: string;            // what was new or unique: one short clause, no date
  reported?: boolean;     // from press coverage, not yet checked against the lab's announcement
}
export interface AiLab {
  id: string;
  name: string;           // "Anthropic"
  color: string;
  asOf: string;           // when the lineup was last checked
  models: AiModel[];      // oldest first; the last is the lab's current frontier model
  frontier?: string;      // the model that is the lab's best now, when it isn't the newest line (a restricted preview)
}

export const AI_LABS: AiLab[] = [
  { id: 'openai', name: 'OpenAI', color: '#10a37f', asOf: 'December 2026',
    models: [
      { name: 'GPT-1', date: '2018-06', new: 'showed that pretraining a transformer on lots of text, then fine-tuning, works across many language tasks' },
      { name: 'GPT-2', date: '2019-02', new: 'fluent paragraphs of text; released in stages because OpenAI feared misuse' },
      { name: 'GPT-3', date: '2020-06', new: '175 billion parameters; learned new tasks from a few examples in the prompt, with no retraining' },
      { name: 'ChatGPT (GPT-3.5)', date: '2022-11', new: 'a chat interface tuned with human feedback (RLHF); the fastest-growing consumer app of its time' },
      { name: 'GPT-4', date: '2023-03', new: 'a big jump in reasoning and exams, and it accepted images; set the bar for a year' },
      { name: 'GPT-4o', date: '2024-05', new: 'one model that takes in and produces text, audio and images, with natural voice conversation' },
      { name: 'o1', date: '2024-09', new: 'the first "reasoning model": trained with reinforcement learning to think through a chain of thought before answering' },
      { name: 'o3', date: '2024-12', new: 'much stronger reasoning on math, coding and the ARC-AGI test; with tools, a base for agents' },
      { name: 'GPT-5', date: '2025-08', new: 'merged the fast GPT models and the o-series reasoning models into one system that decides how long to think' },
      { name: 'GPT-5.5', date: '2026-04', new: 'OpenAI’s flagship in spring 2026, aimed at coding and agent work; GPT-5.6 followed in July' },
      { name: 'GPT-6 Astra', date: '2026-09', new: 'OpenAI’s "best model for software engineering to date"; first offered only to a small group of cybersecurity customers', reported: true },
      { name: 'GPT-6.3 Astra', date: '2026-12', new: 'the latest Astra release, in ChatGPT, Codex and the API, after a lukewarm reception for GPT-6.2', reported: true },
    ] },
  { id: 'anthropic', name: 'Anthropic', color: '#c96442', asOf: 'December 2026',
    models: [
      { name: 'Claude 1', date: '2023-03', new: 'the first Claude; trained with "Constitutional AI", a written set of principles guiding its behavior' },
      { name: 'Claude 2', date: '2023-07', new: 'a 100,000-token context window, enough to read a whole book in one go' },
      { name: 'Claude 2.1', date: '2023-11', new: 'a 200,000-token context window and far fewer made-up answers' },
      { name: 'Claude 3', date: '2024-03', new: 'three sizes (Haiku, Sonnet, Opus) and images in; Opus matched or beat GPT-4 on many tests' },
      { name: 'Claude 3.5 Sonnet', date: '2024-06', new: 'better than the bigger Opus at lower cost; Artifacts, and in October the first model that could use a computer by looking at the screen' },
      { name: 'Claude 3.7 Sonnet', date: '2025-02', new: 'the first "hybrid reasoning" model, either answering at once or thinking step by step; launched with Claude Code' },
      { name: 'Claude 4', date: '2025-05', new: 'Opus 4 and Sonnet 4: long coding and agent tasks that run for hours; released under Anthropic’s stricter ASL-3 safeguards' },
      { name: 'Claude Opus 4.5', date: '2025-11', new: 'the best coding and agent model of its day, at a much lower price than earlier Opus models' },
      { name: 'Claude Mythos Preview', date: '2026-04', new: 'Anthropic’s most capable model, kept from the public because it can find and exploit software security holes; shared only with partners (Project Glasswing)' },
      { name: 'Claude Fable 5.2', date: '2026-11', new: 'the public version of the top "Fable" tier of the Claude 5 family, built for the hardest reasoning and long agent tasks', reported: true },
    ], frontier: 'Claude Fable 5.2' },
  { id: 'google', name: 'Google DeepMind', color: '#4285f4', asOf: 'December 2026',
    models: [
      { name: 'BERT', date: '2018-10', new: 'read text in both directions; transformed search and language understanding (from Google AI, before DeepMind merged in)' },
      { name: 'PaLM', date: '2022-04', new: '540 billion parameters; showed big models can explain jokes and work through steps' },
      { name: 'Gemini 1.0', date: '2023-12', new: 'built from the start to handle text, images, audio and video; the first Google model to rival GPT-4' },
      { name: 'Gemini 1.5', date: '2024-02', new: 'a context window of one million tokens, far beyond any rival, using a mixture-of-experts design' },
      { name: 'Gemini 2.0', date: '2024-12', new: 'built for agents: it could use tools and produce images and speech itself' },
      { name: 'Gemini 2.5 Pro', date: '2025-03', new: 'Google’s first "thinking" model at the frontier; topped the public leaderboards for months' },
      { name: 'Gemini 3', date: '2025-11', new: 'a new top of the leaderboards and stronger agents; shipped in Search on its first day' },
      { name: 'Gemini 4 Argon', date: '2026-09', new: 'raised the output limit from 64,000 to one million tokens; aimed at coding and cybersecurity; first offered to vetted security defenders', reported: true },
    ] },
];

export const aiLab = (name: string) => AI_LABS.find(l => l.id === name.trim().toLowerCase() || l.name.toLowerCase() === name.trim().toLowerCase());
/** The model of a lab by its name as the deck writes it ("Claude 3"). */
export const aiModel = (lab: AiLab, name: string) => lab.models.find(m => m.name.toLowerCase() === name.trim().toLowerCase());
