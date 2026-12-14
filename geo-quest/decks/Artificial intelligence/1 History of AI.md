---
title: History of AI
era: Contemporary
---
How AI got from a 1956 summer workshop to chatbots, in eras: the first programs, two cycles of hope and disappointment, neural networks' long road back, and the transformer boom. Cards from the AI books you read are shown here too. Chapters follow Wikipedia's *History of artificial intelligence*, read December 2026; the newest years come only from that article.

:::lesson
## The story in brief

AI has gone through **cycles**: a burst of excitement and money, bold predictions, a gap between promise and result, then a "winter" of cut funding, and a quieter revival on a new foundation.

### Before computers
Greek myths had bronze robots and clockwork craftsmen built lifelike automata. The deeper root was the idea that **thought could be mechanized**: Leibniz, Hobbes and Descartes imagined reasoning as systematic as algebra, **Boole** and **Frege** turned logic into symbols, and in the 1930s **Turing**, **Gödel** and **Church** showed what any mechanical symbol-shuffler could and could not do.

### 1943–1956: formation
In 1943 **McCulloch and Pitts** described artificial neurons. In 1950 **Alan Turing** asked whether machines can think. In 1955 **Newell and Simon**'s **Logic Theorist** proved theorems from *Principia Mathematica*. In summer 1956 the **Dartmouth workshop**, where **John McCarthy** coined "artificial intelligence", started the field.

### 1956–1974: early successes
Programs solved algebra word problems, played checkers and chatted. **ARPA** gave labs money with few strings, and researchers predicted human-level AI within about 20 years. Most of the money went to **symbolic AI**, programs that manipulate explicit symbols and rules. Neural networks (Rosenblatt's perceptron) lost out after Minsky and Papert's 1969 book *Perceptrons*.

### 1974–1980: the first winter
The programs were "toys" that fell apart on real problems. The Lighthill report in Britain and DARPA's new demand for practical results cut funding. Philosophers (Dreyfus, Lucas, Searle) attacked the premises.

### 1980–1987: the expert-systems boom
**Expert systems** that encode a specialist's rules earned real money (DEC's R1 saved about $40 million a year), and Japan's **Fifth Generation** project set off a funding race.

### The 1980s turn: connectionism
Hopfield, Hinton and others revived **neural networks**; the 1986 **backpropagation** paper and the *Parallel Distributed Processing* books drew attention. Others pursued robots with bodies and probabilistic methods.

### 1987–2005: a second winter, and quiet progress
The Lisp-machine market collapsed in 1987, expert systems proved brittle, and over 300 AI companies closed by 1993. Yet algorithms from AI quietly spread through industry, and in 1997 **Deep Blue** beat the world chess champion.

### 2005–2017: data and depth
Big data and fast chips made **deep learning** work. In 2012 **AlexNet** won ImageNet with far fewer errors than the runner-up, and the big labs (DeepMind, OpenAI) formed around the dream of **artificial general intelligence** and worries about its risks.

### 2017–now: transformers and the boom
Google's 2017 **transformer** paper led to large language models; **GPT-3** (2020) and **ChatGPT** (November 2022) brought AI to the public, with huge investment, new labs, a call for a pause, and 2024 Nobel Prizes.
:::

## Before computers
related: Talos, Ramon Llull, Gottfried Wilhelm Leibniz, Ada Lovelace
- Greek myth told of a bronze giant called {{Talos|which robot?}}, and of Hephaestus's golden mechanical servants, an early picture of artificial beings.
- The Spanish philosopher {{Ramon Llull|whom?}} (1232–1315) built "logical machines" meant to combine basic truths mechanically into all possible knowledge.
- In the 17th century Leibniz, Hobbes and Descartes explored whether all rational thought could be made as systematic as {{algebra|which branch of math?}} or geometry.
- George Boole's *The Laws of Thought* (1854) and Gottlob Frege's *Begriffsschrift* (1879) gave logic its modern {{symbolic|what kind of?}} form.
- Gödel's incompleteness proof, Turing's machine and Church's lambda calculus answered David {{Hilbert|whom?}}'s challenge to formalize all mathematical reasoning, by showing there were limits to it.
- The Church–Turing thesis implied a machine shuffling symbols as simple as {{0 and 1|which symbols?}} could imitate any conceivable process of mathematical reasoning.
- Charles Babbage's calculating machine led {{Ada Lovelace|whom?}} to speculate it was "a thinking or ... reasoning machine", though she warned against exaggerated ideas of its powers.
- The most influential of the Second World War's first computers, built on Turing's and von Neumann's ideas, was the University of Pennsylvania's {{ENIAC|which computer?}}.

## The birth of AI (1943–1956)
related: Alan Turing, Warren McCulloch, Walter Pitts, Allen Newell, Herbert A. Simon, John McCarthy
- By the 1940s neurology had shown the brain was an electrical network of neurons firing in {{all-or-nothing|what kind of?}} pulses, which suggested an electronic brain might be possible.
- In 1943 Warren McCulloch and Walter Pitts described networks of idealized artificial {{neurons|what?}} that could perform simple logical functions, the first neural-network idea.
- In 1950 Alan Turing published the paper "{{Computing Machinery and Intelligence|which paper?}}", speculating about machines that think.
- William Grey Walter's turtles and the Johns Hopkins Beast, 1950s robots, were controlled entirely by {{analog circuitry|what?}}, with no computers or symbolic reasoning.
- Arthur Samuel's {{checkers|which game?}} program (1959 paper) was among the first uses of what would be called machine learning.
- In 1955 Allen Newell and Herbert Simon created the {{Logic Theorist|which program?}}, which proved 38 of the first 52 theorems of Russell and Whitehead's *Principia Mathematica*.
- The 1956 {{Dartmouth|which college?}} workshop is widely considered the birth of AI as a field.
- The term "artificial intelligence" was introduced at Dartmouth by {{John McCarthy|whom?}}, who chose it partly to escape association with Norbert Wiener's cybernetics.
- At an autumn 1956 meeting at MIT, Newell and Simon, Noam Chomsky and George Miller presented work that began the "{{cognitive|what kind of?}} revolution" linking psychology, linguistics and computer science.
- The cognitive approach let researchers treat thoughts, plans and goals as objects, which earlier paradigms such as {{behaviorism|which school?}} had forbidden as unobservable.

## Early successes (1956–1974)
related: Marvin Minsky, Joseph Weizenbaum, Terry Winograd, ARPA
- In the 1960s researchers predicted a fully intelligent machine within about {{20 years|how long?}}, and agencies like ARPA funded labs generously.
- Many early AI programs worked by {{search|what method?}}, moving step by step toward a goal as if through a maze and backtracking at dead ends.
- Newell and Simon tried to capture a general form of goal-seeking in a program called the {{General Problem Solver|which program?}}.
- The robot {{Shakey|which robot?}}, at Stanford, was controlled by the planning system STRIPS.
- Joseph Weizenbaum's {{ELIZA|which program?}} held conversations by repeating back rephrased versions of what it was told, and was the first chatbot.
- Users who were fooled into thinking ELIZA understood them showed what is now called the "{{ELIZA effect|which effect?}}".
- Marvin Minsky and Seymour Papert argued AI should study artificially simple "{{micro-worlds|what?}}", such as a world of colored blocks.
- Terry Winograd's {{SHRDLU|which program?}} could discuss and carry out operations in a blocks world in ordinary English sentences.
- In 1963 MIT received a $2.2 million grant from {{ARPA|which agency?}}, whose director J. C. R. Licklider believed in funding "people, not projects".
- The main centers of AI research in the 1960s were MIT, Carnegie Mellon, Stanford and {{Edinburgh|which university?}}.
- Frank Rosenblatt's perceptron and Bernard Widrow's ADALINE were early {{neural networks|which approach?}}, while most funding went to symbolic AI.
- Minsky and Papert's 1969 book {{*Perceptrons*|which book?}} suggested severe limits to what perceptrons could do, and neural-network funding largely stopped for about ten years.
- Rosenblatt's networks could not be trained in several layers, because researchers did not know about {{backpropagation|which algorithm?}}, which was used in other fields.

## Disappointment (1974–1980)
related: Lighthill report, Hubert Dreyfus, John Searle, DARPA
- By the early 1970s even the most impressive AI programs were in some sense "{{toys|what?}}" that could only handle trivial versions of their problems.
- The 1966 ALPAC report criticized {{machine translation|which research?}}, after which the US National Research Council ended its support.
- In Britain, the {{Lighthill|whose?}} report criticized the field and helped cut government funding.
- After the 1969 Mansfield Amendment DARPA stopped funding free-ranging basic research and directed money to projects with clear {{objectives|what?}}, such as autonomous tanks.
- John Lucas argued that Gödel's {{incompleteness|which theorem?}} theorem showed a formal system could never see the truth of certain statements, while a human could.
- The philosopher Hubert {{Dreyfus|whom?}} criticized AI, noting that people rarely solve problems by logic.
- John McCarthy's 1958 {{Advice Taker|which proposal?}} brought logic into AI research.
- At MIT, Marvin Minsky's 1975 paper proposed {{frames|which structures?}}, collections of default common-sense assumptions about a category such as "bird", that subcategories inherit.
- Historian Thomas Haigh argued in 2023 that the 1970s {{winter|what?}} did not really happen, and Nils Nilsson called the period the most "exciting" time to work in AI.

## The corporate boom (1980–1987)
related: Edward Feigenbaum, Fifth Generation Computer Systems, Cyc
- In the 1980s corporations adopted programs that answered questions in one field using rules taken from specialists, called {{expert systems|what?}}.
- Edward Feigenbaum's {{MYCIN|which program?}}, developed in 1972, diagnosed infectious blood diseases.
- Expert systems avoided the common-sense knowledge problem by staying within a small domain of {{specific knowledge|what?}}.
- A 1980 expert system named {{R1|which system?}}, built at Carnegie Mellon for Digital Equipment Corporation, was saving the company about $40 million a year by 1986.
- In 1981 Japan's Ministry of International Trade and Industry set aside $850 million for the {{Fifth Generation|which project?}} computer project, aiming for machines that could converse and translate.
- Other countries answered Japan with Britain's £350 million {{Alvey|which project?}} project and DARPA's Strategic Computing Initiative.
- The AI industry grew from a few million dollars in 1980 to {{billions|how much?}} of dollars by 1988.
- Douglas Lenat's {{Cyc|which project?}} tried to hand-write a database of all the mundane facts the average person knows.
- The 1980s lesson that intelligent behavior depends on large amounts of diverse information is sometimes called the "{{knowledge revolution|which revolution?}}".

## New directions in the 1980s
related: John Hopfield, Geoffrey Hinton, Yann LeCun, Rodney Brooks, Judea Pearl, Richard Sutton
- In 1982 {{John Hopfield|whom?}} showed a form of neural network, now called a Hopfield net, could learn and process information.
- Geoffrey Hinton proved a similar result about a device called a {{Boltzmann machine|which device?}}.
also in: Geoffrey Hinton
- The two-volume {{*Parallel Distributed Processing*|which collection?}} (1986) brought neural networks widespread attention under the name "connectionism".
- Hinton called symbols the "luminous {{aether|what?}} of AI", meaning an unworkable and misleading model of intelligence.
also in: Geoffrey Hinton
- In 1990 Yann LeCun at Bell Labs used {{convolutional|what kind of?}} neural networks to recognize handwritten digits, read on zip codes and checks, the first genuinely useful neural-network application.
- Rodney Brooks's 1990 paper "{{Elephants Don't Play Chess|which paper?}}" argued that real intelligence needs a body, and that "the world is its own best model".
- Judea Pearl's 1988 book *Probabilistic Reasoning in Intelligent Systems* brought {{probability|what branch of math?}} and decision theory into AI.
- Reinforcement learning rewards an agent for desired actions; Richard Sutton and Andrew Barto's 1988 {{temporal difference|which algorithm?}} learning algorithm rewards it when its predictions improve.
- Gerald Tesauro's 1992 program {{TD-Gammon|which program?}} learned backgammon by playing against itself with no prior knowledge, reaching the level of the best human players.

## The second winter and quiet progress (1987–2005)
related: Deep Blue, Garry Kasparov, DARPA Grand Challenge
- In 1987 the market for specialized Lisp machines collapsed because desktop computers from {{Apple and IBM|which companies?}} had become more powerful and cheaper.
- Early expert systems proved too expensive to maintain, could not learn, and were "{{brittle|what?}}", making grotesque mistakes on unusual inputs.
- By the end of 1993 over {{300|how many?}} AI companies had shut down, gone bankrupt or been acquired.
- By 1991 the goals of Japan's Fifth Generation project had not been met, and some, like carrying on a casual conversation, would take about 30 more years.
- In the 1990s many researchers called their work by other names, such as "{{informatics|what?}}", "knowledge-based systems" or "computational intelligence", partly to get funding.
- Algorithms that came from AI, such as data mining, speech recognition and {{search engines|what?}}, spread through industry without AI getting credit.
- In the 1990s the {{intelligent agent|which paradigm?}} became accepted: a system that perceives its environment and acts to maximize its chances of success.
- On May 11, 1997 {{Deep Blue|which computer?}} became the first computer to beat a reigning world chess champion, Garry Kasparov, in a match.
- Deep Blue was 10 million times faster than the {{Ferranti Mark 1|which machine?}} on which Christopher Strachey's chess program had run in 1951.
- In 2005 a Stanford robot won the {{DARPA Grand Challenge|which contest?}} by driving autonomously 131 miles along an unrehearsed desert trail.

## Bigger machines, deeper networks (2005–2017)
related: ImageNet, Fei-Fei Li, AlexNet, Watson, Geoffrey Hinton
- The 2000s success of machine learning depended on vast amounts of training {{data|what?}} and faster computers.
- Geoffrey Hinton recalled that in the 1980s and 1990s "our labeled datasets were thousands of times too small" and "our computers were millions of times too {{slow|what?}}".
also in: Geoffrey Hinton
- Fei-Fei Li developed {{ImageNet|which dataset?}}, released in 2009, a database of captioned images used as training data and a benchmark.
- In February 2011 IBM's {{Watson|which system?}} beat the two best *Jeopardy!* champions, Brad Rutter and Ken Jennings.
- In 2013 Tomáš Mikolov and colleagues at Google released {{word2vec|which tool?}}, which turned words into numbers (vectors) using large amounts of scraped text.
- In 2012 {{AlexNet|which network?}} won the ImageNet challenge with significantly fewer errors than the runner-up, a turning point for deep learning.
also in: Geoffrey Hinton, Neural networks and deep learning
- AlexNet was built by Alex Krizhevsky with Geoffrey Hinton and {{Ilya Sutskever|whom?}} at the University of Toronto.
also in: Geoffrey Hinton
- In 2012 Hinton and his students, approached by Baidu, held an auction and sold themselves to {{Google|which company?}} for $44 million.
also in: Geoffrey Hinton, Google
- After AlexNet, dozens of other approaches to {{image recognition|what task?}} were abandoned in favor of deep learning.

## Aiming for general intelligence
related: DeepMind, OpenAI, Anthropic, Nick Bostrom, Stuart Russell
- In the early 2000s Ben Goertzel and others argued for more direct research into {{artificial general intelligence|what?}}, meaning versatile, fully intelligent machines.
- DeepMind was founded in 2010 by Demis Hassabis, Shane Legg and {{Mustafa Suleyman|whom?}}, with funding from Peter Thiel and later Elon Musk.
also in: Demis Hassabis, Mustafa Suleyman, Google DeepMind's models
- Hassabis sold DeepMind to Google in 2014 on condition that it would not accept {{military|what kind of?}} contracts and would be overseen by an ethics board.
also in: Google, Demis Hassabis
- Elon Musk and Larry Page argued about AGI risk at Musk's 2015 birthday party; frustrated by his lack of influence at DeepMind, Musk founded {{OpenAI|which company?}} in 2015.
also in: Elon Musk, OpenAI's models
- Nick Bostrom's influential 2014 book {{*Superintelligence*|which book?}} argued that a machine given poorly defined goals could harm humanity while pursuing them.
- Stuart Russell's example, "you can't fetch the coffee if you're dead", illustrates {{instrumental convergence|what problem?}}: a machine may resist being switched off because that helps it reach any goal.
- Making AI pursue goals people actually want is called the {{alignment|what?}} problem.
- In 2021 Dario Amodei and other scientists left OpenAI over concerns about profits coming before safety, and formed {{Anthropic|which company?}}.
also in: Dario Amodei, Anthropic's models
- The 2016 controversy over the COMPAS system, which showed racial bias under some measures, helped bring concern about {{fairness|what?}} in AI to conferences and funding.

## Transformers and the boom (2017–now)
related: Transformer (deep learning), GPT-3, ChatGPT, Nobel Prize in Physics
- In 2017 researchers at Google Brain introduced the transformer architecture in the paper "{{Attention Is All You Need|which paper?}}".
also in: Google, The transformer
- The transformer is based on {{self-attention|what mechanism?}}, and became the basis of many large language models.
- The 2020 public release of a scaled-up large language model, {{GPT-3|which model?}} from OpenAI, began the new era and was the predecessor of ChatGPT.
also in: OpenAI's models
- Large language models are called {{foundation models|what?}}: trained on vast unlabeled data and adaptable to many downstream tasks.
- ChatGPT launched on November {{30|which day?}}, 2022, and gained over 100 million users in two months, the fastest-growing consumer software application in history.
also in: OpenAI's models, Sam Altman
- In March 2023 over 20,000 people, including Yoshua Bengio, Elon Musk and Steve Wozniak, signed an open letter calling for a {{six-month pause|what?}} on training systems more powerful than GPT-4.
- In 2023 Microsoft Research concluded GPT-4 could reasonably be viewed as an early, incomplete version of {{artificial general intelligence|what?}}.
- In 2024 OpenAI's reasoning model {{o3|which model?}} scored 87.5% on François Chollet's ARC-AGI benchmark, above the typical human score of 84%.
- Chollet said "You'll know AGI is here when the exercise of creating tasks that are easy for regular humans but hard for AI becomes simply {{impossible|what?}}."
- Total AI investment rose from $18 billion in 2014 to {{$119 billion|how much?}} in 2021, and the United States led in venture capital, startups and AI patents.
- In 2024 the {{Nobel|which prize?}} Prizes recognized AI: Hinton and Hopfield in Physics, and Hassabis and John Jumper shared the Chemistry prize for AlphaFold.
also in: Geoffrey Hinton, Demis Hassabis
- By mid-2024 investors such as Jeremy Grantham and Jeffrey Gundlach compared the AI boom with the {{dot-com|which earlier bubble?}} bubble.
- In 2025 {{China|which country?}} invested about 730 billion yuan (roughly US$100 billion) in AI and robotics for manufacturing and healthcare.
as of: December 2026
