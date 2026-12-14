---
title: Machine learning basics
---
Step 1 of 8 in How AI works. Everything later rests on one idea: instead of writing rules by hand, show a computer many examples and let it find the pattern. Written from Wikipedia's *Machine learning* article, December 2026.

:::lesson
## Learning from examples

Traditional software follows rules a programmer wrote down. **Machine learning** (ML) turns that around: a program is given **data**, finds the **patterns** in it, and uses them on new cases it has never seen. Arthur Samuel coined the term in 1959 while teaching an IBM computer to play checkers.

### Three ways to learn
- **Supervised learning**: every training example comes with the right answer (an email, and the folder it belongs in). The program learns to predict the answer for new inputs. If the answer is a category, it is **classification**; if it is a number, it is **regression**.
- **Unsupervised learning**: no answers are given. The program finds structure on its own, for example by grouping similar items (**clustering**).
- **Reinforcement learning**: an agent tries actions in an environment and gets **rewards**. It learns what to do to collect the most reward over time. (Step 6 returns to this.)

Between them sit **semi-supervised** learning (a few labeled examples plus many unlabeled) and **self-supervised** learning (the data itself supplies the answers, such as hiding a word and predicting it). Step 3 depends on that last one.

### The real goal: generalizing
A model that only memorizes its examples is useless. The aim is to do well on **new** examples. A model that is too simple **underfits**; one that is too complicated **overfits**, fitting the quirks of its training data and doing worse on new cases.

### Where it goes wrong
ML systems can learn the wrong lesson (a classifier trained on brown horses and black cats may decide any brown patch is a horse), inherit **bias** from their data, and be fooled by **adversarial** tweaks. Often even their designers cannot say why a model gave an answer: the **black box** problem.
:::

## Idea and origin
related: Arthur Samuel, Donald Hebb, Tom M. Mitchell
- The term "machine learning" was coined in 1959 by {{Arthur Samuel|whom?}}, an IBM pioneer of computer checkers.
- Machine learning means a computer system uses statistical algorithms to find patterns in data and then {{generalizes|does what?}} to unseen data, without being explicitly programmed for each task.
- Donald Hebb's 1949 book *The Organization of Behavior* proposed that connected neurons change the strength of their links as they interact, groundwork for how many {{learning algorithms|what?}} work.
- Tom Mitchell's formal definition says a program learns from experience if its performance on a task, as measured, {{improves|does what?}} with that experience.
- Because neural networks beat older methods from the late 2000s on, "machine learning" and "artificial intelligence" are now often used {{interchangeably|how?}}, even though they are not synonyms.

## Three ways to learn
related: supervised learning, unsupervised learning, reinforcement learning
- In {{supervised|which kind of?}} learning, the training data contains both the inputs and the desired outputs.
- When the output is one of a limited set of values, such as the folder an email belongs in, the task is called {{classification|which task?}}.
- When the output can be any number in a range, such as predicting a person's height or tomorrow's temperature, the task is called {{regression|which task?}}.
- In {{unsupervised|which kind of?}} learning the data has no labels, and the algorithm finds structure on its own.
- Grouping observations so that those in the same group are more similar to each other than to the rest is called {{clustering|what?}}.
- In {{self-supervised|which kind of?}} learning, the model creates its own supervisory signal from the data itself.
- In reinforcement learning, a software agent learns to take actions in an environment that maximize a cumulative {{reward|what?}}.
- Semi-supervised learning combines a small amount of {{labeled|what kind of?}} data with a lot of unlabeled data, and often improves accuracy considerably.

## Generalizing, and getting it wrong
related: overfitting, bias–variance tradeoff
- The central goal of a learner is to {{generalize|do what?}}: to perform accurately on new examples after training on a finite set.
- A model that is too simple for the pattern in its data is said to {{underfit|what?}}.
- A model so complicated that it fits the quirks of its training data, and then does worse on new data, is said to {{overfit|what?}}.
- An image classifier trained only on pictures of brown horses and black cats may "learn the wrong lesson" and conclude that any brown patch is a {{horse|what animal?}}.
- Real-world image classifiers often judge by relationships between pixels that humans never notice, so changing even {{one pixel|how much?}} can in some systems change the output; this is an adversarial vulnerability.
- Models can fail for reasons including a lack of suitable data, {{biased|what kind of?}} data, privacy problems and poorly chosen tasks.
- When even a system's designers cannot audit the pattern it extracted, it is called a "{{black box|what?}}", which is why explainable AI aims for decisions humans can understand.
- Explainable AI, also called interpretable AI, aims for AI whose decisions and predictions can be {{understood by humans|what?}}.
