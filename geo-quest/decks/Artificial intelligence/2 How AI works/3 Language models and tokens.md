---
title: Language models and tokens
---
Step 3 of 8. Now point a neural network at text. A language model guesses the next piece of text, and the pieces are called tokens. Written from Wikipedia's *Large language model*, *Byte-pair encoding* and *Transformer* articles, December 2026.

:::lesson
## Guess the next piece

A **language model** is a neural network trained on a huge amount of text to **predict what comes next**. Trained well enough, it can write, summarize, translate and answer questions. A **large language model** (LLM) is one with a great many **parameters** (the adjustable weights from step 2), trained on a vast amount of text. ChatGPT, Claude and Gemini are built on LLMs.

### Pieces of text
Neural networks work on numbers, not letters, so text is first cut into pieces called **tokens**: whole words, parts of words or single characters. A tokenizer learns its vocabulary with a method such as **byte-pair encoding** (BPE): start with single characters, then repeatedly merge the most common neighboring pair into one new piece, until the vocabulary reaches the chosen size. Common words become one token; rare words are split into familiar parts. Each token gets an ID number, and then an **embedding**: a list of numbers (a **vector**) that stands for it.

### Predicting
Given the tokens so far, the model gives a **probability for every token** in its vocabulary, and one is picked. That token is added and the process repeats, which is how a reply is written one token at a time. Models that guess the next token are called **autoregressive** (GPT is one); BERT-style models instead guess a **masked** missing word. Using a trained model to produce output is called **inference**.

### Limits
A model has a **context window**, the amount of text it can take into account. It can produce fluent text that is wrong, called a **hallucination**.
:::

## Language models
related: language model, GPT-3, ChatGPT
- A large language model is a machine learning model, usually a neural network, trained on a vast amount of {{text|what?}} for language tasks, especially generating it.
- Generative pre-trained transformers (GPTs) are pre-trained to predict the {{next word|what?}} (more exactly, the next token).
- Chatbots built on LLMs include ChatGPT, {{Claude|which chatbot?}} and Gemini.
- Models such as Qwen and DeepSeek are "open-weight", meaning their {{weights|what?}} can be downloaded publicly.
- Before transformers, from the 1970s, IBM's speech recognition used simple statistical language models called {{n-gram|which?}} models.
- In 2003 Yoshua Bengio and colleagues presented a neural language model that learned distributed word representations and the {{probabilities|what?}} of word sequences together.
- Models like GPT, which guess how a sequence continues, are called {{autoregressive|what kind of?}}, whereas BERT is trained to guess missing words in a sequence.

## Pieces of text
related: tokenization, byte-pair encoding, Philip Gage
- Machine learning algorithms process numbers, not text, so text is first cut into pieces called {{tokens|what?}} and each piece is given a number.
- Subword tokenizers can represent a rare or never-seen word as a sequence of known pieces, so they need no single "{{unknown|what?}}" token for it.
- Byte-pair encoding was first described in 1994 by {{Philip Gage|whom?}} as a data-compression method, then modified for tokenizers in language models.
- Byte-pair encoding works by repeatedly merging the {{most frequent|which?}} adjacent pair of pieces into one new piece, until the vocabulary reaches a chosen size.
- In byte-pair encoding the original data "aaabdaaabac" first replaces the most common pair {{aa|which pair?}} with a new symbol.
- After tokenizing, each token is given an integer ID and then an {{embedding|what?}}, a vector of numbers standing for it.
- Word2vec, released in 2013 by Tomáš Mikolov's team at Google, learned vector representations of {{words|what?}} from large amounts of scraped text.
also in: Google
- Simple embeddings can show that a relationship such as country-to-capital corresponds to a {{direction|what?}} in the vector space, an idea called the linear representation hypothesis.

## Generating text
related: inference, context window, hallucination (artificial intelligence)
- Using a trained model to turn input into output is called {{inference|what?}}.
- The amount of text a model can take into account at once is its {{context window|what?}}.
- GPT-2 (2019) got widespread attention because OpenAI claimed to have first judged it too powerful to {{release|do what?}}.
also in: OpenAI's models
- A model producing fluent text that is factually wrong or inconsistent with its training data is said to {{hallucinate|do what?}}.
- Training GPT-2 (1.5 billion parameters) in 2019 cost about $50,000, while Google's PaLM (540 billion parameters) cost about {{$8 million|how much?}} in 2022.
also in: Google DeepMind's models
- The word "large" in "large language model" is vague: there is no fixed threshold for the number of {{parameters|what?}} that makes a model large.
