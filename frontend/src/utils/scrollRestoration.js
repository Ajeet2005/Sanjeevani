export const SCROLL_POSITIONS_STORAGE_KEY = 'sanjeevani_scroll_positions_v1';

export function readScrollPosition(locationKey, storage) {
  try {
    const targetStorage = storage || globalThis.sessionStorage;
    const positions = JSON.parse(targetStorage?.getItem(SCROLL_POSITIONS_STORAGE_KEY) || '{}');
    const value = Number(positions?.[locationKey]);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveScrollPosition(locationKey, scrollY, storage) {
  if (!locationKey || !Number.isFinite(Number(scrollY))) return false;
  try {
    const targetStorage = storage || globalThis.sessionStorage;
    const positions = JSON.parse(targetStorage?.getItem(SCROLL_POSITIONS_STORAGE_KEY) || '{}');
    positions[locationKey] = Math.max(0, Number(scrollY));
    const keys = Object.keys(positions);
    if (keys.length > 50) delete positions[keys[0]];
    targetStorage?.setItem(SCROLL_POSITIONS_STORAGE_KEY, JSON.stringify(positions));
    return true;
  } catch {
    return false;
  }
}