"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Trophy } from "lucide-react";

interface AchievementPopupProps {
  show: boolean;
  level: number;
}

export function AchievementPopup({ show, level }: AchievementPopupProps) {
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.25 }}
          className="fixed bottom-6 right-6 z-50 w-[320px] rounded-xl border border-amber-500/40 bg-slate-900/95 p-4 shadow-xl"
        >
          <div className="flex items-start gap-3">
            <div className="rounded-lg bg-amber-500/20 p-2 text-amber-300">
              <Trophy size={18} />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-300">Achievement Unlocked</p>
              <p className="text-sm text-slate-100">Postup na Level {level}</p>
              <p className="mt-1 text-xs text-slate-400">Pokračuj v aktivitě a odemkni další odznaky.</p>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
