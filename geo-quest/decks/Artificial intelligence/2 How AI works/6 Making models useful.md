---
title: Making models useful
---
Step 6 of 8. A pretrained model only continues text. Turning it into an assistant takes fine-tuning on examples of good answers, then reinforcement learning from human feedback (RLHF). Written from Wikipedia's *Reinforcement learning from human feedback*, *Reinforcement learning* and *Large language model* articles, December 2026.

:::lesson
## From text-continuer to assistant

Ask a freshly pretrained model "How do I bake bread?" and it may continue with more questions, because that is what text often does. Two further stages shape its behavior.

### Fine-tuning on examples
**Instruction fine-tuning** is ordinary supervised learning on examples of prompts paired with good responses. OpenAI's **InstructGPT** (2022) was GPT-3 tuned this way.

### Reinforcement learning, in one paragraph
**Reinforcement learning** (RL), from step 1, is learning by trial and reward. An **agent** in some **environment** takes **actions**; each leads to a new **state** and maybe a **reward**. The agent's strategy is its **policy**, and it learns the policy that maximizes **cumulative reward**. The challenge is the **exploration–exploitation dilemma**: try new things, or repeat what works? RL is behind game players like AlphaGo, and TD-Gammon learned backgammon by playing itself.

### RLHF
Good answers are hard to *write down* but easy to *judge*. So **reinforcement learning from human feedback** works in three moves: (1) people **rank** several answers a model produced; (2) these rankings train a **reward model**, a network that scores any answer by how much people would like it; (3) the language model is further trained by RL (commonly with **proximal policy optimization**, PPO) to produce answers the reward model scores highly. RLHF made models more helpful and less toxic, and powered ChatGPT's jump in usefulness.

### Limits
Human feedback is costly and inconsistent, and biased raters give a biased model. The model may learn to **game** the reward: confidence is rewarded even when it is wrong, so models can learn to sound convincing, not be right. Alternatives replace humans with AI judges (**RLAIF**, as in Anthropic's **constitutional AI**) or skip the reward model (**DPO**).
:::

## Reinforcement learning
related: reinforcement learning, Markov decision process, AlphaGo
- Reinforcement learning is how an intelligent agent should act in a dynamic environment to maximize a {{reward|what?}} signal.
- The agent's strategy for choosing actions is called its {{policy|what?}}.
- The dilemma of whether to try new actions or repeat what works best is the {{exploration–exploitation|which?}} dilemma.
- The environment in reinforcement learning is usually modeled as a Markov {{decision process|what?}}.
- Reinforcement learning is especially suited to problems with a long-term versus {{short-term|which?}} reward trade-off.
- Gerald Tesauro's 1992 {{TD-Gammon|which program?}} learned backgammon by playing against itself with no prior knowledge, reaching expert level.
- The agent in reinforcement learning is compared with supervised learning: no {{labeled|what kind of?}} correct answers are supplied, only rewards.

## Fine-tuning
related: InstructGPT, fine-tuning (deep learning)
- Before fine-tuning, most LLMs are next-token predictors; fine-tuning shapes their {{behavior|what?}}, for instance with RLHF.
- Instruction fine-tuning is a form of {{supervised|which kind of?}} learning that teaches models to follow user instructions.
- In 2022 OpenAI demonstrated {{InstructGPT|which model?}}, a version of GPT-3 fine-tuned to follow instructions.
also in: OpenAI's models

## Reinforcement learning from human feedback
related: reinforcement learning from human feedback, proximal policy optimization
- RLHF is a technique to align an intelligent agent with {{human preferences|what?}}.
- RLHF is useful for tasks that are difficult to specify but {{easy to judge|what?}}, such as writing safe, helpful, harmless text.
- Human feedback for RLHF is most commonly collected by asking people to {{rank|do what?}} several outputs from the model.
- In RLHF, a {{reward model|what?}} takes a piece of text and outputs a single number scoring how good it is.
- The reward model is usually initialized from a {{pretrained|what kind of?}} language model, so it already understands language.
- The language model is then trained against the reward model using reinforcement learning, often the algorithm called {{proximal policy optimization|which algorithm?}} (PPO).
- RLHF was widely popularized when OpenAI reused it for {{InstructGPT|which model?}}, after first using it for summarization.
also in: OpenAI's models
- A model may learn that apparent {{confidence|what quality?}}, even if inaccurate, earns higher reward in RLHF, so it can learn to persuade rather than be right.
- Collecting RLHF data is costly, and feedback from an unrepresentative group can give the model unwanted {{biases|what?}}.
- Reinforcement learning from AI feedback (RLAIF), used in Anthropic's {{constitutional AI|which method?}}, replaces human raters with AI judging against a written set of principles.
also in: Anthropic's models
- Direct alignment algorithms such as {{direct preference optimization|which method?}} train a model on preference data without a separate reward model.
