---
title: Modeling temperature and population
icon: sigma
---
Two classic models built from exponentials: a cooling cup and a population that levels off. Section 3.6 of the Prelude. Follows chapter 3 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## Warming and cooling
A hot cup of tea in a cool room cools fast at first, then slowly, and settles at room temperature. A function of the form $F(t)=c+a\,e^{-kt}$ captures this: as time passes, $e^{-kt}$ shrinks to 0, so $F$ approaches $c$, the room's temperature. The starting temperature is $a+c$.

### Growth that levels off
Pure exponential growth never stops, which no real population can do. The **logistic function** $P(t)=\frac{A}{1+Me^{-kt}}$ grows roughly exponentially at first, then flattens near a ceiling $A$, called the **carrying capacity**.
:::

## Newton-style cooling
related: Newton's law of cooling
- In $F(t)=c+a\,e^{-kt}$, as time passes $e^{-kt}$ approaches {{0|what value?}}.
- So $F(t)$ approaches $c$, which is the temperature of the {{surroundings|what is c?}}.
- The starting temperature, at $t=0$, is {{a + c|what expression?}}.
- A cup at 90° in a 20° room has $c=20$ and $a={{70}}$.
- The constant $k$ controls how {{quickly|what does k control?}} the temperature changes.
- Once $a$ and $c$ are known, one more measured temperature at a later time lets us solve for {{k|which constant?}}.
- A cooling object loses temperature fastest {{at the start|when?}}, when the gap with its surroundings is largest.

## Populations
related: logistic function, carrying capacity
- A pure exponential population model is unrealistic because it grows {{without bound|how?}}.
- The logistic model is $P(t)=\frac{A}{1+Me^{-kt}}$, where $A$ is the {{carrying capacity|what is A?}}.
- A logistic population grows {{roughly exponentially|how?}} when it is small.
- As $t\to\infty$, a logistic population approaches the value {{A|what constant?}}.
- A logistic graph is shaped like a stretched letter {{S|which letter?}}.
- The carrying capacity is the largest population the {{environment|what limits it?}} can sustain.
