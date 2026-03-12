"use client";

import { useEffect } from "react";

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "").trim();
  const full = normalized.length === 3 ? normalized.split("").map((c) => c + c).join("") : normalized;

  const int = Number.parseInt(full, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;

  return { r, g, b };
}

export function useChameleonTheme(chameleonColor?: string) {
  useEffect(() => {
    if (!chameleonColor) return;

    const root = document.documentElement;
    const { r, g, b } = hexToRgb(chameleonColor);

    root.style.setProperty("--accent-primary", chameleonColor);
    root.style.setProperty("--accent-color", chameleonColor);
    root.style.setProperty("--accent-primary-rgb", `${r} ${g} ${b}`);

    return () => {
      root.style.removeProperty("--accent-primary");
      root.style.removeProperty("--accent-color");
      root.style.removeProperty("--accent-primary-rgb");
    };
  }, [chameleonColor]);
}
