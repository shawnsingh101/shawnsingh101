---
title: Antiderivatives and the integral
icon: sigma
---
Undoing a derivative, adding up many small pieces, and the theorem that joins the two. Section 4.1 of CLP-1, with the integral's idea and the fundamental theorem of calculus. Antiderivatives follow chapter 4 of [CLP-1 Differential Calculus](https://personal.math.ubc.ca/~CLP/CLP1/) by Joel Feldman, Andrew Rechnitzer and Elyse Yeager (UBC), licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); the integral cards are also informed by the Wikipedia articles [Integral](https://en.wikipedia.org/wiki/Integral) and [Fundamental theorem of calculus](https://en.wikipedia.org/wiki/Fundamental_theorem_of_calculus) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). Card wording and examples are new. This deck is licensed CC BY-NC-SA 4.0.

:::lesson
## Running the derivative backward
An **antiderivative** of $f$ is a function $F$ with $F'=f$. If $F$ is one antiderivative, so is $F+C$ for any constant $C$, because constants vanish when differentiated; the whole family is the **indefinite integral** $\int f(x)\,dx=F(x)+C$. For example, $\int x^n\,dx=\frac{x^{n+1}}{n+1}+C$ for $n\ne-1$.

### Adding up small pieces
The **definite integral** $\int_a^b f(x)\,dx$ is the limit of **Riemann sums**: cut $[a,b]$ into thin strips, multiply each strip's width by the height of $f$ there, and add. It measures *signed area*: area above the $x$-axis counts positive, below counts negative. More generally it accumulates a rate over time: integrating velocity gives displacement.

### The bridge
The **fundamental theorem of calculus** joins the two ideas: if $F'=f$, then $\int_a^b f(x)\,dx=F(b)-F(a)$. Differentiation and integration undo each other.
:::

## Running backward
related: antiderivative, indefinite integral
- An antiderivative of $f$ is a function whose {{derivative|what operation?}} is $f$.
- If $F$ is an antiderivative of $f$, so is $F+C$ for any constant $C$, because the derivative of a constant is {{zero|what value?}}.
- An indefinite integral describes a family of {{antiderivatives|what functions?}} and includes an arbitrary constant.
- The power rule for integration is $\int x^n\,dx=\frac{x^{n+1}}{n+1}+{{C|what term?}}$ for $n\ne-1$.
eq: Power rule for integration
- The power rule for integration fails for $n=-1$, where the antiderivative of $\frac1x$ is {{the natural log of the absolute value of x|what function?}}.
- $\int \cos x\,dx={{\sin x+C}}$.
- $\int e^x\,dx={{e^x+C}}$.
- $\int 3x^2\,dx={{x^3+C}}$.
- To check an antiderivative, {{differentiate it|what do we do?}} and see whether we get the original function.

## Adding up small pieces
related: Riemann sum, definite integral
- The Riemann-sum idea approximates an area or accumulation by adding many thin {{rectangles|what simple regions?}}.
- A definite integral accumulates signed contributions across an {{interval|what domain?}}.
- The integral $\int_a^b f(x)\,dx$ is signed: portions where $f(x)<0$ contribute {{negative area|what sign?}}.
- As the strips of a Riemann sum get thinner, the sum approaches the {{definite integral|what quantity?}}.
- For a constant $f(x)=c$, $\int_a^b c\,dx={{c(b-a)}}$, the area of a rectangle.
- If $v(t)$ is velocity, then $\int_a^b v(t)\,dt$ is the {{displacement|what quantity?}} from time $a$ to time $b$.
- Total distance is found by integrating the speed $|v(t)|$; displacement instead integrates the signed {{velocity|what quantity?}}.

## The fundamental theorem
related: fundamental theorem of calculus
- The fundamental theorem of calculus connects differentiation and {{integration|which operation?}}.
eq: Fundamental theorem of calculus
- If $F'(x)=f(x)$, then $\int_a^b f(x)\,dx={{F(b)-F(a)}}$.
eq: Definite integral from an antiderivative
- $\int_0^2 3x^2\,dx={{8}}$, since an antiderivative is $x^3$.
- $\int_0^\pi\sin x\,dx={{2}}$.
- If $x(t)$ is position, displacement from $t=a$ to $t=b$ is $\int_a^b v(t)\,dt=x(b)-x(a)$, which is the {{change in position|what quantity?}}.
eq: Displacement from velocity
- If $G(x)=\int_1^x(t^2+1)\,dt$, then $G'(x)={{x^2+1}}$.
- Integrating a rate of change over an interval gives the {{net amount|what quantity?}} the original quantity has gained or lost over it.
