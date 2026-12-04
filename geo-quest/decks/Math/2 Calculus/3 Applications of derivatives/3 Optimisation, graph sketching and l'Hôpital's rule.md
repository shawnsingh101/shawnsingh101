---
title: Optimisation, graph sketching and l'Hôpital's rule
icon: sigma
---
Finding the best value, drawing a graph from its derivatives, and using derivatives to settle $\frac00$ limits. Sections 3.5 to 3.7 of CLP-1. Follows chapter 3 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Finding the best
A function can only have a maximum or minimum inside an interval where the derivative is $0$ or undefined: these are **critical points**. On a closed interval $[a,b]$, a continuous function always has a largest and smallest value (the **extreme value theorem**); to find them, compare $f$ at the critical points and at the two endpoints. The **second derivative test** classifies a critical point $c$ with $f'(c)=0$: if $f''(c)>0$ it is a minimum, and if $f''(c)<0$ it is a maximum.

### Reading a graph from derivatives
$f'>0$ means increasing and $f'<0$ means decreasing. $f''>0$ means **concave up** and $f''<0$ means **concave down**; a point where concavity changes is an **inflection point**. To sketch: find the domain, intercepts and asymptotes, then the intervals of increase and decrease and of concavity.

### L'Hôpital's rule
If $\frac{f(x)}{g(x)}$ has the form $\frac00$ or $\frac\infty\infty$ at $a$, then $\lim\frac fg=\lim\frac{f'}{g'}$, provided the second limit exists.
:::

## Optimisation
related: optimization, critical point
- A point where $f'(x)=0$ or $f'(x)$ is undefined is a {{critical point|what is it called?}} of $f$.
- On a closed interval $[a,b]$, a continuous function always has a largest and a smallest value, by the {{extreme value theorem|which theorem?}}.
- To find the maximum of a continuous function on $[a,b]$, we compare its values at the critical points and at the {{endpoints|what other inputs?}}.
- If $f'(c)=0$ and $f''(c)>0$, then $f$ has a local {{minimum|minimum or maximum?}} at $c$.
- If $f'(c)=0$ and $f''(c)<0$, then $f$ has a local {{maximum|minimum or maximum?}} at $c$.
- If $f'$ changes from positive to negative at $c$, then $f$ has a local {{maximum|minimum or maximum?}} at $c$.
- For $f(x)=x^2-4x+1$, the critical point is $x={{2}}$ and it is a minimum.
- Among rectangles with perimeter 20, the one with the largest area is a {{square|which shape?}}, with side 5.
- In an optimisation problem, we write the quantity to optimise as a function of {{one variable|how many?}}, using the constraint, and then find its critical points.

## Sketching graphs
related: concavity, inflection point
- If $f'(x)>0$ on an interval, then $f$ is {{increasing|increasing or decreasing?}} there.
- If $f''(x)>0$ on an interval, the graph of $f$ is concave {{up|up or down?}} there.
- A point where the graph changes concavity is an {{inflection point|what is it called?}}.
- At an inflection point, the second derivative is zero or {{undefined|what else?}}.
- For $f(x)=x^3$, there is an inflection point at $x={{0}}$.
- A critical point with $f'=0$ is not necessarily a maximum or minimum: $x^3$ has $f'(0)=0$ but no {{extremum|what feature?}}.
- When sketching a graph, we usually find the intercepts, the asymptotes, then the intervals where $f'$ and $f''$ are {{positive and negative|what do we find?}}.

## L'Hôpital's rule
related: L'Hôpital's rule, indeterminate form
- L'Hôpital's rule applies to quotients of the form $\frac00$ or {{∞/∞|what other form?}}.
- It says $\lim\frac{f(x)}{g(x)}=\lim\frac{f'(x)}{g'(x)}$, so we {{differentiate top and bottom separately|what do we do?}}.
eq: L'Hôpital's rule
- L'Hôpital's rule is different from the quotient rule: it differentiates top and bottom {{separately|how?}}, and does not combine them.
- $\lim_{x\to0}\frac{e^x-1}{x}={{1}}$, by l'Hôpital's rule.
- $\lim_{x\to\infty}\frac{x}{e^x}={{0}}$, because the exponential grows faster than any power.
- Other indeterminate forms such as $0\cdot\infty$ and $\infty-\infty$ must first be rewritten as a {{quotient|what form?}} before l'Hôpital's rule applies.
