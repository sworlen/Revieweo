"use server";

import { FieldValue } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase/admin";
import { calculateLevel } from "@/lib/utils/gamification";

const XP_BY_ACTIVITY = {
  read_article: 20,
  write_comment: 10,
  upvote: 4,
  complete_poll: 12,
  daily_login: 8,
} as const;

export type UserActivity = keyof typeof XP_BY_ACTIVITY;

export interface AwardXpResult {
  uid: string;
  xp: number;
  level: number;
  leveledUp: boolean;
  delta: number;
}

export async function awardXpForActivity(
  uid: string,
  activity: UserActivity,
): Promise<AwardXpResult> {
  if (!uid) {
    throw new Error("User UID is required.");
  }

  const delta = XP_BY_ACTIVITY[activity] ?? 0;
  if (delta <= 0) {
    throw new Error("Unsupported activity.");
  }

  const userRef = adminDb.collection("users").doc(uid);

  return adminDb.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);

    if (!snap.exists) {
      throw new Error("User not found.");
    }

    const data = snap.data() as { xp?: number; level?: number };
    const currentXp = Number(data.xp ?? 0);
    const currentLevel = Number(data.level ?? 1);

    const nextXp = currentXp + delta;
    const nextLevel = calculateLevel(nextXp).level;

    tx.update(userRef, {
      xp: FieldValue.increment(delta),
      level: nextLevel,
      updatedAt: new Date().toISOString(),
    });

    return {
      uid,
      xp: nextXp,
      level: nextLevel,
      leveledUp: nextLevel > currentLevel,
      delta,
    };
  });
}
