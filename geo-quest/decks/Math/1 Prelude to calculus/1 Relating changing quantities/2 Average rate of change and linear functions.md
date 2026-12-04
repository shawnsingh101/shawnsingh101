---
title: Average rate of change, and linear functions
icon: sigma
---
How fast a function changes on average, and the one family where that speed never changes. Sections 1.3 and 1.4 of the Prelude. Follows chapter 1 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## How fast, on average?
If a function gives $f(a)$ at one input and $f(b)$ at another, the **average rate of change** on $[a,b]$ is the rise over the run, $\frac{f(b)-f(a)}{b-a}$. It is the slope of the straight line through the two points, and in a real setting its units are *units of output per unit of input*, such as miles per hour. This single idea is where the derivative will come from.

### The one family with a constant rate
A **linear function** is one whose average rate of change is the same on every interval, so its graph is a straight line. Write it as $y=y_0+m(x-x_0)$: the **slope** $m$ is that constant rate, and $(x_0,y_0)$ is any point on the line.
:::

## Average rate of change
related: slope, secant line
- The average rate of change of $f$ on $[a,b]$ is $\frac{f(b)-f(a)}{b-a}$, which is the {{slope|what feature of a line?}} of the line through the two endpoints of the graph's piece.
- If a function has average rate of change $0.75$ on $[3,7]$, then on average each extra unit of input adds {{three quarters of a unit|how much?}} to the output.
- In an applied setting, the units of an average rate of change are {{units of output per unit of input|what units?}}, for example miles per hour.
- If the average rate of change of $f$ on $[a,b]$ is positive, then on average $f$ is {{increasing|increasing or decreasing?}} over that interval.
- A positive average rate of change on an interval does not mean $f$ rises {{at every point|what could still fail?}} inside it: it can dip along the way and still rise overall.
- For $f(x)=x^2$, the average rate of change on $[1,3]$ is {{4|what number?}}.
- An average rate of change on $[a,a+h]$ is written $\frac{f(a+h)-f(a)}{h}$, and it is the first step toward the {{derivative|which later idea?}}.

## Straight-line change
related: linear function, slope
- A function whose average rate of change is the same on every interval is a {{linear|what kind of function?}} function.
- The graph of a linear function is a {{straight line|what shape?}}.
- A linear function can be written $y=y_0+m(x-x_0)$, where $m$ is the {{slope|what is m?}} and $(x_0,y_0)$ is a point on the line.
- In the form $y=mx+b$, the number $b$ is the {{y-intercept|what point?}}.
- A line through $(2,5)$ with slope $3$ has the formula $y=5+{{3}}(x-2)$.
- If a linear model for snow depth has slope $-2$ inches per day, then each extra day changes the depth by {{-2 inches|how much?}}.
- Two points on a line, $(x_1,y_1)$ and $(x_2,y_2)$, give the slope $m={{\frac{y_2-y_1}{x_2-x_1}}}$.
- In a linear model, the slope's sign tells us whether the quantity is {{rising or falling|what does it tell?}}, and its size tells us how fast.
- A line with slope $0$ is {{horizontal|which direction?}}, so the output never changes.
