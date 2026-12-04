---
title: Rational functions
icon: sigma
---
Fractions of polynomials: where they are undefined, where they level off and where their graphs have holes. Sections 5.4 and 5.5 of the Prelude. Follows chapter 5 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## One polynomial over another
A **rational function** is a quotient of polynomials, $r(x)=\frac{p(x)}{q(x)}$. It is undefined wherever $q(x)=0$. Far from the origin it behaves like the ratio of the two leading terms, so comparing the **degrees** of $p$ and $q$ tells us the long-range behaviour.

### Reading the features
Factor both polynomials. Where $p=0$ but $q\ne0$ the function has a **zero**. Where $q=0$ but $p\ne0$ it has a **vertical asymptote**. If a factor $(x-a)$ cancels from both, there is a **hole** at $x=a$, a single missing point. Between these special inputs the sign cannot change, so a **sign chart** tells us where the graph is above or below the axis.
:::

## Long-range behaviour
related: rational function, horizontal asymptote
- A rational function is a {{quotient|what operation?}} of two polynomials.
- The domain of $r(x)=\frac{p(x)}{q(x)}$ is all real numbers except where $q(x)={{0}}$.
- If the degree of $p$ is less than the degree of $q$, then $r$ has a horizontal asymptote at $y={{0}}$.
- If the degrees of $p$ and $q$ are equal, the horizontal asymptote is $y=\frac{a_n}{b_n}$, the ratio of the {{leading coefficients|which numbers?}}.
- If the degree of $p$ exceeds the degree of $q$, then $r$ has {{no|does it have one?}} horizontal asymptote.
- For $r(x)=\frac{3x^2+1}{x^2-5}$, the horizontal asymptote is $y={{3}}$.
- For $r(x)=\frac{2x}{x^2+4}$, the horizontal asymptote is $y={{0}}$.
- Rational functions arise naturally when we look at an average rate of change over an interval whose {{length|which quantity?}} varies.

## Reading the factors
related: rational function, vertical asymptote
- If $p(a)=0$ and $q(a)\ne0$, the rational function $\frac pq$ has a {{zero|what feature?}} at $x=a$.
- If $q(a)=0$ and $p(a)\ne0$, then $\frac pq$ has a vertical {{asymptote|what feature?}} at $x=a$.
- If both $p$ and $q$ share the factor $(x-a)$, the graph has a {{hole|what feature?}} at $x=a$.
- For $r(x)=\frac{x^2-1}{x-1}$, the factor $x-1$ cancels, so there is a hole at $x={{1}}$.
- After cancelling, $\frac{x^2-1}{x-1}=x+1$, so the hole at $x=1$ sits at height {{2|what height?}}.
- For $\frac{1}{x-3}$, the vertical asymptote is at $x={{3}}$.
- The only inputs where a rational function can change sign are its zeros and its {{vertical asymptotes|which features?}}.
- To find where a rational function is positive, test a point in each interval of a {{sign chart|what tool?}}.
