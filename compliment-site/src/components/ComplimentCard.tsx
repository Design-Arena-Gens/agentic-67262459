import { gradientForCompliment } from "@/lib/compliments";
import { complimentTags } from "@/data/compliments";
import { twMerge } from "tailwind-merge";

type ComplimentCardProps = {
  compliment: string;
  indexHint?: number;
  accent?: string;
};

export function ComplimentCard({
  compliment,
  indexHint,
  accent,
}: ComplimentCardProps) {
  const gradient = accent ?? gradientForCompliment(compliment);
  const tag =
    complimentTags[
      typeof indexHint === "number"
        ? indexHint % complimentTags.length
        : compliment.length % complimentTags.length
    ];

  return (
    <article
      className={twMerge(
        "group relative overflow-hidden rounded-3xl p-[1px] shadow-xl transition-transform duration-300 ease-out",
        "hover:scale-[1.02] focus-within:scale-[1.02]"
      )}
      aria-label={compliment}
    >
      <div
        className={twMerge(
          "absolute inset-0 bg-gradient-to-br opacity-70 blur-2xl transition-opacity duration-500 group-hover:opacity-90",
          gradient
        )}
        aria-hidden
      />
      <div className="relative isolate flex flex-col gap-6 rounded-[28px] bg-zinc-950/90 px-8 py-10 text-zinc-50 backdrop-blur-2xl">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs uppercase tracking-[0.2em] text-white/80">
          ✨ {tag}
        </span>
        <p className="text-pretty text-2xl font-medium leading-snug sm:text-3xl">
          {compliment}
        </p>
        <footer className="flex items-center justify-between text-sm text-zinc-300">
          <span>Freshly generated just for you</span>
          <span>Share the glow</span>
        </footer>
      </div>
    </article>
  );
}

