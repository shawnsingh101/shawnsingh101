// The Philosophy skill tree: who answered whom. A thinker is one node, however many decks he or she has (Aristotle's five
// Ideas decks and his Life deck all light up one face). Each node names its main teacher or target (`from`); the tree is
// drawn from that, top to bottom, with time running down. A few extra dotted lines (`also`) show a second influence.
// DRAFT: the links are a first pass for the prototype, to be checked and argued with. A Philosophy deck whose thinker is
// not listed here still shows, hanging off the top ("More thinkers"), so a new deck never goes missing.

export interface Branch { id: string; name: string; color: string }
export const BRANCHES: Branch[] = [
  { id: 'nature', name: 'Nature and change', color: '#c98a2e' },
  { id: 'athens', name: 'Athens', color: '#3b6fc4' },
  { id: 'hellenistic', name: 'Schools of living', color: '#34a06b' },
  { id: 'faith', name: 'Faith and reason', color: '#8a5bc8' },
  { id: 'rational', name: 'Rationalists', color: '#d0483f' },
  { id: 'empirical', name: 'Empiricists', color: '#1f9aa8' },
  { id: 'idealist', name: 'German idealism', color: '#6f55d6' },
  { id: 'society', name: 'Society and the state', color: '#c4568a' },
  { id: 'pragmatist', name: 'Pragmatists', color: '#6f9a2f' },
  { id: 'existential', name: 'Existence and experience', color: '#e0662e' },
  { id: 'analytic', name: 'Logic and language', color: '#3f7fa6' },
  { id: 'mind', name: 'Mind and ethics today', color: '#a0518d' },
  { id: 'more', name: 'More thinkers', color: '#8a8a8a' },
];
export const BRANCH = new Map(BRANCHES.map(b => [b.id, b]));

export interface Thinker {
  id: string;        // also the deck-title prefix that finds this thinker's Philosophy decks ("Aristotle: logic" → Aristotle)
  label: string;     // what the node says
  from: string | null; // the thinker above it; null hangs from the trunk
  branch?: string;   // a branch id; the node's children inherit it unless they name their own
  wiki?: string;     // the Wikipedia article for the face and for the Life deck (title), when it isn't `id`
  also?: string[];   // second influences, drawn dotted
}

// [id, label, from, branch, wiki, also]
type Row = [string, string, string | null, string?, string?, string[]?];
const ROWS: Row[] = [
  // Before Socrates
  ['Thales', 'Thales', null, 'nature', 'Thales'],
  ['Anaximander', 'Anaximander', 'Thales'],
  ['Anaximenes', 'Anaximenes', 'Anaximander'],
  ['Pythagoras', 'Pythagoras', null, 'nature'],
  ['Xenophanes', 'Xenophanes', null, 'nature'],
  ['Heraclitus', 'Heraclitus', null, 'nature'],
  ['Parmenides', 'Parmenides', 'Xenophanes'],
  ['Zeno of Elea', 'Zeno of Elea', 'Parmenides'],
  ['Empedocles', 'Empedocles', 'Parmenides'],
  ['Anaxagoras', 'Anaxagoras', 'Anaximenes'],
  ['Democritus', 'Democritus', 'Parmenides'],
  ['Protagoras', 'Protagoras', null, 'athens', undefined, ['Democritus']],
  // Athens and after
  ['Socrates', 'Socrates', 'Anaxagoras', 'athens'],
  ['Plato', 'Plato', 'Socrates', undefined, undefined, ['Pythagoras']],
  ['Aristotle', 'Aristotle', 'Plato'],
  ['Diogenes', 'Diogenes of Sinope', 'Socrates', 'hellenistic', 'Diogenes'],
  ['Zeno of Citium', 'The Stoics', 'Diogenes', 'hellenistic', 'Zeno of Citium'],
  ['Stoicism', 'Stoic ethics', 'Zeno of Citium', undefined, 'Stoicism'],
  ['Seneca, Epictetus and Marcus Aurelius', 'Seneca, Epictetus, Marcus Aurelius', 'Stoicism', undefined, 'Marcus Aurelius'],
  ['Epicurus', 'Epicurus', 'Democritus', 'hellenistic'],
  ['Pyrrho', 'Pyrrho', 'Democritus', 'hellenistic'],
  // Late antiquity and the Middle Ages
  ['Plotinus', 'Plotinus', 'Plato', 'faith'],
  ['Hypatia', 'Hypatia', 'Plotinus'],
  ['Augustine', 'Augustine of Hippo', 'Plotinus', undefined, 'Augustine of Hippo'],
  ['Boethius', 'Boethius', 'Aristotle', 'faith', undefined, ['Augustine']],
  ['Avicenna', 'Avicenna', 'Aristotle', 'faith'],
  ['Averroes', 'Averroes', 'Avicenna'],
  ['Anselm', 'Anselm of Canterbury', 'Augustine', undefined, 'Anselm of Canterbury'],
  ['Hildegard of Bingen', 'Hildegard of Bingen', 'Augustine'],
  ['Aquinas', 'Thomas Aquinas', 'Anselm', undefined, 'Thomas Aquinas', ['Averroes', 'Aristotle']],
  ['Scotus', 'Duns Scotus', 'Aquinas', undefined, 'John Duns Scotus'],
  ['Ockham', 'William of Ockham', 'Scotus', undefined, 'William of Ockham'],
  // The Renaissance and the early modern age
  ['Machiavelli', 'Niccolò Machiavelli', 'Ockham', 'society', 'Niccolò Machiavelli'],
  ['Erasmus', 'Desiderius Erasmus', 'Ockham', 'society', 'Desiderius Erasmus'],
  ['More', 'Thomas More', 'Erasmus'],
  ['Bacon', 'Francis Bacon', 'Ockham', 'empirical', 'Francis Bacon'],
  ['Hobbes', 'Thomas Hobbes', 'Bacon', 'society', 'Thomas Hobbes'],
  ['Descartes', 'René Descartes', 'Aquinas', 'rational', 'René Descartes'],
  ['Pascal', 'Blaise Pascal', 'Descartes', 'rational', 'Blaise Pascal'],
  ['Spinoza', 'Baruch Spinoza', 'Descartes', undefined, 'Baruch Spinoza'],
  ['Leibniz', 'Gottfried Leibniz', 'Descartes', undefined, 'Gottfried Wilhelm Leibniz', ['Spinoza']],
  ['Elisabeth of Bohemia', 'Elisabeth of Bohemia', 'Descartes', 'mind', 'Elisabeth of Bohemia'],
  ['Anne Conway', 'Anne Conway', 'Descartes', 'rational'],
  ['Margaret Cavendish', 'Margaret Cavendish', 'Hobbes', 'rational'],
  ['Émilie du Châtelet', 'du Châtelet', 'Leibniz', 'rational'],
  ['Locke', 'John Locke', 'Bacon', 'empirical', 'John Locke', ['Hobbes', 'Descartes']],
  ['Berkeley', 'George Berkeley', 'Locke', undefined, 'George Berkeley'],
  ['Hume', 'David Hume', 'Berkeley', undefined, 'David Hume'],
  ['Smith', 'Adam Smith', 'Hume', 'society', 'Adam Smith'],
  ['Montesquieu', 'Charles de Montesquieu', 'Locke', 'society'],
  ['Voltaire', 'Voltaire', 'Locke', 'society'],
  ['Burke', 'Edmund Burke', 'Locke', 'society', 'Edmund Burke'],
  ['Rousseau', 'Jean-Jacques Rousseau', 'Locke', 'society', 'Jean-Jacques Rousseau', ['Hobbes']],
  ['Wollstonecraft', 'Mary Wollstonecraft', 'Rousseau', 'society', 'Mary Wollstonecraft'],
  ['Kant', 'Immanuel Kant', 'Hume', 'idealist', 'Immanuel Kant', ['Leibniz', 'Rousseau']],
  ['Fichte', 'Johann Fichte', 'Kant', undefined, 'Johann Gottlieb Fichte'],
  ['Schelling', 'F. W. J. Schelling', 'Fichte', undefined, 'Friedrich Wilhelm Joseph Schelling'],
  ['Hegel', 'G. W. F. Hegel', 'Schelling', undefined, 'Georg Wilhelm Friedrich Hegel'],
  ['Schopenhauer', 'Arthur Schopenhauer', 'Kant', undefined, 'Arthur Schopenhauer'],
  ['Kierkegaard', 'Søren Kierkegaard', 'Hegel', 'existential', 'Søren Kierkegaard'],
  ['Marx', 'Karl Marx', 'Hegel', 'society', 'Karl Marx'],
  ['Nietzsche', 'Friedrich Nietzsche', 'Schopenhauer', 'existential', 'Friedrich Nietzsche'],
  ['Bergson', 'Henri Bergson', 'Schopenhauer', 'existential', 'Henri Bergson'],
  ['Bentham', 'Jeremy Bentham', 'Hume', 'society', 'Jeremy Bentham'],
  ['Mill', 'John Stuart Mill', 'Bentham', undefined, 'John Stuart Mill'],
  ['Peirce', 'Charles Peirce', 'Kant', 'pragmatist', 'Charles Sanders Peirce'],
  ['James', 'William James', 'Peirce'],
  ['Dewey', 'John Dewey', 'James', undefined, 'John Dewey'],
  // The modern age
  ['Frege', 'Gottlob Frege', 'Kant', 'analytic', 'Gottlob Frege'],
  ['Cantor', 'Georg Cantor', 'Frege', undefined, 'Georg Cantor'],
  ['Russell', 'Bertrand Russell', 'Frege', undefined, 'Bertrand Russell', ['Mill']],
  ['Whitehead', 'Alfred North Whitehead', 'Russell', undefined, 'Alfred North Whitehead'],
  ['Moore', 'G. E. Moore', 'Russell', undefined, 'G. E. Moore'],
  ['Wittgenstein', 'Ludwig Wittgenstein', 'Russell', undefined, 'Ludwig Wittgenstein'],
  ['Gödel', 'Kurt Gödel', 'Cantor', undefined, 'Kurt Gödel'],
  ['Carnap', 'Rudolf Carnap', 'Frege', undefined, 'Rudolf Carnap', ['Wittgenstein']],
  ['Ayer', 'A. J. Ayer', 'Carnap', undefined, 'A. J. Ayer', ['Hume']],
  ['Popper', 'Karl Popper', 'Carnap', undefined, 'Karl Popper', ['Hume']],
  ['Kuhn', 'Thomas Kuhn', 'Popper', undefined, 'Thomas Kuhn'],
  ['Feyerabend', 'Paul Feyerabend', 'Popper', undefined, 'Paul Feyerabend'],
  ['W. V. Quine', 'W. V. Quine', 'Carnap', undefined, 'W. V. Quine'],
  ['Kripke', 'Saul Kripke', 'W. V. Quine', undefined, 'Saul Kripke'],
  ['Davidson', 'Donald Davidson', 'W. V. Quine', undefined, 'Donald Davidson'],
  ['Putnam', 'Hilary Putnam', 'W. V. Quine', undefined, 'Hilary Putnam'],
  ['Rorty', 'Richard Rorty', 'W. V. Quine', 'pragmatist', 'Richard Rorty', ['Dewey']],
  ['David Lewis', 'David Lewis', 'W. V. Quine', 'mind', 'David Lewis (philosopher)'],
  ['Earman', 'John Earman', 'David Lewis', undefined, 'John Earman'],
  ['Peter van Inwagen', 'van Inwagen', 'David Lewis', undefined, 'Peter van Inwagen'],
  ['Marilyn McCord Adams', 'McCord Adams', 'David Lewis', undefined, 'Marilyn McCord Adams'],
  ['Dennett', 'Daniel Dennett', 'W. V. Quine', undefined, 'Daniel Dennett'],
  ['Chalmers', 'David Chalmers', 'Dennett', undefined, 'David Chalmers'],
  ['Searle', 'John Searle', 'Wittgenstein', undefined, 'John Searle'],
  ['Roderick Chisholm', 'Roderick Chisholm', 'Moore', 'mind', 'Roderick Chisholm'],
  ['Randolph Clarke', 'Randolph Clarke', 'Roderick Chisholm', undefined, 'Randolph Clarke'],
  ['Carl Ginet', 'Carl Ginet', 'Roderick Chisholm', undefined, 'Carl Ginet'],
  ['P. F. Strawson', 'P. F. Strawson', 'Wittgenstein', 'mind', 'P. F. Strawson'],
  ['Harry Frankfurt', 'Harry Frankfurt', 'P. F. Strawson', undefined, 'Harry Frankfurt'],
  ['John Martin Fischer', 'John Martin Fischer', 'Harry Frankfurt', undefined, 'John Martin Fischer'],
  ['Derk Pereboom', 'Derk Pereboom', 'Harry Frankfurt', undefined, 'Derk Pereboom'],
  ['Susan Wolf', 'Susan Wolf', 'P. F. Strawson', undefined, 'Susan Wolf'],
  ['R. Jay Wallace', 'R. Jay Wallace', 'P. F. Strawson', undefined, 'R. Jay Wallace'],
  ['Elizabeth Anscombe', 'Elizabeth Anscombe', 'Wittgenstein', 'mind', 'G. E. M. Anscombe'],
  ['Philippa Foot', 'Philippa Foot', 'Elizabeth Anscombe', undefined, 'Philippa Foot', ['Aristotle']],
  ['Alasdair MacIntyre', 'Alasdair MacIntyre', 'Elizabeth Anscombe', undefined, 'Alasdair MacIntyre', ['Aristotle']],
  ['Bernard Williams', 'Bernard Williams', 'Philippa Foot', undefined, 'Bernard Williams (philosopher)'],
  ['Iris Murdoch', 'Iris Murdoch', 'Philippa Foot', undefined, 'Iris Murdoch', ['Plato']],
  ['Martha Nussbaum', 'Martha Nussbaum', 'Philippa Foot', undefined, 'Martha Nussbaum', ['Aristotle']],
  ['Rawls', 'John Rawls', 'Kant', 'society', 'John Rawls'],
  ['Nozick', 'Robert Nozick', 'Rawls', undefined, 'Robert Nozick'],
  ['Nagel', 'Thomas Nagel', 'Rawls', 'mind', 'Thomas Nagel'],
  ['Parfit', 'Derek Parfit', 'Rawls', undefined, 'Derek Parfit'],
  ['Singer', 'Peter Singer', 'Mill', 'mind', 'Peter Singer', ['Parfit']],
  ['MacAskill', 'William MacAskill', 'Singer', undefined, 'William MacAskill'],
  ['Ord', 'Toby Ord', 'Singer', undefined, 'Toby Ord'],
  ['Bostrom', 'Nick Bostrom', 'Parfit', undefined, 'Nick Bostrom'],
  ['Floridi', 'Luciano Floridi', 'Bostrom', undefined, 'Luciano Floridi'],
  ['Husserl', 'Edmund Husserl', 'Kant', 'existential', 'Edmund Husserl'],
  ['Heidegger', 'Martin Heidegger', 'Husserl', undefined, 'Martin Heidegger'],
  ['Sartre', 'Jean-Paul Sartre', 'Heidegger', undefined, 'Jean-Paul Sartre', ['Kierkegaard']],
  ['Camus', 'Albert Camus', 'Sartre', undefined, 'Albert Camus', ['Nietzsche']],
  ['Merleau-Ponty', 'Maurice Merleau-Ponty', 'Husserl', undefined, 'Maurice Merleau-Ponty'],
  ['Levinas', 'Emmanuel Levinas', 'Husserl', undefined, 'Emmanuel Levinas'],
  ['Ricœur', 'Paul Ricœur', 'Husserl', undefined, 'Paul Ricœur'],
  ['Gadamer', 'Hans-Georg Gadamer', 'Heidegger', undefined, 'Hans-Georg Gadamer'],
  ['Arendt', 'Hannah Arendt', 'Heidegger', undefined, 'Hannah Arendt'],
];

export const THINKERS: Thinker[] = ROWS.map(([id, label, from, branch, wiki, also]) => ({ id, label, from, branch, wiki, also }));

// ---- Finding a thinker from a deck -------------------------------------------------------------------------------
const plain = (s: string) => s.replace(/\s*\(.*\)$/, '');
const BY_NAME = new Map<string, Thinker>();
for (const t of THINKERS) for (const n of [t.id, t.label, plain(t.wiki ?? t.id)]) if (!BY_NAME.has(n)) BY_NAME.set(n, t);
/** The thinker a deck is about: "Aristotle: logic", "Thomas Hobbes" (a Life deck) or Nietzsche's folder of books. */
export function thinkerOfDeck(title: string, path: string[]): Thinker | undefined {
  if (path[0] === 'Friedrich Nietzsche') return BY_NAME.get('Nietzsche');
  return BY_NAME.get(title.split(':')[0].trim());
}
/** The Wikipedia article that carries the thinker's portrait. */
export const faceTitle = (t: Thinker) => t.wiki ?? t.id;

// ---- Era banners ---------------------------------------------------------------------------------------------------
// A wide picture across the top of each era's band, like a banner on a profile page. Paintings that show the era where a
// free one could be found, otherwise a landscape photo. All from Wikimedia Commons (public domain or freely licensed; the
// file page names the author). `aspect` is width over height, `focus` is how far down the picture the banner should look.
export interface EraBanner { file: string; title: string; aspect: number; focus: number }
export const ERA_BANNERS: EraBanner[] = [
  { file: 'Santorini panorama.jpg', title: 'The Aegean from Santorini (photo)', aspect: 2.56, focus: 0.42 },
  { file: 'Sanzio 01.jpg', title: 'Raphael, The School of Athens', aspect: 1.29, focus: 0.55 },
  { file: 'Panorama of Prague.jpg', title: 'Prague (photo)', aspect: 4.35, focus: 0.5 },
  { file: 'Pieter Bruegel the Elder - Hunters in the Snow (Winter) - Google Art Project.jpg', title: 'Bruegel, Hunters in the Snow', aspect: 1.4, focus: 0.45 },
  { file: 'Caspar David Friedrich - Wanderer above the sea of fog.jpg', title: 'Friedrich, Wanderer above the Sea of Fog', aspect: 0.78, focus: 0.42 },
  { file: 'Hong Kong Skyline Restitch - Dec 2007.jpg', title: 'Hong Kong (photo)', aspect: 2.3, focus: 0.62 },
];
