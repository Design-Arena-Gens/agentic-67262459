"use client";

import { ComplimentCard } from "@/components/ComplimentCard";
import { FavoriteList } from "@/components/FavoriteList";
import { compliments } from "@/data/compliments";
import { getRandomCompliment } from "@/lib/compliments";
import { useCallback, useEffect, useMemo, useState, useTransition } from "react";

const STORAGE_KEY = "kind-words:favourites";

type SearchParams = {
  [key: string]: string | string[] | undefined;
  message?: string | string[];
};

const decodeParam = (value?: string | string[]) => {
  if (!value) return "";
  const raw = Array.isArray(value) ? value[0] : value;
  try {
    return decodeURIComponent(raw ?? "").trim();
  } catch {
    return (raw ?? "").trim();
  }
};

export default function Home({
  searchParams,
}: {
  searchParams?: SearchParams;
}) {
  const sharedCompliment = useMemo(
    () => decodeParam(searchParams?.message),
    [searchParams?.message]
  );

  const [currentCompliment, setCurrentCompliment] = useState<string>(() =>
    sharedCompliment || getRandomCompliment()
  );
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customCompliment, setCustomCompliment] = useState("");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!sharedCompliment) return;
    setCurrentCompliment(sharedCompliment);
  }, [sharedCompliment]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as string[];
      if (Array.isArray(parsed)) {
        setFavorites(parsed);
      }
    } catch (error) {
      console.warn("Unable to load favourites", error);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (favorites.length === 0) {
      window.localStorage.removeItem(STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const handleGenerate = useCallback(() => {
    startTransition(() => {
      setCurrentCompliment((current) => getRandomCompliment(current));
      setCopyStatus("idle");
    });
  }, []);

  const handleSaveFavorite = useCallback(() => {
    setFavorites((prev) => {
      if (prev.includes(currentCompliment)) return prev;
      return [...prev, currentCompliment];
    });
  }, [currentCompliment]);

  const handleSelectFavorite = useCallback((value: string) => {
    setCurrentCompliment(value);
    setCopyStatus("idle");
  }, []);

  const handleRemoveFavorite = useCallback((value: string) => {
    setFavorites((prev) => prev.filter((item) => item !== value));
  }, []);

  const handleShare = useCallback(async () => {
    try {
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";
      if (!origin) {
        throw new Error("Unable to determine current origin");
      }
      const shareUrl = new URL(origin);
      shareUrl.searchParams.set("message", currentCompliment);

      if (navigator.share) {
        await navigator.share({
          title: "Kind Words · Compliment Generator",
          text: currentCompliment,
          url: shareUrl.toString(),
        });
      } else {
        await navigator.clipboard.writeText(shareUrl.toString());
      }

      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2600);
    } catch (error) {
      console.error("Share failed", error);
      setCopyStatus("error");
      window.setTimeout(() => setCopyStatus("idle"), 2600);
    }
  }, [currentCompliment]);

  const handleUseCustom = useCallback(() => {
    const trimmed = customCompliment.trim();
    if (!trimmed) return;
    setCurrentCompliment(trimmed);
    setCustomCompliment("");
    setCopyStatus("idle");
  }, [customCompliment]);

  const complimentCount = compliments.length;
  const complimentAlreadySaved = favorites.includes(currentCompliment);

  return (
    <div className="min-h-screen px-6 py-12 sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <header className="flex flex-col gap-5 text-center sm:text-left">
          <span className="mx-auto w-fit rounded-full border border-black/10 bg-white/70 px-4 py-1 text-xs font-semibold uppercase tracking-[0.35em] text-zinc-700 shadow-sm backdrop-blur sm:mx-0">
            Kind Words Studio
          </span>
          <h1 className="text-balance text-4xl font-semibold text-zinc-900 sm:text-5xl">
            Compliments crafted in seconds, ready to send in a heartbeat.
          </h1>
          <p className="mx-auto max-w-2xl text-pretty text-base text-zinc-600 sm:mx-0 sm:text-lg">
            Spin up heartfelt praise tailored to anyone. Generate, personalise,
            save your favourites, and share a link that opens with the exact
            compliment you chose.
          </p>
          <div className="mx-auto flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-500 sm:mx-0 sm:justify-start">
            <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
              {complimentCount}+ curated compliments
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
              Share-ready links &amp; clipboard copy
            </span>
            <span className="rounded-full bg-white/80 px-3 py-1 shadow-sm">
              Save favourites locally
            </span>
          </div>
        </header>

        <main className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <section className="flex flex-col gap-8">
            <ComplimentCard compliment={currentCompliment} />

            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleGenerate}
                className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-wait disabled:opacity-80"
                disabled={isPending}
              >
                {isPending ? "Brewing..." : "Generate another"}
              </button>

              <button
                type="button"
                onClick={handleSaveFavorite}
                className="rounded-full border border-zinc-900/10 bg-white/80 px-6 py-3 text-sm font-semibold text-zinc-800 shadow-sm transition hover:-translate-y-[1px] hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={complimentAlreadySaved}
              >
                {complimentAlreadySaved ? "Saved" : "Save to favourites"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="rounded-full border border-emerald-400/40 bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                {copyStatus === "copied"
                  ? "Link ready to share"
                  : copyStatus === "error"
                  ? "Something went wrong"
                  : "Share this compliment"}
              </button>
            </div>

            <div className="rounded-3xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur">
              <div className="flex flex-col gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">
                    Craft your own compliment
                  </h2>
                  <p className="text-sm text-zinc-500">
                    Write something personal and launch it instantly.
                  </p>
                </div>
                <textarea
                  value={customCompliment}
                  onChange={(event) => setCustomCompliment(event.target.value)}
                  className="min-h-[120px] w-full rounded-2xl border border-zinc-200 bg-white/90 px-4 py-3 text-sm text-zinc-700 shadow-inner outline-none transition focus-visible:border-zinc-900 focus-visible:ring-2 focus-visible:ring-zinc-900/20"
                  placeholder="E.g. The way you listen makes everyone feel valued—thank you for that."
                />
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
                  <span>
                    Tip: Highlight a specific moment or trait for maximum glow.
                  </span>
                  <button
                    type="button"
                    onClick={handleUseCustom}
                    className="rounded-full bg-zinc-900 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={!customCompliment.trim()}
                  >
                    Use this compliment
                  </button>
                </div>
              </div>
            </div>
          </section>

          <aside className="flex flex-col gap-6">
            <div className="rounded-3xl border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur">
              <div className="flex flex-col gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">
                    Favourite compliments
                  </h2>
                  <p className="text-sm text-zinc-500">
                    Stored only on this device so you can reuse them anytime.
                  </p>
                </div>
                <FavoriteList
                  favorites={favorites}
                  onSelect={handleSelectFavorite}
                  onRemove={handleRemoveFavorite}
                />
              </div>
            </div>
            <div className="rounded-3xl border border-transparent bg-white/75 p-6 text-sm text-zinc-600 shadow-sm backdrop-blur">
              <h3 className="mb-3 text-base font-semibold text-zinc-800">
                How sharing works
              </h3>
              <ol className="space-y-2 text-left">
                <li>1. Pick or craft the perfect compliment.</li>
                <li>2. Tap share to copy a unique link.</li>
                <li>
                  3. When someone opens it, this exact compliment loads
                  instantly.
                </li>
              </ol>
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
}
