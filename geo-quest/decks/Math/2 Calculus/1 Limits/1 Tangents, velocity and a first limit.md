---
title: Tangents, velocity and a first limit
icon: sigma
---
The two questions that start calculus (the slope of a curve at a point, and speed at an instant) and the limit that answers both. Sections 1.1 and 1.2 of CLP-1. Follows chapter 1 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Two questions, one idea
**How steep is a curve at one point?** A straight line has one slope, but a curve's steepness changes. We can only measure slope between *two* points, so we start with a **secant line** through $(a,f(a))$ and a nearby point $(a+h,f(a+h))$. Its slope is $\frac{f(a+h)-f(a)}{h}$.

**How fast is something moving at one instant?** Speed is distance over time, but an instant has no duration. So we measure the *average* velocity over a short time $h$ after time $a$, and ask what that average settles toward as $h$ shrinks.

### The limit
Both questions have the same shape: a quantity we cannot evaluate at $h=0$ (it would be $\frac00$), but which settles toward a definite number as $h$ gets closer to $0$. That number is a **limit**. The slope of the **tangent line** is the limit of the secant slopes, and the **instantaneous velocity** is the limit of the average velocities.
:::

## Slope of a curve
related: tangent, secant line
- A line that meets a curve at two points is a {{secant|which kind of line?}} line.
- The slope of the secant line through $(a,f(a))$ and $(a+h,f(a+h))$ is $\frac{f(a+h)-f(a)}{ {{h}} }$.
- As the second point slides toward the first, the secant lines approach the {{tangent line|which line?}} at the first point.
- We cannot get the tangent slope by putting $h=0$ directly, because the secant slope then becomes {{0/0|what form?}}.
- For $f(x)=x^2$ at $x=1$, the secant slope is $\frac{(1+h)^2-1}{h}=2+h$, so as $h\to0$ the tangent slope is {{2|what number?}}.
- For $f(x)=x^2$ at $x=a$, the secant slope simplifies to $2a+h$, so the tangent slope is {{2a|what expression?}}.

## Speed at one moment
related: velocity, average velocity
- Average velocity over a time interval is the change in position divided by the {{elapsed time|what quantity?}}.
- If position is $s(t)$, the average velocity from time $a$ to time $a+h$ is $\frac{s(a+h)-s(a)}{ {{h}} }$.
- Instantaneous velocity at time $a$ is the {{limit|what operation?}} of the average velocities as $h$ shrinks toward $0$.
- A ball is at height $s(t)=5t^2$ metres after $t$ seconds. Its average velocity from $t=1$ to $t=1+h$ is $10+5h$, so its instantaneous velocity at $t=1$ is {{10 m/s|what velocity?}}.
- The slope of a position–time graph at a point is the object's {{velocity|what quantity?}} at that moment.

## Settling toward a value
related: limit of a function
- $\lim_{h\to0}g(h)=L$ describes the number $g(h)$ {{approaches|what does it do?}} as $h$ gets close to $0$.
- A limit as $h\to0$ cares about values of $h$ {{near 0, but not equal to it|which inputs?}}.
- The value $\frac{\sin h}{h}$ is undefined at $h=0$, yet its limit as $h\to0$ is the number {{1|what number?}}.
- Two different questions, a tangent slope and an instantaneous velocity, are answered by the same kind of {{limit|which idea?}}.
