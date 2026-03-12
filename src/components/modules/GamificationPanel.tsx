"use client";

import { useEffect, useState } from "react";

import { calculateLevel } from "@/lib/utils/gamification";
import { useChameleonTheme } from "@/lib/hooks/useChameleonTheme";
import { AchievementPopup } from "./AchievementPopup";

interface GamificationPanelProps {
  accentColor?: string;
}

export function GamificationPanel({ accentColor = "#22d3ee" }: GamificationPanelProps) {
  const [xp, setXp] = useState(0);
  const [showAchievement, setShowAchievement] = useState(false);

  useChameleonTheme(accentColor);

  const info = calculateLevel(xp);

  useEffect(() => {
    if (!showAchievement) return;

    const timer = setTimeout(() => setShowAchievement(false), 2600);
    return () => clearTimeout(timer);
  }, [showAchievement]);

  const gainXp = (delta: number) => {
    const previousLevel = calculateLevel(xp).level;
    const nextXp = xp + delta;
    const nextLevel = calculateLevel(nextXp).level;

    setXp(nextXp);
    if (nextLevel > previousLevel) {
      setShowAchievement(true);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
      <h2 className="text-lg font-semibold text-slate-100">Gamifikace</h2>
      <p className="text-sm text-slate-400">XP: {xp} • Level: {info.level}</p>

      <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full"
          style={{
            width: `${info.progress}%`,
            background: "rgb(var(--accent-primary-rgb, 34 211 238))",
          }}
        />
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-100 hover:border-cyan-500"
          onClick={() => gainXp(20)}
        >
          +20 XP (čtení)
        </button>
        <button
          type="button"
          className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-100 hover:border-cyan-500"
          onClick={() => gainXp(60)}
        >
          +60 XP (quest)
        </button>
      </div>

      <AchievementPopup show={showAchievement} level={info.level} />
    </section>
  );
}
