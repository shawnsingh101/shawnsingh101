---
title: Composite and inverse functions
icon: sigma
---
Chaining functions together, and undoing them. Sections 1.6 and 1.7 of the Prelude. Follows chapter 1 of [Active Calculus: Prelude to Calculus](https://activecalculus.org/prelude/) by Matthew Boelkins, licensed [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Card wording and examples are new; the book sets the order and the ideas. This deck is licensed CC BY-SA 4.0 too.

:::lesson
## One function after another
The **composition** $f\circ g$ means $(f\circ g)(x)=f(g(x))$: apply the **inner** function $g$ first, then the **outer** function $f$ to its output. It only works when every output of $g$ is an allowed input of $f$. This matters for calculus, because the average rate of change $\frac{f(a+h)-f(a)}{h}$ already contains the composite $f(a+h)$.

### Undoing a function
An **inverse function** $f^{-1}$ reverses $f$: $f^{-1}(f(a))=a$ and $f(f^{-1}(b))=b$. A function has an inverse only if no output comes from two different inputs, which a graph shows with the **horizontal line test**. The graph of the inverse is the reflection of the graph of $f$ across the line $y=x$.
:::

## Chaining functions
related: function composition
- The composite $(f\circ g)(x)$ means $f({{g(x)}})$.
- In $f(g(x))$, the function applied first is the {{inner|inner or outer?}} function $g$.
- If $f(x)=x^2$ and $g(x)=3x$, then $f(g(x))={{9x^2}}$.
- With $f(x)=x^2$ and $g(x)=3x$, we get $g(f(x))=3x^2$, so composition is {{not commutative|what is true of the order?}}: $f(g(x))\ne g(f(x))$ in general.
- A composite $f(g(x))$ is only defined when the outputs of $g$ are {{allowed inputs of f|what must hold?}}.
- The domain of $f\circ g$ comes from the {{inner|inner or outer?}} function, and its codomain from the outer one.
- The term $f(a+h)$ inside an average rate of change is a {{composite|what kind of expression?}}: $f$ applied to the output of $a+h$.
- To take apart $\sqrt{x^2+1}$, the inner function is $x^2+1$ and the outer function is {{the square root|which function?}}.

## Inverse functions
related: inverse function, horizontal line test
- An inverse function $f^{-1}$ satisfies $f^{-1}(f(a))={{a}}$ for every $a$ in the domain of $f$.
- The notation $f^{-1}(x)$ does {{not|does it mean 1/f(x)?}} mean $\frac1{f(x)}$; it names the inverse function.
- A function has an inverse only if its graph passes the {{horizontal line test|which test?}}.
- The graph of $f^{-1}$ is the graph of $f$ reflected across the line {{y = x|which line?}}.
- If $f$ sends $3$ to $10$, then $f^{-1}$ sends $10$ to {{3|which number?}}.
- To find the inverse of $y=f(x)$ by formula, solve the equation for {{the input|what do you solve for?}} in terms of the output.
- For $f(x)=2x+6$, the inverse is $f^{-1}(x)={{\frac{x-6}{2}}}$.
- The function $x^2$ on all real numbers has no inverse, but it does once we restrict its domain to {{x ≥ 0|what restriction?}}.
- The domain of $f^{-1}$ is the {{range|domain or range?}} of $f$.
