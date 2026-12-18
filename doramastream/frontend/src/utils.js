export const LIST_LABELS = {
  WATCHING: 'Watching',
  PLAN_TO_WATCH: 'Plan to Watch',
  COMPLETED: 'Completed',
  FAVORITES: 'Favorites',
};
export const LIST_KEYS = Object.keys(LIST_LABELS);

/** Hue used for the generated poster of a title that has no cover image */
export const hue = (id) => (id * 47) % 360;
export const rating = (n) => Number(n || 0).toFixed(1);
export const date = (iso) =>
  iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';
export const initial = (name) => (name || '?').trim().charAt(0).toUpperCase();
