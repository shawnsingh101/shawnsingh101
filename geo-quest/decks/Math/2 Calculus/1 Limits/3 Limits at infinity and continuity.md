---
title: Limits at infinity, and continuity
icon: sigma
---
What happens for huge inputs, and what it means for a function to have no jumps. Sections 1.5 and 1.6 of CLP-1. Follows chapter 1 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Far away
$\lim_{x\to\infty}f(x)=L$ means $f(x)$ gets as close to $L$ as we like once $x$ is large enough. To compute it for a rational function, divide top and bottom by the highest power of $x$ in the bottom: terms like $\frac1x$ vanish and what is left is the ratio of leading coefficients (or $0$, or unbounded).

### No jumps
A function is **continuous** at $a$ if $f(a)$ exists, the limit $\lim_{x\to a}f(x)$ exists, and the two are equal: the graph can be drawn through the point without lifting the pencil. Polynomials, exponentials, sine and cosine are continuous everywhere, and sums, products and compositions of continuous functions are continuous where defined. A continuous function on $[a,b]$ takes every value between $f(a)$ and $f(b)$: the **intermediate value theorem**.
:::

## Limits at infinity
related: horizontal asymptote
- $\lim_{x\to\infty}f(x)=L$ means $f(x)$ gets as close to $L$ as we like once $x$ is {{large enough|how large?}}.
- If $\lim_{x\to\infty}f(x)=L$, the graph has the {{horizontal asymptote|which feature?}} $y=L$.
- $\lim_{x\to\infty}\frac{1}{x}={{0}}$.
- To find $\lim_{x\to\infty}\frac{3x^2+x}{5x^2-2}$, divide top and bottom by $x^2$ to get $\frac{3}{5}$; the limit is {{3/5|what number?}}.
- $\lim_{x\to\infty}\frac{x}{x^2+1}={{0}}$, because the bottom has the {{higher|higher or lower?}} degree.
- $\lim_{x\to\infty}e^{-x}={{0}}$.
- $\lim_{x\to-\infty}e^{x}={{0}}$.
- $\lim_{x\to\infty}\sqrt{x^2+x}-x={{\frac12}}$, found by multiplying by the conjugate.

## Continuity
related: continuous function, intermediate value theorem
- A function is continuous at $a$ if $f(a)$ exists, $\lim_{x\to a}f(x)$ exists, and the two are {{equal|what relation?}}.
- Informally, a continuous graph can be drawn without {{lifting the pencil|what action?}}.
- Polynomials are continuous at {{every real number|where?}}.
- A sum, product or composition of continuous functions is continuous wherever it is {{defined|what must hold?}}.
- A discontinuity where the limit exists but differs from $f(a)$, or $f(a)$ is missing, is called {{removable|what kind?}}, because redefining $f(a)$ would repair it.
- A discontinuity where the left and right limits exist but differ is a {{jump|what kind?}} discontinuity.
- A discontinuity where the function grows without bound, as at $x=0$ for $\frac1x$, is an {{infinite|what kind?}} discontinuity.
- The intermediate value theorem says a function continuous on $[a,b]$ takes {{every value between f(a) and f(b)|what values?}}.
- If $f$ is continuous, $f(0)=-1$ and $f(1)=3$, then $f$ has a {{zero|what feature?}} somewhere in $(0,1)$, by the intermediate value theorem.
- The intermediate value theorem lets us show an equation like $x^3+x-1=0$ has a solution without {{solving it|what don't we need to do?}}.
