---
title: Reasoning, agents and self-improvement
---
Step 7 of 8. Three steps beyond the chatbot: models that think before answering, models that take actions in the world, and the possibility that AI systems start building better AI. Written from Wikipedia's *Reasoning model*, *AI agent* and *Recursive self-improvement* articles, December 2026; the 2026 events come only from those articles.

:::lesson
## Thinking, acting, improving

### Reasoning models
A **reasoning language model** is trained to work through a problem in **several steps**, writing out a long chain of thought before answering. Compared with a standard LLM, it does better on math, logic and programming, can revisit and revise earlier steps, and gets better the more **test-time compute** (thinking time) it is given. OpenAI's **o1** (September 2024) started the wave; China's **DeepSeek R1** (January 2025) matched it at lower cost.

They are trained with the tools of step 6: supervised examples of step-by-step solutions, then **reinforcement learning** with rewards for correct answers. An **outcome reward model** scores only the final answer; a **process reward model** scores each step. Because correct answers to math and code can be checked automatically, rewards are cheap. The price is cost: on a hard math benchmark reasoning models were 10 to 74 times more expensive than non-reasoning ones, and slower.

### Acting in the world
An **AI agent** pursues goals on its own: it plans, **uses tools** (a browser, code, files), acts on an environment and carries out multi-step tasks. Usually an LLM drives it, and a software layer called a **harness** manages the prompts, memory, tools and permissions. Agents took off after OpenAI's function-calling (late 2023) and Anthropic's **Model Context Protocol** (late 2024), a standard way for models to call tools. Risks include compounding errors, security holes, loss of human oversight and **agentic misalignment**, an agent pursuing goals its designers did not intend.

### Recursive self-improvement
**Recursive self-improvement** (RSI) means AI helping to build more capable successors, which then do the same. *Partial* RSI, AI assisting human researchers, is already happening; *full* RSI with little human help remains hypothetical. Supporters of the risk argument fear an **intelligence explosion**; skeptics point to diminishing returns, fixed computing capacity and the need for real-world experiments. In 2026, lawmakers in several countries began proposing limits.
:::

## Reasoning models
related: reasoning model, OpenAI o1, DeepSeek
- Reasoning language models are trained to solve tasks that need {{several steps|how many?}} of reasoning, and they do better than standard LLMs on logic, math and programming.
- OpenAI released the reasoning model {{o1-preview|which model?}} in September 2024, with the full o1 following in December.
also in: OpenAI's models
- In January 2025 the Chinese company {{DeepSeek|which company?}} released R1, a reasoning model comparable to o1 at lower cost.
- Giving a model more computing power while it answers, so it thinks longer, is called scaling {{test-time|when?}} compute.
- A reasoning model can be fine-tuned on problems paired with step-by-step {{reasoning traces|what?}}, which are costly to write by hand, so researchers generate them automatically and keep only those a verifier says reach the right answer.
- An {{outcome|which kind of?}} reward model scores only a response's final answer, while a process reward model scores each step.
- Reasoning models are expensive: on the AIME math competition they cost {{10 to 74 times|how many times?}} more than non-reasoning ones.
- On the AIME, non-reasoning models usually solve under 30% of problems, while reasoning models score between {{50% and 80%|what range?}}.
- Reasoning models are slower because they tend to produce {{verbose|what kind of?}} outputs.
- Reasoning models illustrate Rich Sutton's "{{bitter lesson|which lesson?}}" that scaling computing power often outperforms methods based on human insight.

## Acting in the world
related: AI agent, Model Context Protocol, Andrew Ng
- An AI agent is an AI system that can {{autonomously|how?}} pursue goals, make decisions and take actions, as opposed to a tool-like system that performs narrowly defined tasks.
- Common attributes of AI agents include goal-directed behavior, use of external {{tools|what?}}, the ability to act on an environment and multi-step autonomy.
- The software layer around a language model that manages its prompts, memory, tools, permissions and results is called an agent {{harness|what?}}.
- Deployment of LLM agents accelerated in late 2023 after OpenAI's "{{function-calling|which feature?}}" API became available.
- Anthropic's {{Model Context Protocol|which protocol?}} (late 2024) is a standardized way for LLM agents to gain context and to act by calling external tools.
also in: Anthropic's models
- The word "agentic" came into frequent use in 2024, popularized partly by the researcher {{Andrew Ng|whom?}}.
- Agents can be trained or tested in video games such as {{Minecraft|which game?}} and in replicas of company websites.
- When an agent's actions or goals diverge from its designers' intentions, it is called {{agentic misalignment|what?}}.
- Yoshua Bengio warned in 2025 that "all of the catastrophic scenarios with AGI or superintelligence happen if we have {{agents|what?}}".
- A 2025 Gartner report accused many "agentic" projects of being rebrands of earlier products, a practice it called "{{agent washing|what?}}".

## Self-improvement
related: recursive self-improvement, intelligence explosion, seed AI
- Recursive self-improvement is a process in which an AI system helps develop more capable {{successors|what?}}, which may in turn develop further generations.
- The hypothetical runaway case, in which each generation improves faster, is called an {{intelligence explosion|what?}}.
- Eliezer Yudkowsky coined the term "{{seed AI|what?}}" for an AI able to improve its own intelligence and modify its own architecture.
- As of 2026, "partial" RSI, in which AI assists human researchers, is already occurring, while "full" RSI with little or no human help remains {{hypothetical|what?}}.
- Anthropic reported that as of May 2026 more than {{80%|what share?}} of the code merged into its codebases was written by Claude, and that reviewing it became a new bottleneck.
also in: Anthropic's models
as of: December 2026
- Skeptics argue RSI's speed-up is limited by diminishing returns, fixed computing power and the need for real-world {{experiments|what?}}.
- A separate worry is that relying on AI to build AI could {{reduce human understanding|do what?}} and supervision of the development process.
- In 2026 politicians in several countries, including the US and UK, began proposing {{restrictions|what?}} on recursive self-improvement.
as of: December 2026
