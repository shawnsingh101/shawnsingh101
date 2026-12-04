---
title: The limit of a function, and limit laws
icon: sigma
---
What a limit means, one-sided limits, and the rules for calculating limits without a graph. Sections 1.3 and 1.4 of CLP-1. Follows chapter 1 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## What a limit says
$\lim_{x\to a}f(x)=L$ means: we can make $f(x)$ as close as we like to $L$ by taking $x$ close enough to $a$, **but not equal to** $a$. The function's value *at* $a$ is irrelevant; it may even be undefined.

### From the left and the right
The **left limit** $\lim_{x\to a^-}f(x)$ uses only $x<a$; the **right limit** $\lim_{x\to a^+}f(x)$ uses only $x>a$. The two-sided limit exists exactly when both exist and are equal.

### Computing limits
Instead of graphing, we use **limit laws**: limits of sums, differences, constant multiples, products and quotients are the sums, differences and so on of the limits, as long as each limit exists and (for a quotient) the bottom's limit is not $0$. For $\frac00$ forms, we rewrite the expression (factor and cancel, or multiply by a conjugate) until the trouble disappears.
:::

## Meaning of a limit
related: limit of a function, one-sided limit
- $\lim_{x\to a}f(x)=L$ means we can make $f(x)$ as close to $L$ as we like by taking $x$ close enough to $a$ but {{not equal to a|what restriction?}}.
- The value of $f(a)$ itself {{does not matter|does it matter?}} for the limit of $f$ as $x\to a$.
- $\lim_{x\to a^-}f(x)$ is the {{left|which side?}}-hand limit, using only inputs below $a$.
- $\lim_{x\to a^+}f(x)$ is the {{right|which side?}}-hand limit, using only inputs above $a$.
- The two-sided limit at $a$ exists exactly when the left and right limits both exist and are {{equal|what relation?}}.
- If the left limit at $a$ is $1$ and the right limit is $2$, the two-sided limit {{does not exist|does it exist?}}.
- For $f(x)=\frac{|x|}{x}$, the left limit at $0$ is $-1$ and the right limit is {{1|what number?}}.
- If $f(x)$ grows without bound as $x\to a$, we write $\lim_{x\to a}f(x)=\infty$, and say the limit {{does not exist as a number|what do we say?}}.

## Limit laws
related: limit laws, squeeze theorem
- If the limits of $f$ and $g$ at $a$ both exist, the limit of their sum is the sum of {{the two limits|what is added?}}.
- The limit of a constant times a function is the constant times the {{limit of the function|what?}}.
- The limit of a product is the product of the {{limits|what?}}, when both exist.
- The limit of a quotient $\frac fg$ is the quotient of the limits, provided the limit of $g$ is {{not zero|what restriction?}}.
- For a polynomial $p$, $\lim_{x\to a}p(x)={{p(a)}}$.
- $\lim_{x\to3}(x^2+1)={{10}}$.
- For $\frac{x^2-1}{x-1}$ as $x\to1$, direct substitution gives $\frac00$, but cancelling $x-1$ leaves $x+1$ and the limit is {{2|what number?}}.
- $\lim_{x\to0}\frac{\sqrt{x+4}-2}{x}$ is a $\frac00$ form; multiplying top and bottom by the {{conjugate|what expression?}} $\sqrt{x+4}+2$ gives the limit $\frac14$.
- A form like $\frac00$ is called {{indeterminate|what kind of form?}}, because the limit could be anything and must be worked out.
- The squeeze theorem says that if $g(x)\le f(x)\le h(x)$ near $a$ and $g$ and $h$ share the same limit $L$ at $a$, then $f$ also has limit {{L|what value?}}.
- $\lim_{x\to0}\frac{\sin x}{x}={{1}}$, found with the squeeze theorem.
- $\lim_{x\to0}x\sin\frac1x={{0}}$, because $|x\sin\frac1x|\le|x|$.
