---
title: The derivative, defined
icon: sigma
---
The limit that gives a function's rate of change at a point, how to read it, and where it fails to exist. Sections 2.1 to 2.3 of CLP-1. Follows chapter 2 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## From limits to the derivative
The limit of the secant slope as $h\to0$ gets its own name. The **derivative** of $f$ at $a$ is

$$f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}.$$

If the limit exists, $f$ is **differentiable** at $a$. Geometrically, $f'(a)$ is the slope of the **tangent line** at $(a,f(a))$, whose equation is $y=f(a)+f'(a)(x-a)$. Physically, it is the **instantaneous rate of change** of $f$ at $a$: in units of output per unit of input.

### Notation
Newton-style: $f'(x)$. Leibniz-style: $\frac{dy}{dx}$ for $y=f(x)$, read "dee y dee x" and suggesting a tiny change in $y$ over a tiny change in $x$.

### When there is no derivative
A function is not differentiable where it is discontinuous, or at a **corner** (like $|x|$ at $0$), a **cusp**, or where the tangent line is **vertical**. Differentiable always implies continuous, but not the other way round.
:::

## The definition
related: derivative, tangent line
- The derivative of $f$ at $a$ is $f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}$, the limit of the {{secant slopes|what quantities?}}.
eq: Derivative from the limit definition
- Geometrically, $f'(a)$ is the slope of the {{tangent line|which line?}} to the graph at $x=a$.
- The tangent line to $f$ at $x=a$ has equation $y=f(a)+f'(a)({{x-a}})$.
- A function with a derivative at $a$ is called {{differentiable|what is the adjective?}} at $a$.
- For $f(x)=x^2$, the derivative is $f'(x)={{2x}}$.
- For $f(x)=3x+1$, the derivative is the constant {{3|what number?}}, its slope.
- For $f(x)=x^2$, the tangent line at $x=3$ is $y=9+{{6}}(x-3)$.
- If $f'(a)>0$, the tangent at $a$ slopes {{upward|which way?}}; if $f'(a)<0$, downward.

## Notation and meaning
related: Leibniz notation, rate of change
- If $y=f(x)$, another way to write $f'(x)$ is $\frac{ {{dy}} }{dx}$.
- The notation $\frac{dy}{dx}$ suggests a tiny change in $y$ divided by a tiny change in {{x|which variable?}}.
- The derivative is the {{instantaneous|average or instantaneous?}} rate of change of $f$.
- In a real setting, the units of $f'$ are {{units of output per unit of input|what units?}}.
- If $s(t)$ is position in metres and $t$ is in seconds, then $s'(t)$ is velocity in {{metres per second|what units?}}.
- If a function gives the cost of making $q$ items, its derivative with respect to $q$ is called the {{marginal cost|what quantity?}}.

## Where there is no derivative
related: differentiable function, continuous function
- Every differentiable function is also {{continuous|what property?}}.
- A continuous function need {{not|does it have to be?}} be differentiable: $|x|$ has a corner at $0$.
- $f(x)=|x|$ has no derivative at $x=0$ because the slopes from the left and right are $-1$ and {{1|what number?}}.
- A function is not differentiable at a point where its tangent line is {{vertical|which direction?}}, such as $\sqrt[3]{x}$ at $0$.
- A function is not differentiable at a point where it has a {{discontinuity|what feature?}}.
- A sharp point on a graph where the slope changes abruptly is a {{corner|what is it called?}} (or a cusp), and there the derivative does not exist.
