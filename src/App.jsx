import { useState, useEffect } from "react";

const CATEGORY_OPTIONS = [
  { value: "anime", label: "Anime" },
  { value: "manga", label: "Manga" },
];

const ANIME_TYPES = [
  { value: "", label: "All types" },
  { value: "tv", label: "TV" },
  { value: "movie", label: "Movie" },
  { value: "ova", label: "OVA" },
  { value: "ona", label: "ONA" },
  { value: "special", label: "Special" },
  { value: "music", label: "Music" },
];

const MANGA_TYPES = [
  { value: "", label: "All types" },
  { value: "manga", label: "Manga" },
  { value: "novel", label: "Novel" },
  { value: "lightnovel", label: "Light Novel" },
  { value: "oneshot", label: "One-shot" },
  { value: "doujin", label: "Doujin" },
  { value: "manhwa", label: "Manhwa" },
  { value: "manhua", label: "Manhua" },
];

function App() {
  const [category, setCategory] = useState("anime");
  const [type, setType] = useState("");
  const [query, setQuery] = useState("");

  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [minScore, setMinScore] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [favorites, setFavorites] = useState(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = window.localStorage.getItem("anime-watchlist");
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      console.error("Failed to load watchlist", err);
      return [];
    }
  });

  const currentTypeOptions = category === "anime" ? ANIME_TYPES : MANGA_TYPES;

  // Fetch top anime once when the component loads
  useEffect(() => {
    async function fetchTopAnime() {
      setLoading(true);
      setError("");
      setCategory("anime");
      setType("");
      setQuery("");
      setSelected(null);

      try {
        const params = new URLSearchParams({
          order_by: "score",
          sort: "desc",
          limit: "18",
        });

        const url = `https://api.jikan.moe/v4/anime?${params.toString()}`;

        const res = await fetch(url);
        if (!res.ok) {
          throw new Error("Failed to load top anime.");
        }

        const data = await res.json();
        setResults(data.data || []);
      } catch (err) {
        console.error(err);
        setError(err.message || "Could not load top anime.");
      } finally {
        setLoading(false);
      }
    }

    fetchTopAnime();
  }, []);

  // Save favorites to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem("anime-watchlist", JSON.stringify(favorites));
    } catch (err) {
      console.error("Failed to save watchlist", err);
    }
  }, [favorites]);

  async function handleSearch(e) {
    e.preventDefault();

    const trimmed = query.trim();
    if (!trimmed) {
      setError("Please type something to search.");
      setResults([]);
      setHasSearched(false);
      return;
    }

    setHasSearched(true);
    setLoading(true);
    setError("");
    setSelected(null);

    try {
      const params = new URLSearchParams({
        q: trimmed,
        sfw: "true",
        order_by: "score",
        sort: "desc",
        limit: "18",
      });

      if (type) {
        params.set("type", type);
      }

      const url = `https://api.jikan.moe/v4/${category}?${params.toString()}`;

      const res = await fetch(url);
      if (!res.ok) {
        throw new Error("API error, please try again in a bit.");
      }

      const data = await res.json();
      setResults(data.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setQuery("");
    setCategory("anime");
    setType("");
    setMinScore("");
    setResults([]);
    setSelected(null);
    setError("");
    setHasSearched(false);
  }

  function toggleFavorite(item) {
    setFavorites((prev) => {
      const exists = prev.some((fav) => fav.mal_id === item.mal_id);
      if (exists) {
        return prev.filter((fav) => fav.mal_id !== item.mal_id);
      }
      return [...prev, item];
    });
  }

  function getMeta(item) {
    const isAnime = category === "anime";
    const pieces = [];

    if (isAnime) {
      if (item.episodes != null) pieces.push(`${item.episodes} eps`);
    } else {
      if (item.chapters != null) pieces.push(`${item.chapters} ch`);
      if (item.volumes != null) pieces.push(`${item.volumes} vols`);
    }

    if (item.type) pieces.push(item.type);
    if (item.status) pieces.push(item.status);

    return pieces.join(" · ");
  }

  // Apply score filter on top of API results
  const filteredResults = results.filter((item) => {
    if (!minScore) return true; // no filter selected
    const score = item.score || 0;
    return score >= parseFloat(minScore);
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-indigo-950 to-purple-900 text-slate-100 flex items-start justify-center px-4 py-10">
      <div className="w-full max-w-6xl">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Anime &amp; Manga Search{" "}
            <span className="text-indigo-400">Explorer</span>
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl">
            Type a title, choose Anime or Manga, filter by type, and explore
            posters, ratings, and synopsis using the{" "}
            <a
              href="https://api.jikan.moe/v4/anime"
              target="_blank"
              rel="noreferrer"
              className="text-indigo-400 underline underline-offset-4"
            >
              Jikan API
            </a>
            .
          </p>
        </header>

        <form
          onSubmit={handleSearch}
          className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 md:p-6 mb-8 backdrop-blur"
        >
          <div className="flex flex-col md:flex-row gap-4 md:items-end">
            <div className="flex-1">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1 text-slate-400">
                Search title
              </label>
              <input
                type="text"
                placeholder="e.g. Attack on Titan, One Piece, Naruto..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="w-full md:w-40">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1 text-slate-400">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setType("");
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full md:w-48">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1 text-slate-400">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                {currentTypeOptions.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Score filter */}
            <div className="w-full md:w-40">
              <label className="block text-xs font-semibold uppercase tracking-[0.2em] mb-1 text-slate-400">
                Min score
              </label>
              <select
                value={minScore}
                onChange={(e) => setMinScore(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Any score</option>
                <option value="7">7+</option>
                <option value="8">8+</option>
                <option value="9">9+</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full md:w-auto inline-flex justify-center items-center rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2 text-sm font-semibold shadow-lg shadow-indigo-500/30 transition"
            >
              {loading ? "Searching..." : "Search"}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="w-full md:w-auto inline-flex justify-center items-center rounded-xl border border-slate-600 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition md:ml-2"
            >
              Clear
            </button>
          </div>

          {error && <p className="mt-3 text-xs text-rose-400">{error}</p>}
        </form>

        {/* Helper text before any valid search */}
        {!hasSearched && !loading && !error && results.length === 0 && (
          <p className="text-sm text-slate-400 mb-4">
            Try searching for something to see results.
          </p>
        )}

        {/* User searched, API returned nothing */}
        {hasSearched && !loading && !error && results.length === 0 && (
          <p className="text-sm text-slate-400 mb-4">
            No results found. Try a different search.
          </p>
        )}

        {/* Results exist, but score filter hides them all */}
        {hasSearched &&
          !loading &&
          !error &&
          results.length > 0 &&
          filteredResults.length === 0 && (
            <p className="text-sm text-slate-400 mb-4">
              No results match this score filter. Try lowering the minimum
              score.
            </p>
          )}

        {/* Results summary */}
        {results.length > 0 && (
          <p className="text-xs text-slate-400 mb-2">
            Showing {filteredResults.length} of {results.length} result
            {results.length !== 1 && "s"}. Click a card for details.
          </p>
        )}

        {/* Search results grid */}
        <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredResults.map((item) => {
            const imageUrl = item.images?.jpg?.image_url;
            const score = item.score;
            const year = item.year;
            const isFavorite = favorites.some(
              (fav) => fav.mal_id === item.mal_id
            );

            return (
              <div
                key={item.mal_id}
                onClick={() => setSelected(item)}
                className="group relative text-left bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/20 transition transform cursor-pointer"
              >
                {/* Star / Watchlist toggle */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFavorite(item);
                  }}
                  className="absolute right-2 top-2 z-10 rounded-full bg-slate-950/80 px-2 py-1 text-xs font-semibold text-amber-300 border border-slate-700 hover:bg-slate-900"
                >
                  {isFavorite ? "★ In Watchlist" : "☆ Add"}
                </button>

                {imageUrl && (
                  <div className="aspect-[2/3] overflow-hidden">
                    <img
                      src={imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}

                <div className="p-3 space-y-1.5">
                  <h3 className="text-sm font-semibold line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-[11px] text-slate-400 line-clamp-1">
                    {getMeta(item)}
                  </p>

                  <div className="flex items-center justify-between text-[11px] mt-1">
                    {score && (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        ⭐ <span>{score}</span>
                      </span>
                    )}
                    {year && <span className="text-slate-400">{year}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Watchlist section */}
        {favorites.length > 0 && (
          <div className="mt-10">
            <h2 className="text-lg font-semibold mb-2">⭐ Your Watchlist</h2>
            <p className="text-xs text-slate-400 mb-3">
              Saved titles stay here even if you refresh the page.
            </p>

            <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {favorites.map((item) => {
                const imageUrl = item.images?.jpg?.image_url;
                const score = item.score;
                const year = item.year;

                return (
                  <div
                    key={`fav-${item.mal_id}`}
                    onClick={() => setSelected(item)}
                    className="group relative text-left bg-slate-900/70 border border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/60 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/20 transition transform cursor-pointer"
                  >
                    {/* Remove from watchlist */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleFavorite(item);
                      }}
                      className="absolute right-2 top-2 z-10 rounded-full bg-slate-950/80 px-2 py-1 text-xs font-semibold text-amber-300 border border-slate-700 hover:bg-slate-900"
                    >
                      ★ Remove
                    </button>

                    {imageUrl && (
                      <div className="aspect-[2/3] overflow-hidden">
                        <img
                          src={imageUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}

                    <div className="p-3 space-y-1.5">
                      <h3 className="text-sm font-semibold line-clamp-2">
                        {item.title}
                      </h3>

                      <p className="text-[11px] text-slate-400 line-clamp-1">
                        {getMeta(item)}
                      </p>

                      <div className="flex items-center justify-between text-[11px] mt-1">
                        {score && (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            ⭐ <span>{score}</span>
                          </span>
                        )}
                        {year && <span className="text-slate-400">{year}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Modal */}
        {selected && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
            {/* Modal container */}
            <div className="w-full max-w-3xl max-h-[90vh] bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              {/* Header */}
              <div className="flex justify-between items-center px-5 py-3 border-b border-slate-800 shrink-0">
                <h2 className="text-lg font-semibold">{selected.title}</h2>
                <button
                  onClick={() => setSelected(null)}
                  className="text-sm text-slate-400 hover:text-slate-100"
                >
                  ✕ Close
                </button>
              </div>

              {/* Scrollable body */}
              <div className="flex-1 overflow-y-auto p-5">
                <div className="flex flex-col md:flex-row gap-5">
                  {selected.images?.jpg?.large_image_url && (
                    <img
                      src={selected.images.jpg.large_image_url}
                      alt={selected.title}
                      className="w-full md:w-56 rounded-xl object-cover shrink-0"
                    />
                  )}

                  <div className="flex-1 space-y-3 text-sm">
                    <p className="text-slate-300 whitespace-pre-line">
                      {selected.synopsis || "No synopsis available."}
                    </p>

                    <div className="text-xs text-slate-400 space-y-1">
                      <p>
                        <span className="font-semibold text-slate-300">
                          Type:
                        </span>{" "}
                        {selected.type || "N/A"}
                      </p>

                      {category === "anime" && (
                        <>
                          <p>
                            <span className="font-semibold text-slate-300">
                              Episodes:
                            </span>{" "}
                            {selected.episodes ?? "?"}
                          </p>
                          <p>
                            <span className="font-semibold text-slate-300">
                              Duration:
                            </span>{" "}
                            {selected.duration || "N/A"}
                          </p>
                        </>
                      )}

                      {category === "manga" && (
                        <>
                          <p>
                            <span className="font-semibold text-slate-300">
                              Chapters:
                            </span>{" "}
                            {selected.chapters ?? "?"}
                          </p>
                          <p>
                            <span className="font-semibold text-slate-300">
                              Volumes:
                            </span>{" "}
                            {selected.volumes ?? "?"}
                          </p>
                        </>
                      )}

                      <p>
                        <span className="font-semibold text-slate-300">
                          Status:
                        </span>{" "}
                        {selected.status || "N/A"}
                      </p>

                      {selected.score && (
                        <p>
                          <span className="font-semibold text-slate-300">
                            Score:
                          </span>{" "}
                          {selected.score} / 10
                        </p>
                      )}

                      {selected.genres && selected.genres.length > 0 && (
                        <p>
                          <span className="font-semibold text-slate-300">
                            Genres:
                          </span>{" "}
                          {selected.genres.map((g) => g.name).join(", ")}
                        </p>
                      )}

                      {selected.url && (
                        <p className="pt-1">
                          <a
                            href={selected.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-indigo-400 underline underline-offset-4"
                          >
                            View on MyAnimeList →
                          </a>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
