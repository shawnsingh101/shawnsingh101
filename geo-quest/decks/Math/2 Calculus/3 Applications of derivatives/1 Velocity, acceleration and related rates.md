---
title: Velocity, acceleration and related rates
icon: sigma
---
Using derivatives to describe motion, and finding one rate from another. Sections 3.1 and 3.2 of CLP-1. Follows chapter 3 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Motion
If $s(t)$ is an object's position along a line, then **velocity** is $v(t)=s'(t)$ and **acceleration** is $a(t)=v'(t)=s''(t)$. Velocity has a sign (direction); **speed** is its size $|v|$. An object speeds up when velocity and acceleration have the same sign, and slows down when they have opposite signs.

### Related rates
Often two changing quantities are linked by an equation, such as the radius and volume of a sphere. Differentiate the equation *with respect to time* (using the chain rule), and the link becomes a relationship between their rates. The usual steps: draw and name the quantities, write the equation that links them, differentiate with respect to $t$, substitute the known values, solve for the unknown rate.
:::

## Describing motion
related: velocity, acceleration, speed
- If $s(t)$ is position, velocity is its {{derivative|what operation?}}.
- Acceleration is the derivative of {{velocity|which quantity?}}, and so the second derivative of position.
- Speed is the {{absolute value|what function?}} of velocity.
- An object is momentarily at rest when its velocity equals {{zero|what value?}}.
- If $s(t)=t^3-6t^2$, the velocity is $v(t)=3t^2-12t$, so the object is at rest at $t=0$ and at $t={{4}}$.
- An object speeds up when its velocity and acceleration have the {{same sign|what relation?}}.
- An object whose velocity is $-3$ m/s and acceleration is $+2$ m/s² is {{slowing down|speeding up or slowing down?}}.
- For a ball with height $h(t)=20t-5t^2$, the velocity is zero at the top of its flight, which happens at $t={{2}}$ seconds.
- The slope of a velocity–time graph at a point is the {{acceleration|what quantity?}} at that moment.

## Related rates
related: related rates, chain rule
- In a related-rates problem, two quantities linked by an equation are both changing with {{time|what variable?}}.
- To relate the rates, differentiate the linking equation with respect to {{time|what variable?}}, using the chain rule.
- For a sphere, $V=\frac43\pi r^3$, so $\frac{dV}{dt}={{4\pi r^2\frac{dr}{dt}}}$.
- A balloon's radius grows at 2 cm/s when $r=10$ cm. Then $\frac{dV}{dt}=4\pi(100)(2)={{800\pi}}$ cm³/s.
- A 5 m ladder slides down a wall: with $x^2+y^2=25$, differentiating gives $x\frac{dx}{dt}+y\frac{dy}{dt}={{0}}$.
- When setting up a related-rates problem, we should substitute the {{numerical values|what do we plug in?}} only after differentiating, not before.
- A rate of change that is decreasing, such as a falling water level, has a {{negative|what sign?}} derivative.
- The usual first step in a related-rates problem is to {{draw a diagram|what do we do?}} and name the quantities.
