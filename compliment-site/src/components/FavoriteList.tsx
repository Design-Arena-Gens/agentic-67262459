type FavoriteListProps = {
  favorites: string[];
  onSelect: (compliment: string) => void;
  onRemove: (compliment: string) => void;
};

export function FavoriteList({
  favorites,
  onSelect,
  onRemove,
}: FavoriteListProps) {
  if (favorites.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-6 text-sm text-zinc-500 shadow-sm backdrop-blur">
        Save compliments you love and they will appear here for quick access.
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {favorites.map((item) => (
        <li
          key={item}
          className="group flex items-start justify-between gap-3 rounded-2xl border border-zinc-200/70 bg-white/70 p-4 text-left shadow-sm transition hover:-translate-y-[2px] hover:shadow-lg"
        >
          <button
            type="button"
            className="flex-1 text-sm text-zinc-700 transition hover:text-zinc-950"
            onClick={() => onSelect(item)}
          >
            {item}
          </button>
          <button
            type="button"
            onClick={() => onRemove(item)}
            className="rounded-full border border-transparent bg-zinc-900 px-3 py-1 text-xs font-medium text-white transition hover:bg-zinc-700"
            aria-label="Remove compliment"
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}

