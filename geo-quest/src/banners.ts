// Banners for the Library's sections: a wide painting across the top, like a banner on a profile page. Free pictures from
// Wikimedia Commons (the file page names the author); `aspect` is width over height, `focus` how far down the picture to look.
export interface Banner { file: string; title: string; aspect: number; focus: number }
export const DISTRICT_BANNERS: Record<string, Banner> = {
  world: { file: 'The Great Wave off Kanagawa.jpg', title: 'Hokusai, The Great Wave off Kanagawa', aspect: 1.45, focus: 0.4 },
  arts: { file: 'Van Gogh - Starry Night - Google Art Project.jpg', title: 'Van Gogh, The Starry Night', aspect: 1.26, focus: 0.4 },
  ideas: { file: 'Sanzio 01.jpg', title: 'Raphael, The School of Athens', aspect: 1.29, focus: 0.55 },
  power: { file: 'Declaration of Independence (1819), by John Trumbull.jpg', title: 'Trumbull, Declaration of Independence', aspect: 1.52, focus: 0.5 },
  science: { file: 'Rembrandt - The Anatomy Lesson of Dr Nicolaes Tulp.jpg', title: 'Rembrandt, The Anatomy Lesson of Dr Nicolaes Tulp', aspect: 1.33, focus: 0.5 },
  life: { file: 'A Sunday on La Grande Jatte, Georges Seurat, 1884.jpg', title: 'Seurat, A Sunday on La Grande Jatte', aspect: 1.5, focus: 0.5 },
};

// One painting (or period picture) for each subject page. The district banners above are the fallback for a subject not listed here.
export const SUBJECT_BANNERS: Record<string, Banner> = {
  Geography: { file: 'Cantino planisphere (1502).jpg', title: 'Cantino planisphere, 1502', aspect: 2.13, focus: 0.5 },
  History: { file: 'Eugène Delacroix - La liberté guidant le peuple.jpg', title: 'Delacroix, Liberty Leading the People', aspect: 1.26, focus: 0.5 },
  People: { file: 'Jacques-Louis David - The Coronation of Napoleon (1805-1807).jpg', title: 'David, The Coronation of Napoleon', aspect: 1.59, focus: 0.5 },
  Languages: { file: 'Pieter Bruegel the Elder - The Tower of Babel (Vienna) - Google Art Project - edited.jpg', title: 'Bruegel, The Tower of Babel', aspect: 1.37, focus: 0.3 },
  'Earth history': { file: 'Albert Bierstadt - Among the Sierra Nevada, California - Google Art Project.jpg', title: 'Bierstadt, Among the Sierra Nevada', aspect: 1.67, focus: 0.5 },
  Anthropology: { file: 'Paul Gauguin - D\'ou venons-nous.jpg', title: 'Gauguin, Where Do We Come From?', aspect: 2.63, focus: 0.5 },
  Art: { file: 'Jan Vermeer - The Art of Painting - Google Art Project.jpg', title: 'Vermeer, The Art of Painting', aspect: 0.84, focus: 0.5 },
  Music: { file: 'Edgar Degas - The Orchestra at the Opera - Google Art Project.jpg', title: 'Degas, The Orchestra at the Opera', aspect: 0.82, focus: 0.5 },
  Literature: { file: 'Carl Spitzweg - Der arme Poet.jpg', title: 'Spitzweg, The Poor Poet', aspect: 1.31, focus: 0.55 },
  Books: { file: 'Carl Spitzweg 021.jpg', title: 'Spitzweg, The Bookworm', aspect: 0.54, focus: 0.45 },
  Architecture: { file: 'Giovanni Paolo Panini - Interior of the Pantheon, Rome - Google Art Project.jpg', title: 'Panini, Interior of the Pantheon', aspect: 0.77, focus: 0.5 },
  Film: { file: 'The Horse in Motion.jpg', title: 'Muybridge, The Horse in Motion', aspect: 1.61, focus: 0.5 },
  Poetry: { file: 'John William Waterhouse - The Lady of Shalott - Google Art Project.jpg', title: 'Waterhouse, The Lady of Shalott', aspect: 1.3, focus: 0.5 },
  Religion: { file: 'Michelangelo - Creation of Adam (cropped).jpg', title: 'Michelangelo, The Creation of Adam', aspect: 2.2, focus: 0.5 },
  'Critical theory': { file: 'El jardín de las Delicias, de El Bosco.jpg', title: 'Bosch, The Garden of Earthly Delights', aspect: 1.88, focus: 0.5 },
  'Political thought': { file: 'Leviathan by Thomas Hobbes.jpg', title: 'Frontispiece of Hobbes, Leviathan', aspect: 0.63, focus: 0.5 },
  Psychology: { file: 'John Henry Fuseli - The Nightmare.JPG', title: 'Fuseli, The Nightmare', aspect: 1.23, focus: 0.45 },
  Sociology: { file: 'Pieter Bruegel The Peasant Dance.jpg', title: 'Bruegel, The Peasant Dance', aspect: 1.44, focus: 0.5 },
  Government: { file: 'Ambrogio Lorenzetti 002.jpg', title: 'Lorenzetti, Allegory of Good Government', aspect: 2.36, focus: 0.5 },
  'International relations': { file: 'Orpen, William (Sir) (RA) - The Signing of Peace in the Hall of Mirrors, Versailles, 28th June 1919 - Google Art Project.jpg', title: 'Orpen, The Signing of Peace in the Hall of Mirrors', aspect: 0.83, focus: 0.5 },
  Economics: { file: 'The Moneylender and his Wife by Quinten Massijs.jpg', title: 'Massys, The Moneylender and his Wife', aspect: 1.33, focus: 0.5 },
  Policy: { file: 'Jacques-Louis David - Oath of the Horatii - Google Art Project.jpg', title: 'David, Oath of the Horatii', aspect: 1.28, focus: 0.5 },
  'Foreign Service': { file: 'Hans Holbein the Younger - The Ambassadors - Google Art Project.jpg', title: 'Holbein, The Ambassadors', aspect: 1.01, focus: 0.5 },
  Life: { file: 'Haeckel Discomedusae.jpg', title: 'Haeckel, Discomedusae', aspect: 0.68, focus: 0.5 },
  Math: { file: 'Albrecht Dürer - Melencolia I - Google Art Project.jpg', title: 'Dürer, Melencolia I', aspect: 0.78, focus: 0.4 },
  Science: { file: 'Wright of Derby, The Orrery.jpg', title: 'Wright of Derby, A Philosopher Lecturing on the Orrery', aspect: 1.42, focus: 0.5 },
  'Artificial intelligence': { file: 'Racknitz - The Turk 3.jpg', title: 'Racknitz, The Mechanical Turk', aspect: 1.1, focus: 0.5 },
  'Computer science': { file: 'Babbage Difference Engine.jpg', title: 'Babbage\'s Difference Engine', aspect: 1.38, focus: 0.5 },
  'Home systems': { file: 'Johannes Vermeer - Het melkmeisje - Google Art Project.jpg', title: 'Vermeer, The Milkmaid', aspect: 0.89, focus: 0.5 },
  'Food & drink': { file: 'Basket of Fruit-Caravaggio (c.1595).jpg', title: 'Caravaggio, Basket of Fruit', aspect: 1.4, focus: 0.5 },
  Games: { file: 'Pieter Bruegel the Elder - Children’s Games - Google Art Project.jpg', title: 'Bruegel, Children\'s Games', aspect: 1.38, focus: 0.5 },
  Cybersecurity: { file: 'Bodiam-castle-10My8-1197.jpg', title: 'Bodiam Castle', aspect: 1.5, focus: 0.5 },
};
