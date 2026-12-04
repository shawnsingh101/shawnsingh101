# Equations: Calculus

Original equation definitions and examples for the Calculus decks. Each deck's introduction names its source and license
(the Calculus decks follow CLP-1, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/); the Prelude decks follow
Active Calculus, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).

## Derivative from the limit definition
f'(x) = \lim_{h\to0}\frac{f(x+h)-f(x)}{h}
- f | function of x
- h | change in the input
- f'(x) | instantaneous rate of change at x
example: For $f(x)=x^2$, $f'(x)=\lim_{h\to0}\frac{(x+h)^2-x^2}{h}=\lim_{h\to0}(2x+h)=2x$.

## Power rule
\frac{d}{dx}x^n = nx^{n-1}
- x | independent variable
- n | constant exponent
example: $\frac{d}{dx}x^5=5x^4$.

## Chain rule
\frac{d}{dx}f(g(x)) = f'(g(x))g'(x)
- f | outer function
- g | inner function of x
- f'(g(x)) | derivative of the outer function, evaluated at the inner function
- g'(x) | derivative of the inner function
example: For $y=(3x+1)^4$, $dy/dx=4(3x+1)^3(3)=12(3x+1)^3$.

## Power rule for integration
\int x^n\,dx = \frac{x^{n+1}}{n+1}+C,\qquad n\ne-1
- x | integration variable
- n | constant exponent other than -1
- C | arbitrary constant of integration
example: $\int x^3\,dx=x^4/4+C$.

## Definite integral from an antiderivative
\int_a^b f(x)\,dx = F(b)-F(a),\qquad F'(x)=f(x)
- f | integrand
- F | any antiderivative of f
- a,b | lower and upper bounds
example: $\int_0^2 3x^2\,dx=[x^3]_0^2=8$.

## Fundamental theorem of calculus
\frac{d}{dx}\int_a^x f(t)\,dt = f(x)
- f | continuous integrand
- a | fixed lower bound
- x | variable upper bound and differentiation variable
- t | dummy integration variable
example: If $G(x)=\int_1^x (t^2+1)\,dt$, then $G'(x)=x^2+1$.

## Displacement from velocity
\Delta x = \int_a^b v(t)\,dt = x(b)-x(a)
- v(t) | velocity as a function of time
- a,b | initial and final times
- x(a),x(b) | initial and final positions
- \Delta x | signed displacement
example: At constant $v=3\ \mathrm{m/s}$ for 4 s, $\Delta x=\int_0^4 3\,dt=12\ \mathrm{m}$.

## Average rate of change
AV_{[a,b]} = \frac{f(b)-f(a)}{b-a}
- f | function of x
- a,b | endpoints of the interval
- AV | change in output per unit of input, on average
example: For $f(x)=x^2$ on $[1,3]$, $\frac{9-1}{3-1}=4$.

## Product rule
(fg)' = f'g + fg'
- f,g | two differentiable functions of x
- f',g' | their derivatives
example: $\frac{d}{dx}(x^2\cdot x^3)=2x\cdot x^3+x^2\cdot3x^2=5x^4$.

## Quotient rule
\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}
- f | numerator function
- g | denominator function, not zero
- f',g' | their derivatives
example: $\frac{d}{dx}\frac{x}{x+1}=\frac{1\cdot(x+1)-x\cdot1}{(x+1)^2}=\frac{1}{(x+1)^2}$.

## Exponential growth and decay
y(t) = y_0e^{kt}
- y_0 | starting amount
- k | rate constant (positive for growth, negative for decay)
- t | time
- y(t) | amount at time t
example: Starting at 100 with $k=0.1$ per hour, after 10 hours $y=100e\approx272$.

## Taylor polynomial
T_n(x) = \sum_{k=0}^{n}\frac{f^{(k)}(a)}{k!}(x-a)^k
- f | function being approximated
- a | centre of the approximation
- n | degree
- f^{(k)}(a) | k-th derivative at a
example: Around $a=0$, $e^x\approx1+x+\frac{x^2}{2}$, so $e^{0.1}\approx1.105$.

## L'Hôpital's rule
\lim_{x\to a}\frac{f(x)}{g(x)} = \lim_{x\to a}\frac{f'(x)}{g'(x)}
- f,g | differentiable functions that both approach 0 (or both approach infinity)
- a | the point approached
example: $\lim_{x\to0}\frac{\sin x}{x}=\lim_{x\to0}\frac{\cos x}{1}=1$.
