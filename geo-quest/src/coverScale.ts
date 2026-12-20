// How tall the banners of the skill tree (its bands) are, as a multiple of the original size. Normally 1. To try a taller look, open the app with
// `?cover=1.5` (kept on this device until you open it with `?cover=1`): the pictures show more of themselves.
const read = () => {
  try {
    const q = new URLSearchParams(location.search).get('cover');
    if (q !== null) { if (+q === 1 || !(+q > 0)) localStorage.removeItem('geoquest:cover'); else localStorage.setItem('geoquest:cover', q); }
    return +(localStorage.getItem('geoquest:cover') ?? 1);
  } catch { return 1; }
};
export const COVER_K = Math.min(2.5, Math.max(0.8, read() || 1));
if (typeof document !== 'undefined') document.documentElement.style.setProperty('--cover-k', String(COVER_K));
