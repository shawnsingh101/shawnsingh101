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
