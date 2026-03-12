"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useMemo, useState, type ReactNode } from "react";

import { CommandBar } from "@/components/modules/CommandBar";
import { firebaseAuth, firebaseDb } from "@/lib/firebase/config";

type Profile = {
  displayName?: string;
  photoURL?: string;
  level?: number;
  xp?: number;
};

export function SiteShell({ children }: { children: ReactNode }) {
  const categories = useMemo(
    () => [
      { label: "Hry", href: "/?category=games" },
      { label: "Filmy", href: "/?category=movies" },
      { label: "Anime", href: "/?category=anime" },
    ],
    [],
  );

  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setProfile(null);
        return;
      }

      const snap = await getDoc(doc(firebaseDb, "users", user.uid));
      const data = snap.data() as Profile | undefined;
      setProfile({
        displayName: user.displayName ?? data?.displayName,
        photoURL: user.photoURL ?? data?.photoURL,
        level: data?.level ?? 1,
        xp: data?.xp ?? 0,
      });
    });

    return unsubscribe;
  }, []);

  return (
    <>
      <CommandBar showTrigger={false} />
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-6 py-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="text-lg font-semibold text-slate-100">
              Revieweo
            </Link>
            <nav className="hidden items-center gap-4 md:flex">
              {categories.map((item) => (
                <Link key={item.label} href={item.href} className="text-sm text-slate-300 hover:text-cyan-300">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
              className="inline-flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:border-cyan-500"
            >
              <Search size={15} /> Cmd+K
            </button>

            {authUser ? (
              <div className="flex items-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-2 py-1">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="avatar" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs text-slate-100">
                    {(profile?.displayName ?? "U").slice(0, 1).toUpperCase()}
                  </div>
                )}
                <div className="leading-tight">
                  <p className="text-xs text-slate-100">Lvl {profile?.level ?? 1}</p>
                  <p className="text-[11px] text-slate-400">{profile?.xp ?? 0} XP</p>
                </div>
              </div>
            ) : (
              <button type="button" className="rounded-md bg-cyan-500 px-3 py-2 text-sm font-medium text-slate-950">
                Přihlásit
              </button>
            )}
          </div>
        </div>
      </header>

      <div>{children}</div>

      <footer className="mt-12 border-t border-slate-800 py-6">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 text-sm text-slate-400">
          <span>© {new Date().getFullYear()} Revieweo Infinity</span>
          <span>Games • Movies • Anime</span>
        </div>
      </footer>
    </>
  );
}
