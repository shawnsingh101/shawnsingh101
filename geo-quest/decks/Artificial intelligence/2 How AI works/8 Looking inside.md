---
title: Looking inside
---
Step 8 of 8. We build these models by training, not by design, so we do not know what happens inside them. Mechanistic interpretability tries to reverse-engineer the network, neuron by neuron and circuit by circuit. Written from Wikipedia's *Mechanistic interpretability* article, December 2026, plus the standard published work noted in the roadmap.

:::lesson
## Opening the black box

A neural network is billions of numbers. No programmer wrote its logic; training found it. So when a model answers, we do not know *why*. **Interpretability** research tries to find out. **Mechanistic interpretability** (mech interp) is the most ambitious version: understand the network's **internal structures, algorithms and circuits**, much as one would reverse-engineer a piece of software. The term was coined by **Chris Olah**, who co-founded Anthropic.

### What a network represents
The basic unit is a **feature**: something the network represents internally, such as "the Golden Gate Bridge" or "a line of code with a bug". The **linear representation hypothesis** says features are **directions** in the space of the network's activations. In word embeddings, for example, the step from a country to its capital points in a consistent direction.

A single neuron rarely stands for a single feature. Networks pack in more features than they have neurons, a phenomenon called **superposition**, which makes neurons hard to read. A **sparse autoencoder** (SAE) is a second, smaller model trained to unpack a layer's activations into many **sparse** directions, each of which often matches a simple, human-understandable concept. Anthropic applied this to large language models.

### Circuits
A **circuit** is a chain of features that cause one another, from input to output. Mapping circuits, and then switching parts on or off to see what changes, shows how a model reaches an answer. This uses **causal** methods: not just watching, but intervening.

### Why it matters
Interpretability could let us check whether a model's stated reasons are its real ones, catch deception or **misalignment** before harm, and verify safety claims. It is also unfinished: no one can yet fully explain a frontier model.
:::

## The field
related: mechanistic interpretability, Chris Olah, explainable artificial intelligence
- Mechanistic interpretability is a branch of {{explainable AI|which field?}} that tries to understand the internal workings of neural networks through their structures, algorithms and circuits.
- The approach analyzes neural networks in a way similar to {{reverse engineering|what?}} conventional software.
- The term "mechanistic interpretability" was coined by {{Chris Olah|whom?}}, a co-founder of Anthropic.
also in: Anthropic's models
- Olah's circuit analysis tried to fully characterize individual features and circuits, unlike broader approaches built on gradient-based tools such as {{saliency maps|what?}}.
- Earlier work combined feature visualization, dimensionality reduction and attribution to analyze vision models such as {{Inception v1|which model?}}.
- Earlier interpretability methods gave "{{black box|what?}}" explanations, whereas mechanistic interpretability looks for structures and algorithms encoded in the model's weights.
- In AI safety, mechanistic interpretability is used to understand and verify the behavior of complex systems and to look for risks such as {{misalignment|what?}}.

## What a network represents
related: linear representation hypothesis, sparse autoencoder, superposition
- The linear representation hypothesis says that high-level concepts are represented as {{linear directions|what?}} in a network's activation space.
- Simple word embeddings support that hypothesis: a relation such as country-to-capital is encoded as a consistent {{direction|what?}}, though the hypothesis does not hold universally.
- A {{sparse autoencoder|what?}} is a model trained to break a network's activations into directions of which only a few are active at once, each often matching a simple, human-understandable concept.
- Anthropic applied sparse autoencoders to large language models to find {{features|what?}} the models represent.
also in: Anthropic's models
- A network packing more features than it has neurons into the same neurons, so that single neurons are hard to read, is called {{superposition|what?}}.
- In 2024 Anthropic's feature-finding work on Claude 3 Sonnet found a feature for the {{Golden Gate Bridge|which landmark?}}; turning it up made the model bring the bridge into almost every answer.
also in: Anthropic's models

## Circuits
related: circuit (neural network), causal inference
- A circuit in a neural network is a causal chain of {{feature activations|what?}}.
- By mapping which circuits lead to which downstream effects, and by activating or inhibiting them, researchers analyze how a model reaches an {{answer|what?}} from its input.
- Mechanistic interpretability uses {{causal|what kind of?}} methods, formal tools from causality theory, to see how internal components influence outputs.
- A famous kind of circuit studied in transformers is the "{{induction head|what?}}", a pair of attention heads that lets a model copy a pattern it has seen earlier in the text.
