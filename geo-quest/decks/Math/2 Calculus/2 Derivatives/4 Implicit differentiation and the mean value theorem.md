---
title: Implicit differentiation and the mean value theorem
icon: sigma
---
Differentiating curves that are not written as $y=f(x)$, derivatives of inverse trigonometric functions, the mean value theorem and higher derivatives. Sections 2.11 to 2.14 of CLP-1. Follows chapter 2 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## When $y$ is hidden
Some curves, like the circle $x^2+y^2=1$, are not written as $y=f(x)$. **Implicit differentiation** treats $y$ as an unknown function of $x$, differentiates both sides, uses the chain rule whenever $y$ appears (so $\frac{d}{dx}y^2=2y\frac{dy}{dx}$), and solves for $\frac{dy}{dx}$. For the circle, $2x+2y\frac{dy}{dx}=0$, so $\frac{dy}{dx}=-\frac xy$.

### Inverse trigonometric derivatives
Differentiating $y=\arcsin x$ implicitly gives $\frac{d}{dx}\arcsin x=\frac1{\sqrt{1-x^2}}$, and in the same way $\frac{d}{dx}\arctan x=\frac1{1+x^2}$.

### The mean value theorem
If $f$ is continuous on $[a,b]$ and differentiable on $(a,b)$, some point $c$ in between has $f'(c)=\frac{f(b)-f(a)}{b-a}$: at some moment, the instantaneous rate equals the average rate. Differentiating the derivative gives the **second derivative** $f''$, the rate of change of the slope. If $s$ is position, then $s''$ is acceleration.
:::

## Implicit differentiation
related: implicit function, implicit differentiation
- When $y$ is hidden inside an equation like $x^2+y^2=1$, we treat $y$ as an unknown {{function of x|what is y?}} and differentiate both sides.
- By the chain rule, $\frac{d}{dx}y^2={{2y\,\frac{dy}{dx}}}$.
- For the circle $x^2+y^2=1$, implicit differentiation gives $\frac{dy}{dx}={{-\frac{x}{y}}}$.
- At the point $(0,1)$ on the unit circle, the tangent line has slope {{0|what number?}} and is horizontal.
- After differentiating implicitly, the last step is to solve the equation for {{dy/dx|what quantity?}}.
- For $xy=1$, differentiating gives $y+x\frac{dy}{dx}=0$, so $\frac{dy}{dx}={{-\frac yx}}$.

## Inverse trigonometric functions
related: inverse trigonometric functions
- $\frac{d}{dx}\arcsin x={{\frac{1}{\sqrt{1-x^2}}}}$.
- $\frac{d}{dx}\arctan x={{\frac{1}{1+x^2}}}$.
- $\frac{d}{dx}\arccos x=-\frac{1}{\sqrt{1-x^2}}$, the {{negative|what sign?}} of the arcsine's derivative.
- The derivative of an inverse function can be found by differentiating $f(f^{-1}(x))=x$ with the {{chain rule|which rule?}}.

## The mean value theorem
related: mean value theorem, Rolle's theorem
- The mean value theorem applies to a function continuous on $[a,b]$ and {{differentiable|what property?}} on $(a,b)$.
- It guarantees a point $c$ in $(a,b)$ where $f'(c)=\frac{f(b)-f(a)}{ {{b-a}} }$.
- In words, at some moment the {{instantaneous|average or instantaneous?}} rate of change equals the average rate over the whole interval.
- A car averages 60 mph over a trip. By the mean value theorem, at some moment its speed equalled that {{average|what quantity?}}.
- Rolle's theorem is the special case $f(a)=f(b)$, where the guaranteed point has $f'(c)={{0}}$.
- If $f'(x)=0$ for every $x$ in an interval, the mean value theorem shows $f$ is {{constant|what kind of function?}} on that interval.

## Higher derivatives
related: second derivative, acceleration
- The derivative of the derivative, $f''$, is the {{second derivative|what is it called?}}.
- If $s(t)$ is position, then $s''(t)$ is {{acceleration|what quantity?}}.
- The second derivative measures how fast the {{slope|what quantity?}} is changing.
- $\frac{d^2}{dx^2}x^4={{12x^2}}$.
- $\frac{d^2}{dx^2}\sin x={{-\sin x}}$.
- The third derivative of position, the rate of change of acceleration, is called {{jerk|what is it called?}}.
