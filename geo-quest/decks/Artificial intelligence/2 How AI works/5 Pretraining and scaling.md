---
title: Pretraining and scaling
---
Step 5 of 8. How a transformer becomes a language model: read a huge share of the internet, predict the next token, and then discover that bigger is predictably better. Written from Wikipedia's *Large language model* and *Neural scaling law* articles, December 2026.

:::lesson
## Read everything, predict the next word

### Reading the internet
The first stage, **pretraining**, trains the transformer on an enormous collection of text, scraped from the web, books and code, with one simple task: **predict the next token**. Every position in every document is an exercise with a ready-made answer, so no human labeling is needed (this is the self-supervised learning of step 1). The result is a **foundation model**: it knows a lot about language and the world but is not yet a good assistant; it just continues text. **Fine-tuning** on a much smaller dataset (under 1% of the pretraining size, usually) then adapts it. Step 6 covers that.

### Scaling laws
Researchers found that a model's error follows **smooth, predictable curves** as three things grow: the number of **parameters** (N), the amount of training data (D) and the **compute** spent on training (C). Doubling resources buys a steady, forecastable improvement, which is why labs spend billions on bigger runs. A 2020 study found laws holding over many orders of magnitude and across text, images and video.

### Chinchilla
A 2022 study from DeepMind ("**Chinchilla**") argued that for a fixed compute budget, model size and number of training tokens should grow **in equal proportion**; an earlier study (Kaplan et al.) had favored growing the model faster. Many models were then trained on more data than before. Worry: the data supply of the whole internet is finite.

### Emergence, and a new axis
Some abilities seem to appear suddenly in larger models (**emergent abilities**), though some researchers say the jumps are artifacts of how performance is measured. And performance can also be improved at **inference time** by letting a model spend more compute thinking, as step 7 shows.
:::

## Reading the internet
related: foundation model, GPT-3, fine-tuning
- The first stage of building a GPT model is {{pretraining|what stage?}} on large amounts of text to predict the next word.
- An LLM is a type of {{foundation|which kind of?}} model: trained on vast unlabeled data and adaptable to many tasks.
- Before fine-tuning, most large language models are {{next-token predictors|what?}}.
- The data a model is pretrained on is cleaned and tokenized; in the "pretrain, then fine-tune" method the {{fine-tuning|which?}} dataset is usually less than 1% the size of the pretraining dataset.
- GPT-2's 2019 training run cost about $50,000, and the far larger PaLM's in 2022 about {{$8 million|how much?}}, showing how training cost rose with model size.
- Substantial {{infrastructure|what?}} is needed to train the largest models, usually huge numbers of GPUs.

## Scaling laws
related: neural scaling law, Chinchilla (language model)
- A deep learning model can be described by four quantities: size N (parameters), training data D, training cost C and {{loss|what?}} L, the error after training.
- A neural scaling law is an empirical law relating a model's performance to {{its size, data and cost|what?}}.
- A 2020 study led by {{Kaplan|whose?}} and Henighan found similar scaling laws over many orders of magnitude and across text, video, image and text-to-image data.
- The scaling law L = L₀ + (C₀/C)^0.048 was confirmed during the training of {{GPT-3|which model?}}.
also in: OpenAI's models
- The "{{Chinchilla|which?}}" scaling law (Hoffmann et al., 2022) says that for a given compute budget, parameters and training tokens should grow in equal proportion.
- Kaplan et al. had found that for a given budget the model should be grown {{faster|how?}} than the data.
- Under Chinchilla scaling, the training dataset size for the largest models already approaches what is available on the {{internet|where?}}, so researchers study how to cope with limited data.
- Some researchers deliberately train longer than "Chinchilla optimal", an approach called going "{{beyond|how?}} Chinchilla scaling".

## Surprises
related: emergent abilities, test-time compute
- When bigger models suddenly acquire abilities smaller ones lack, these are called {{emergent abilities|what?}}.
- Schaeffer and colleagues argue emergent abilities are not unpredictable but follow a {{smooth|what kind of?}} scaling law, depending on how performance is measured.
- Besides training compute, one can scale {{inference|which?}} compute, also called test-time compute, by letting the model spend more effort when answering.
- The strength of AlphaGo improves steadily as it is allowed to spend more time on its {{Monte Carlo tree search|what?}} for each move.
- Rich Sutton's "bitter lesson" is that scaling {{computing power|what?}} often beats methods that rely on specific human insights.
