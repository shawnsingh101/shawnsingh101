---
title: The transformer
---
Step 4 of 8. The 2017 design that made today's language models possible: a network that lets every token look at every other token at once. Written from Wikipedia's *Transformer (deep learning)* article, December 2026.

:::lesson
## Paying attention

Before 2017, language was handled by **recurrent networks**, which read text one token at a time, passing a summary along. That was slow to train (no parallelism) and forgetful: by the end of a long sentence, little precise information about the start survived.

### Attention
The **transformer**, introduced by Google researchers in "**Attention Is All You Need**" (June 2017), drops the one-at-a-time reading. Every token looks at all the others and decides **how relevant each is** to it, then blends in the relevant ones. In "The animal didn't cross the street because it was too tired", attention helps connect "it" to "animal".

Mechanically, each token is turned into three vectors, a **query** (what am I looking for?), a **key** (what do I contain?) and a **value** (what do I pass on?). A token's query is compared with every key; the scores become weights; and the output is the weighted mix of the values. This is **scaled dot-product attention**. Several attention **heads** run in parallel, each learning its own idea of relevance (**multi-head attention**).

### Putting it together
Tokens become embeddings, to which **positional encodings** are added, because attention by itself does not know word order. Many stacked layers each combine attention with a **feedforward network**. For text generation, **masking** stops each token from looking at later ones, so the model predicts the next token from what came before. At the end, an **un-embedding** layer turns the vector into probabilities over the vocabulary.

### Why it won
Because tokens are processed in **parallel**, transformers train quickly on GPUs. The price: attention's cost grows with the **square** of the text length. Variations (**encoder-only** like BERT, **decoder-only** like GPT) now power language, images, audio and more.
:::

## The problem it solved
related: recurrent neural network, long short-term memory
- Before transformers, text was usually handled by {{recurrent|which kind of?}} neural networks, which operate on one token at a time from first to last.
- Recurrent networks struggled with long sentences because of the {{vanishing-gradient|what?}} problem, which leaves the model's final state with little precise information about earlier tokens.
- A recurrent design with gating units, the {{LSTM|which network?}}, eased that problem and was the standard for long sequences until transformers arrived in 2017.
- Early sequence-to-sequence translation squeezed a whole sentence into a single {{fixed-size|what kind of?}} vector, which lost information when the input was long; attention was added to fix this bottleneck.
- In 2016 Google Translate switched to {{neural machine translation|what?}}, using LSTMs with eight layers each in encoder and decoder, outperforming a statistical system that had taken ten years to build.

## The 2017 paper
related: Attention Is All You Need, Google Brain
- The transformer was introduced in the 2017 paper "{{Attention Is All You Need|which paper?}}" by researchers at Google.
also in: Google, History of AI
- Compared with recurrent networks, transformers can process all tokens in {{parallel|how?}} during training, which suits GPUs.
- The cost of standard self-attention grows with the {{square|what power?}} of the text length, which makes very long inputs expensive.
- Google began using the encoder-only transformer {{BERT|which model?}} to process search queries in October 2019.
also in: Google DeepMind's models
- Starting in 2018 OpenAI's GPT series of {{decoder-only|which kind of?}} transformers became the state of the art in text generation.
also in: OpenAI's models
- Vision transformers adapt the architecture to images by treating image {{patches|what?}} as a sequence of tokens.

## Inside a transformer
related: self-attention, multi-head attention, positional encoding
- Each token's identifier is converted into a vector of numbers by an {{embedding|what?}} layer.
- Attention alone does not know word order, so {{positional encodings|what?}} are added to tell the model where each token sits.
- In scaled dot-product attention, each token produces a query, a {{key|what?}} and a value; the query is compared with all the keys to decide how much of each value to pass on.
- One set of query, key and value matrices is called an attention {{head|what?}}, and each layer has several so that the model can use different definitions of "relevance".
- In a text generator, {{causal masking|what?}} prevents each token from attending to later tokens, so it can only use what came before.
- Besides attention, each layer holds a {{feedforward|what kind of?}} network, a two-layer perceptron, typically with a middle layer four times the embedding size in GPT-2.
- At the end of a transformer, an {{un-embedding|which?}} layer turns a vector into a probability distribution over the vocabulary.
- The smallest GPT-2 model has an embedding size of 768 and {{12|how many?}} attention heads, each of size 64.
- To avoid recomputing, a transformer generating text saves the key and value vectors it already computed, a technique called {{KV caching|what?}}.
- Handling the prompt first is called "prefilling", and producing the reply token by token is called {{decoding|what?}}.
