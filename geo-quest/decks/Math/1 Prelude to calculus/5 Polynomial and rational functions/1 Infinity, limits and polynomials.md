---
title: Infinity, limits and polynomials
icon: sigma
---
The first limits, and polynomials as the building blocks of curves. Sections 5.1 to 5.3 of the Prelude. Follows chapter 5 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## Going to infinity
To describe what a function does for huge inputs, we use limit notation. $\lim_{x\to\infty}f(x)=L$ says $f(x)$ gets as close to $L$ as we like once $x$ is large enough; the line $y=L$ is a **horizontal asymptote**. And $\lim_{x\to a}f(x)=\infty$ says $f(x)$ grows without bound as $x$ nears $a$; the line $x=a$ is a **vertical asymptote**.

### Polynomials
A **polynomial** is a sum of whole-number powers of $x$: $a_0+a_1x+\cdots+a_nx^n$. The **degree** is the largest power. Zoomed far out, the highest power dominates, so the function looks like $a_nx^n$. Written in factored form $a_n(x-r_1)\cdots(x-r_n)$, the **zeros** $r_i$ and their multiplicities are visible at a glance.
:::

## Limits at infinity
related: limit, asymptote
- $\lim_{x\to\infty}f(x)=L$ means $f(x)$ can be made as close to $L$ as we like by taking $x$ {{sufficiently large|how large?}}.
- If $\lim_{x\to\infty}f(x)=L$, the line $y=L$ is a {{horizontal|which direction?}} asymptote.
- If $f(x)$ grows without bound as $x$ nears a finite number $a$, the line $x=a$ is a {{vertical|which direction?}} asymptote.
- $\lim_{x\to\infty}\frac1x={{0}}$.
- $\lim_{x\to\infty}x^2=\infty$, so large inputs make $x^2$ {{larger without bound|what happens?}}.
- $\lim_{x\to\infty}e^{-x}={{0}}$.
- $\lim_{x\to\infty}e^{x}={{\infty}}$.
- $\lim_{x\to\infty}\frac{1}{x^2+1}={{0}}$.

## Polynomial anatomy
related: polynomial, degree
- A polynomial is a sum of terms $a_kx^k$ where each power $k$ is a {{whole number|what kind of number?}}.
- The largest power of $x$ in a polynomial is its {{degree|what is it called?}}.
- The graph of $p(x)=3x^5-2x+1$ is a polynomial of degree {{5}}.
- Zoomed far out, a polynomial looks like its {{leading term|which term?}}.
- A polynomial of odd degree has a chair-shaped end behaviour: its two ends head in {{opposite|same or opposite?}} directions.
- A polynomial of even degree has a U-shaped end behaviour: both ends head in the {{same|same or opposite?}} direction.
- A polynomial of degree 7 has at most {{7|how many?}} real zeros.
- In $p(x)=2(x-1)^2(x+3)$, the zero $x=1$ has multiplicity {{2|how many?}}, so the graph touches the axis there and turns back.
- In factored form $a_n(x-r_1)\cdots(x-r_n)$, the number $r_i$ is where the function equals {{0|what value?}}.
- The $y$-intercept of a polynomial is its {{constant term|which term?}}.

## In design and approximation
related: polynomial, Bézier curve, Taylor series
- The volume of a cylinder, $V=\pi r^2h$, becomes a {{polynomial|what kind of function?}} in $r$ once a surface-area limit fixes $h$ in terms of $r$.
- Designers shape smooth curves in drawing software with cubic {{Bézier curves|which curves?}}, which are polynomials steered by control points.
- Near $x=0$, $\sin x$ is well approximated by the polynomial $x-\frac{x^3}{3!}+{{\frac{x^5}{5!}}}$.
- Approximating a hard function by a polynomial works well only for inputs {{near the centre|where?}} of the approximation.
