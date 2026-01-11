import React, { useState, useEffect, useCallback } from "react";

const MovieDiscoveryApp = () => {
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [cache, setCache] = useState({});
  const [category, setCategory] = useState("popular");
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState(null);

  const API_KEY = "36986e17fe9d934db564e763720335fd";
  const BASE_URL = "https://api.themoviedb.org/3";
  const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

  // Fetch genres on mount
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await fetch(
          `${BASE_URL}/genre/movie/list?api_key=${API_KEY}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch genres");
        }

        const data = await response.json();
        setGenres(data.genres || []); // safe fallback
      } catch (err) {
        console.error("Failed to fetch genres:", err.message);
        // Optional: setError("Could not load genres");
      }
    };

    fetchGenres();
  }, []);

  // Cache management
  const getCacheKey = (query, page, cat, genre) =>
    `${cat}-${query || "none"}-${page}-${genre || "none"}`;

  // Memoized fetchMovies
  const fetchMovies = useCallback(
    async (query = "", page = 1, cat = "popular", genre = null) => {
      const cacheKey = getCacheKey(query, page, cat, genre);

      // Use cached data if available
      if (cache[cacheKey]) {
        setMovies(cache[cacheKey].results || []);
        setTotalPages(cache[cacheKey].total_pages || 1);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        let url;
        if (query) {
          url = `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
            query
          )}&page=${page}`;
        } else if (genre) {
          url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genre}&page=${page}&sort_by=popularity.desc`;
        } else {
          url = `${BASE_URL}/movie/${cat}?api_key=${API_KEY}&page=${page}`;
        }

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error("Failed to fetch movies. Please try again.");
        }

        const data = await response.json();

        // Cache the result
        setCache((prev) => ({
          ...prev,
          [cacheKey]: data,
        }));

        setMovies(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
      } catch (err) {
        setError(err.message);
        setMovies([]);
      } finally {
        setLoading(false);
      }
    },
    [cache] // depend on cache state
  );

  // Memoized fetchMovieDetails
  const fetchMovieDetails = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=credits,videos`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch movie details");
      }

      const data = await response.json();
      setSelectedMovie(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch movies when dependencies change
  useEffect(() => {
    fetchMovies(searchQuery, currentPage, category, selectedGenre);
  }, [searchQuery, currentPage, category, selectedGenre, fetchMovies]);

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    setCategory("popular");
    setSelectedGenre(null);
    fetchMovies(searchQuery, 1, "popular", null);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setCurrentPage(1);
    setSearchQuery("");
    setSelectedGenre(null);
    fetchMovies("", 1, cat, null);
  };

  const handleGenreChange = (genreId) => {
    setSelectedGenre(genreId);
    setCurrentPage(1);
    setSearchQuery("");
    setCategory("popular");
    fetchMovies("", 1, "popular", genreId);
  };

  const getGenreNames = (genreIds) => {
    return genreIds
      .map((id) => genres.find((g) => g.id === id)?.name)
      .filter(Boolean)
      .slice(0, 3)
      .join(", ");
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-900 via-red-950 to-black text-white relative overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-red-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-yellow-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-orange-600 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-blob animation-delay-4000"></div>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        .animate-shimmer {
          animation: shimmer 2s infinite linear;
          background: linear-gradient(to right, #1f2937 0%, #374151 50%, #1f2937 100%);
          background-size: 1000px 100%;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>

      {/* Header */}
      <header className="z-10 bg-black/30 backdrop-blur-xl border-b border-red-900/20 sticky top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold bg-linear-to-r from-red-500 via-yellow-500 to-orange-500 bg-clip-text text-transparent flex items-center gap-3">
              <svg
                className="w-10 h-10 text-red-500"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
              </svg>
              CinemaHub
            </h1>
            <div className="text-sm text-gray-400">
              {Object.keys(cache).length} cached queries
            </div>
          </div>

          {/* Search Bar */}
          <div className="mb-4">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch(e)}
                placeholder="Search for movies..."
                className="w-full px-6 py-4 bg-white/10 backdrop-blur-md border border-red-900/30 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500/50 transition-all"
              />
              <button
                onClick={handleSearch}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-linear-to-r from-red-600 to-orange-600 px-6 py-2 rounded-xl hover:from-red-500 hover:to-orange-500 transition-all hover:scale-105 shadow-lg shadow-red-500/30"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Categories */}
          <div className="flex gap-3 mb-4 overflow-x-auto pb-2">
            {["popular", "top_rated", "upcoming", "now_playing"].map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-6 py-2 rounded-xl backdrop-blur-sm transition-all whitespace-nowrap hover:scale-105 ${
                  category === cat && !searchQuery && !selectedGenre
                    ? "bg-linear-to-r from-red-600 to-orange-600 text-white shadow-lg shadow-red-500/50"
                    : "bg-white/10 hover:bg-white/20 border border-red-900/30"
                }`}
              >
                {cat.replace("_", " ").toUpperCase()}
              </button>
            ))}
          </div>

          {/* Genres */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {genres.slice(0, 8).map((genre) => (
              <button
                key={genre.id}
                onClick={() => handleGenreChange(genre.id)}
                className={`px-4 py-1.5 text-sm rounded-lg backdrop-blur-sm transition-all whitespace-nowrap hover:scale-105 ${
                  selectedGenre === genre.id
                    ? "bg-linear-to-r from-yellow-600 to-orange-600 text-white shadow-lg"
                    : "bg-white/5 hover:bg-white/10 border border-red-900/20"
                }`}
              >
                {genre.name}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 relative z-10">
        {/* Error State */}
        {error && (
          <div className="bg-red-500/20 backdrop-blur-xl border border-red-500/50 rounded-2xl p-6 mb-6 animate-fadeIn">
            <div className="flex items-center gap-3">
              <svg
                className="w-6 h-6 text-red-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div>
                <h3 className="font-semibold text-red-400">Error</h3>
                <p className="text-red-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="animate-fadeIn"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="bg-white/5 backdrop-blur-sm rounded-2xl overflow-hidden border border-red-900/20">
                  <div className="aspect-2/3 bg-linear-to-br from-gray-800 to-gray-900 animate-shimmer"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-800 rounded animate-shimmer"></div>
                    <div className="h-3 bg-gray-800 rounded w-2/3 animate-shimmer"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Movies Grid */}
        {!loading && movies.length > 0 && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {movies.map((movie, idx) => (
                <div
                  key={movie.id}
                  onClick={() => fetchMovieDetails(movie.id)}
                  className="group cursor-pointer animate-fadeIn"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <div className="bg-white/5 backdrop-blur-md rounded-2xl overflow-hidden border border-red-900/20 hover:border-red-500/50 transition-all hover:scale-105 hover:shadow-2xl hover:shadow-red-500/20">
                    <div className="relative aspect-2/3 overflow-hidden">
                      {movie.poster_path ? (
                        <img
                          src={`${IMAGE_BASE}${movie.poster_path}`}
                          alt={movie.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-linear-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                          <svg
                            className="w-16 h-16 text-gray-600"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-lg flex items-center gap-1">
                        <svg
                          className="w-4 h-4 text-yellow-500"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm font-bold">
                          {movie.vote_average?.toFixed(1) || "N/A"}
                        </span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-sm mb-1 line-clamp-1 group-hover:text-red-400 transition-colors">
                        {movie.title}
                      </h3>
                      <p className="text-xs text-gray-400 mb-2">
                        {movie.release_date?.split("-")[0] || "N/A"}
                      </p>
                      <p className="text-xs text-yellow-500">
                        {getGenreNames(movie.genre_ids || [])}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-2 mt-12">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className={`px-6 py-3 rounded-xl backdrop-blur-md transition-all ${
                  currentPage === 1
                    ? "bg-white/5 opacity-50 cursor-not-allowed"
                    : "bg-white/10 hover:bg-white/20 hover:scale-105 border border-red-900/30"
                }`}
              >
                Previous
              </button>

              <div className="flex gap-2">
                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                  const pageNum = currentPage - 2 + i;
                  if (pageNum < 1 || pageNum > totalPages) return null;

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-4 py-3 rounded-xl backdrop-blur-md transition-all hover:scale-105 ${
                        currentPage === pageNum
                          ? "bg-linear-to-r from-red-600 to-orange-600 shadow-lg shadow-red-500/50"
                          : "bg-white/10 hover:bg-white/20 border border-red-900/30"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className={`px-6 py-3 rounded-xl backdrop-blur-md transition-all ${
                  currentPage === totalPages
                    ? "bg-white/5 opacity-50 cursor-not-allowed"
                    : "bg-white/10 hover:bg-white/20 hover:scale-105 border border-red-900/30"
                }`}
              >
                Next
              </button>
            </div>

            <p className="text-center text-gray-400 text-sm mt-4">
              Page {currentPage} of {totalPages}
            </p>
          </>
        )}

        {/* No Results */}
        {!loading && movies.length === 0 && !error && (
          <div className="text-center py-20">
            <svg
              className="w-24 h-24 mx-auto text-gray-600 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              No movies found
            </h3>
            <p className="text-gray-500">
              Try adjusting your search or filters
            </p>
          </div>
        )}
      </main>

      {/* Movie Details Modal */}
      {selectedMovie && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setSelectedMovie(null)}
        >
          <div
            className="bg-linear-to-br from-gray-900/95 to-black/95 backdrop-blur-2xl rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-red-900/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              {selectedMovie.backdrop_path && (
                <div className="relative h-96 overflow-hidden rounded-t-3xl">
                  <img
                    src={`https://image.tmdb.org/t/p/original${selectedMovie.backdrop_path}`}
                    alt={selectedMovie.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-gray-900 via-gray-900/50 to-transparent"></div>
                </div>
              )}
              <button
                onClick={() => setSelectedMovie(null)}
                className="absolute top-4 right-4 bg-black/50 backdrop-blur-md p-3 rounded-full hover:bg-red-600 transition-all hover:scale-110"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div className="p-8 -mt-32 relative z-10">
              <div className="flex flex-col lg:flex-row gap-6 mb-6">
                {selectedMovie.poster_path && (
                  <img
                    src={`${IMAGE_BASE}${selectedMovie.poster_path}`}
                    alt={selectedMovie.title}
                    className="w-48 rounded-2xl shadow-2xl border-4 border-red-900/30"
                  />
                )}
                <div className="flex-1">
                  <h2 className="text-4xl font-bold mb-2 bg-linear-to-r from-red-400 to-orange-400 bg-clip-text text-transparent">
                    {selectedMovie.title}
                  </h2>
                  <p className="text-gray-400 mb-4">{selectedMovie.tagline}</p>

                  <div className="flex flex-wrap gap-4 mb-4">
                    <div className="flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-lg">
                      <svg
                        className="w-5 h-5 text-yellow-500"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      <span className="font-bold">
                        {selectedMovie.vote_average?.toFixed(1) || "N/A"}
                      </span>
                      <span className="text-sm text-gray-400">
                        ({selectedMovie.vote_count || 0} votes)
                      </span>
                    </div>

                    <div className="bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                      <span className="text-sm">
                        Runtime: {selectedMovie.runtime || "N/A"} min
                      </span>
                    </div>

                    <div className="bg-white/10 px-4 py-2 rounded-lg backdrop-blur-sm">
                      <span className="text-sm">
                        {selectedMovie.release_date || "N/A"}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedMovie.genres?.map((genre) => (
                      <span
                        key={genre.id}
                        className="bg-red-600/30 px-3 py-1 rounded-lg text-sm border border-red-500/50"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-xl font-semibold mb-3 text-red-400">
                  Overview
                </h3>
                <p className="text-gray-300 leading-relaxed">
                  {selectedMovie.overview || "No overview available."}
                </p>
              </div>

              {selectedMovie.credits?.cast &&
                selectedMovie.credits.cast.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-xl font-semibold mb-3 text-red-400">
                      Top Cast
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedMovie.credits.cast.slice(0, 8).map((actor) => (
                        <div
                          key={actor.id}
                          className="bg-white/5 backdrop-blur-sm rounded-xl p-3 border border-red-900/20"
                        >
                          {actor.profile_path ? (
                            <img
                              src={`${IMAGE_BASE}${actor.profile_path}`}
                              alt={actor.name}
                              className="w-full aspect-square object-cover rounded-lg mb-2"
                            />
                          ) : (
                            <div className="w-full aspect-square bg-gray-800 rounded-lg mb-2 flex items-center justify-center">
                              <svg
                                className="w-12 h-12 text-gray-600"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </div>
                          )}
                          <p className="font-semibold text-sm">{actor.name}</p>
                          <p className="text-xs text-gray-400">
                            {actor.character}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              {selectedMovie.production_companies?.length > 0 && (
                <div>
                  <h3 className="text-xl font-semibold mb-3 text-red-400">
                    Production Companies
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {selectedMovie.production_companies.map((company) => (
                      <div
                        key={company.id}
                        className="bg-white/5 backdrop-blur-sm px-4 py-2 rounded-lg border border-red-900/20"
                      >
                        {company.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieDiscoveryApp;
