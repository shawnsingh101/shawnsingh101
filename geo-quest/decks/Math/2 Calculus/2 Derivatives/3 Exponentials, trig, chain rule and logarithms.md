---
title: Exponentials, trigonometry, the chain rule and logarithms
icon: sigma
---
Derivatives of the functions from the Prelude, and the rule for functions inside functions. Sections 2.7 to 2.10 of CLP-1. Follows chapter 2 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## The functions from the Prelude
Everything built in the Prelude now gets a derivative.

- $\frac{d}{dx}e^x=e^x$. The function equals its own slope: that is exactly why $e$ is special.
- $\frac{d}{dx}a^x=a^x\ln a$.
- $\frac{d}{dx}\sin x=\cos x$ and $\frac{d}{dx}\cos x=-\sin x$.
- $\frac{d}{dx}\tan x=\sec^2x$.
- $\frac{d}{dx}\ln x=\frac1x$.

### Functions inside functions
For a composite $f(g(x))$, the **chain rule** says $\frac{d}{dx}f(g(x))=f'(g(x))\cdot g'(x)$: differentiate the outer function, leave the inside alone, then multiply by the derivative of the inside. In Leibniz notation, $\frac{dy}{dx}=\frac{dy}{du}\cdot\frac{du}{dx}$.
:::

## Exponentials and trig
related: exponential function, trigonometric functions
- The only exponential function that equals its own derivative is $f(x)={{e^x}}$.
- The function $e^x$ is special because it is its own {{derivative|what is it equal to?}}.
- $\frac{d}{dx}a^x=a^x\cdot{{\ln a}}$.
- $\frac{d}{dx}\sin x={{\cos x}}$.
- $\frac{d}{dx}\cos x={{-\sin x}}$.
- $\frac{d}{dx}\tan x={{\sec^2x}}$.
- Differentiating $\sin x$ over and over cycles back to the start after {{4|how many?}} derivatives.
- $\frac{d}{dx}(x e^x)={{e^x+xe^x}}$, by the product rule.

## The chain rule
related: chain rule, composition of functions
- The chain rule differentiates a composition by multiplying the outer derivative by the {{inner derivative|what factor?}}.
eq: Chain rule
- In Leibniz notation, the chain rule says $\frac{dy}{dx}=\frac{dy}{du}\cdot{{\frac{du}{dx}}}$.
- For $y=(3x+1)^4$, $\frac{dy}{dx}={{12(3x+1)^3}}$.
- $\frac{d}{dx}\sin(2x)={{2\cos(2x)}}$.
- $\frac{d}{dx}e^{3x}={{3e^{3x}}}$.
- $\frac{d}{dx}\sqrt{x^2+1}={{\frac{x}{\sqrt{x^2+1}}}}$.
- When using the chain rule, a common mistake is to forget to multiply by the derivative of the {{inside|inside or outside?}} function.

## The natural logarithm
related: natural logarithm, logarithmic differentiation
- $\frac{d}{dx}\ln x={{\frac1x}}$.
- $\frac{d}{dx}\ln(x^2+1)={{\frac{2x}{x^2+1}}}$, by the chain rule.
- Since $\ln(ab)=\ln a+\ln b$, taking logarithms before differentiating turns a hard product of factors into a {{sum|what operation?}}.
- Logarithmic differentiation of $y=x^x$ starts with $\ln y=x\ln x$, giving $\frac{y'}{y}=\ln x+{{1}}$.
