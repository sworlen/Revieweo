export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
}

const BASE_XP = 120;
const GROWTH = 1.35;

export function xpForLevel(level: number): number {
  if (level <= 1) return 0;

  let total = 0;
  for (let i = 1; i < level; i += 1) {
    total += Math.floor(BASE_XP * Math.pow(i, GROWTH));
  }
  return total;
}

export function calculateLevel(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let level = 1;

  while (xpForLevel(level + 1) <= safeXp) {
    level += 1;
  }

  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const range = Math.max(1, nextLevelXp - currentLevelXp);
  const progress = Math.min(100, Math.round(((safeXp - currentLevelXp) / range) * 100));

  return {
    level,
    currentLevelXp,
    nextLevelXp,
    progress,
  };
}
