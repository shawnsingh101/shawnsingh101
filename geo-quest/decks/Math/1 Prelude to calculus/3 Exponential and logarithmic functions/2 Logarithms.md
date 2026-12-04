---
title: Logarithms
icon: sigma
---
The question "what power?", its rules, and how it solves equations with unknown exponents. Sections 3.4 and 3.5 of the Prelude. Follows chapter 3 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## The power you need
A **logarithm** answers one question: *to what power must I raise the base to get this number?* Since $10^3=1000$, we write $\log_{10}(1000)=3$. The logarithm is the **inverse** of the exponential: $\log_b(b^t)=t$ and $b^{\log_b y}=y$. The **natural logarithm** $\ln$ uses base $e$.

### Turning products into sums
Exponent rules turn into log rules: $\ln(ab)=\ln a+\ln b$, $\ln(a/b)=\ln a-\ln b$, and $\ln(a^t)=t\ln a$. These let us pull an unknown out of an exponent and solve for it.
:::

## What a logarithm is
related: logarithm, natural logarithm
- $\log_{10}(y)$ is the {{power of 10|what is it?}} that gives $y$.
- $\log_{10}(1000)={{3}}$, because $10^3=1000$.
- The function $\log_{10}(y)$ is the {{inverse|which kind of function?}} of the function $10^t$.
- The natural logarithm $\ln(y)$ is the logarithm with base {{e|which base?}}.
- $\ln(e)={{1}}$ and $\ln(1)=0$.
- The domain of $\ln$ is all {{positive|which numbers?}} real numbers, because no power of $e$ is zero or negative.
- The graph of $\ln$ is always increasing, passes through $(1,0)$, and is concave {{down|up or down?}}.
- To solve $e^{3t-4}=4$, take $\ln$ of both sides to get $3t-4={{\ln 4}}$.
- For any base $b$, $\log_b(b^t)={{t}}$.

## Log rules
related: logarithm, laws of exponents
- The exponent rule $a^m\cdot a^n=a^{m+n}$ becomes the log rule $\ln(ab)=\ln a+{{\ln b}}$.
- $\ln\!\left(\frac ab\right)=\ln a - {{\ln b}}$.
- $\ln(a^t)={{t\ln a}}$, which lets us bring an exponent down.
- A log of a product is a {{sum|sum or product?}} of logs; a log of a power is a product of the exponent and the log.
- $\ln(1/a)={{-\ln a}}$, because $\ln 1=0$.
- A false rule: $\ln(a+b)$ is {{not equal|what is true?}} to $\ln a+\ln b$ in general.
- To find how long a quantity growing by factor $b$ per step takes to reach $M$ times its start, solve $b^t=M$ with $t={{\frac{\ln M}{\ln b}}}$.
- Doubling time for growth $e^{kt}$ is $t={{\frac{\ln 2}{k}}}$.
