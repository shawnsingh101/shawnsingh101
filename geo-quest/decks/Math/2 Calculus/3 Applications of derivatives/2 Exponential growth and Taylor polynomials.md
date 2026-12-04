---
title: Exponential growth and Taylor polynomials
icon: sigma
---
Change proportional to size, and approximating a hard function with a polynomial built from its derivatives. Sections 3.3 and 3.4 of CLP-1. Follows chapter 3 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-NC-SA 4.0 too.

:::lesson
## Growth proportional to size
When a quantity's rate of change is proportional to its size, $\frac{dy}{dt}=ky$, the solution is $y(t)=y_0e^{kt}$. If $k>0$ it is **growth** and if $k<0$ it is **decay**. The **half-life** (time to halve) is $\frac{\ln2}{|k|}$.

### Approximating with polynomials
Near a point $a$, a function looks like its tangent line: $f(x)\approx f(a)+f'(a)(x-a)$. Adding more terms, each built from a higher derivative, gives the **Taylor polynomial**
$$T_n(x)=f(a)+f'(a)(x-a)+\frac{f''(a)}{2!}(x-a)^2+\cdots+\frac{f^{(n)}(a)}{n!}(x-a)^n,$$
a polynomial that matches $f$ and its first $n$ derivatives at $a$. Taylor polynomials are a precise form of the idea from the Prelude that $\sin x\approx x-\frac{x^3}{3!}+\cdots$.
:::

## Change proportional to size
related: exponential growth, half-life
- If $\frac{dy}{dt}=ky$, the rate of change of $y$ is proportional to {{its size|what quantity?}}.
- The solution of $\frac{dy}{dt}=ky$ with starting value $y_0$ is $y(t)=y_0{{e^{kt}}}$.
eq: Exponential growth and decay
- A negative value of $k$ describes {{decay|growth or decay?}}.
- The half-life of a decaying quantity with rate constant $k<0$ is $\ln 2$ divided by {{the absolute value of k|what quantity?}}.
- The time needed for a growing quantity to double is $\frac{\ln2}{k}$, which does {{not depend on|does it depend on?}} the starting amount.
- Radioactive decay, cooling toward room temperature and a population in unlimited resources all follow {{exponential|what kind of?}} laws.
- A sample with half-life 10 years has a quarter of its original amount after {{20|how many years?}} years.

## Linear approximation
related: linear approximation, tangent line
- Near $x=a$, a differentiable function is approximated by $f(a)+f'(a)(x-a)$, the equation of its {{tangent line|which line?}}.
- Linear approximation works best for inputs {{close to $a$|where?}}.
- For $f(x)=\sqrt{x}$ near $x=4$, the approximation is $2+\frac14(x-4)$, so $\sqrt{4.4}\approx{{2.1}}$.
- For small $x$, $e^x\approx 1+{{x}}$.
- For small $x$, $\sin x\approx{{x}}$.

## Taylor polynomials
related: Taylor series, Taylor's theorem
- The degree-$n$ Taylor polynomial of $f$ at $a$ matches $f$ and its first $n$ {{derivatives|what quantities?}} at $a$.
- The coefficient of $(x-a)^k$ in a Taylor polynomial is $\frac{f^{(k)}(a)}{ {{k!}} }$.
eq: Taylor polynomial
- The degree-2 Taylor polynomial of $e^x$ at $0$ is $1+x+{{\frac{x^2}{2}}}$.
- The Taylor polynomial of $\sin x$ at $0$ has only {{odd|odd or even?}} powers of $x$.
- The Taylor polynomial of $\cos x$ at $0$ begins $1-\frac{x^2}{2}+{{\frac{x^4}{24}}}$.
- The difference between a function and its Taylor polynomial is called the {{error|what quantity?}} of the approximation, and it shrinks as we move toward the centre.
- Adding more terms to a Taylor polynomial generally {{improves|improves or worsens?}} the approximation near the centre.
