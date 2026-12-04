---
title: The differentiation toolbox
icon: sigma
---
The rules that let us differentiate without going back to the limit each time. Sections 2.4 to 2.6 of CLP-1. Follows chapter 2 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Rules instead of limits
Computing every derivative from the limit would be slow. Instead we prove a small set of rules once and combine them:

- **Constant:** $\frac{d}{dx}c=0$.
- **Power rule:** $\frac{d}{dx}x^n=nx^{n-1}$.
- **Linearity:** $(af+bg)'=af'+bg'$.
- **Product rule:** $(fg)'=f'g+fg'$.
- **Quotient rule:** $\left(\frac fg\right)'=\frac{f'g-fg'}{g^2}$.

### Why the product rule has two terms
When both factors change, the product's change comes from each factor changing while the other holds still: the area of a rectangle with sides $f$ and $g$ grows along both edges. Multiplying the derivatives alone, $f'g'$, is a common mistake.
:::

## Basic rules
related: power rule, linearity of differentiation
- The derivative of a constant is {{zero|what value?}}.
- The power rule gives $\frac{d}{dx}x^n={{n x^{n-1}}}$.
eq: Power rule
- $\frac{d}{dx}x^5={{5x^4}}$.
- The derivative of a sum is the {{sum of the derivatives|what operation distributes?}}.
- A constant factor {{can be pulled out|what happens?}} of a derivative: $(3f)'=3f'$.
- $\frac{d}{dx}(4x^3-2x+7)={{12x^2-2}}$.
- The power rule also works for roots: $\frac{d}{dx}\sqrt{x}=\frac12 x^{ {{-1/2}} }$.
- $\frac{d}{dx}\frac1x={{-\frac{1}{x^2}}}$, using the power rule with $n=-1$.

## Products and quotients
related: product rule, quotient rule
- The product rule says $(fg)'=f'g+{{fg'}}$.
eq: Product rule
- The derivative of a product is {{not|is it?}} the product of the derivatives.
- Using the product rule, $\frac{d}{dx}(x^2\cdot x^3)=2x\cdot x^3+x^2\cdot3x^2={{5x^4}}$.
- The quotient rule says $\left(\frac fg\right)'=\frac{f'g-{{fg'}}}{g^2}$.
eq: Quotient rule
- In the quotient rule, the denominator of the result is {{g squared|what expression?}}.
- Using the quotient rule, $\frac{d}{dx}\frac{x}{x+1}={{\frac{1}{(x+1)^2}}}$.
- When one factor of a product is a constant, the product rule reduces to the rule for {{constant multiples|which simpler rule?}}.
