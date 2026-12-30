export const STYLE_RULES = [
  {
    style: "tecktonik-electro",
    titleWords: ["tecktonik", "tektonic", "electro", "club", "rave", "hyper", "voltage", "laser", "turbo", "flash", "pulse", "strobe", "sonic", "dance", "neon", "party", "electric"],
    genres: ["music", "musical"],
    filters: ["cyber-cool"]
  },
  {
    style: "cyber-rock",
    titleWords: ["cyber", "matrix", "metal", "machine", "iron", "chrome", "grid", "protocol", "system", "overdrive", "circuit", "digital", "code"],
    genres: ["cyberpunk", "sci-fi", "science fiction"],
    filters: []
  },
  {
    style: "drum-and-bass",
    titleWords: ["rush", "chase", "escape", "velocity", "sprint", "speed", "adrenaline", "nitro", "fast", "run", "runner", "break"],
    genres: ["action"],
    filters: []
  },
  {
    style: "phonk-drift",
    titleWords: ["drift", "night", "street", "midnight", "smoke", "burn", "race", "underground", "tokyo", "ghost", "shadow", "rider"],
    genres: ["sports"],
    filters: []
  },
  {
    style: "electric-rock",
    titleWords: ["fire", "fury", "rebel", "storm", "crash", "ignite", "edge", "volt", "power", "rage", "wild", "thunder", "rock"],
    genres: [],
    filters: ["high-contrast"]
  },
  {
    style: "tectonic-deep",
    titleWords: ["titan", "quake", "earthquake", "volcano", "abyss", "collapse", "monolith", "void", "doom", "rift", "extinction", "crater"],
    genres: ["disaster", "horror"],
    filters: []
  },
  {
    style: "orchestral-epic",
    titleWords: ["empire", "crown", "king", "queen", "throne", "war", "legend", "dragon", "chronicle", "destiny", "hero", "sword", "return", "rise", "fallen", "battle"],
    genres: ["war", "history", "epic", "fantasy"],
    filters: []
  },
  {
    style: "synthwave",
    titleWords: ["future", "virtual", "signal", "data", "retro", "space", "orbit", "star"],
    genres: [],
    filters: []
  },
  {
    style: "hiphop-boombap",
    titleWords: ["hustle", "block", "mic", "concrete", "hood", "flow", "bounce", "crew"],
    genres: [],
    filters: []
  },
  {
    style: "jazz-lounge",
    titleWords: ["jazz", "velvet", "detective", "bourbon", "cafe", "hotel", "silver", "glass"],
    genres: ["noir", "mystery"],
    filters: ["noir"]
  },
  {
    style: "blues-soul",
    titleWords: ["blues", "broken", "rain", "trouble", "highway", "dust", "soul", "alone", "crossroad", "whiskey"],
    genres: ["crime"],
    filters: []
  },
  {
    style: "funk-groove",
    titleWords: ["beat", "groove", "disco", "shine", "gold", "summer", "funk", "heist", "trick", "jive"],
    genres: ["comedy"],
    filters: []
  },
  {
    style: "bossa-latin",
    titleWords: ["rio", "sun", "beach", "harbor", "tropical", "breeze", "island", "samba", "copa", "fiesta", "warm", "sunset", "paradise"],
    genres: ["romance"],
    filters: []
  },
  {
    style: "classical-waltz",
    titleWords: ["waltz", "ball", "palace", "letter", "promise", "mirror", "memory", "autumn", "rose", "swan", "candle", "garden", "dream"],
    genres: ["drama", "biography"],
    filters: []
  },
  {
    style: "country-acoustic",
    titleWords: ["road", "home", "heart", "river", "field", "wood", "cabin", "canyon", "horse", "valley", "morning", "sunday", "porch", "west"],
    genres: ["western", "family", "adventure"],
    filters: ["warm-vintage"]
  },
  {
    style: "lofi-chill",
    titleWords: ["coffee", "window", "notebook", "late", "quiet", "train", "cozy", "study", "paper", "snow", "slow", "echo", "whisper"],
    genres: ["documentary", "animation", "indie"],
    filters: []
  }
];

export const FALLBACK_POOL = STYLE_RULES.map((r) => r.style);

export const COMPOSITIONS = {
  "tecktonik-electro": { chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]],     melody: [12, 12, 15, 14, 12, 10, 12, 19] },
  "cyber-rock":        { chords: [[0, 7, 12], [-1, 6, 11], [-4, 3, 8], [-2, 5, 10]],   melody: [12, 13, 12, 7, 12, 15, 14, 12] },
  "drum-and-bass":     { chords: [[0, 3, 7, 10], [-4, 0, 3, 7], [-7, -4, 0, 3], [-2, 2, 5, 9]], melody: [12, 15, 17, 15, 14, 12, 10, 12] },
  "phonk-drift":       { chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-1, 3, 7]],       melody: [12, 15, 12, 10, 12, 16, 15, 12] },
  "electric-rock":     { chords: [[0, 7, 12], [-4, 3, 8], [-2, 5, 10], [-5, 2, 7]],    melody: [12, 12, 15, 14, 12, 10, 12, 7] },
  "tectonic-deep":     { chords: [[0, 3, 7], [-1, 3, 7], [-4, 0, 3], [-5, -2, 2]],     melody: [7, 3, 2, 0, 3, 2, 1, 0] },
  "orchestral-epic":   { chords: [[0, 3, 7, 12], [-4, 0, 3, 7], [-9, -5, -2, 3], [-2, 2, 5, 10]], melody: [12, 14, 15, 19, 17, 15, 14, 12] },
  "synthwave":         { chords: [[-3, 0, 4, 7], [-7, -3, 0, 4], [0, 4, 7, 11], [-5, -1, 2, 7]], melody: [16, 14, 12, 11, 12, 14, 16, 19] },
  "hiphop-boombap":    { chords: [[0, 3, 7, 10], [-7, -4, 0, 3], [-4, 0, 3, 7], [-5, -2, 2, 5]], melody: [12, 10, 7, 10, 12, 7, 5, 3] },
  "jazz-lounge":       { chords: [[2, 5, 9, 12], [-5, -1, 2, 5], [0, 4, 7, 11], [-3, 0, 4, 7]], melody: [14, 12, 11, 9, 10, 9, 7, 4] },
  "blues-soul":        { chords: [[0, 4, 7, 10], [5, 9, 12, 15], [0, 4, 7, 10], [7, 11, 14, 17]], melody: [12, 15, 14, 12, 10, 7, 10, 12] },
  "funk-groove":       { chords: [[0, 3, 7, 10], [-7, -3, 0, 5], [-5, -2, 2, 5], [0, 3, 7, 10]], melody: [12, 10, 7, 10, 12, 15, 14, 12] },
  "bossa-latin":       { chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], melody: [11, 12, 14, 11, 9, 11, 7, 4] },
  "classical-waltz":   { chords: [[0, 4, 7, 12], [-7, -3, 0, 4], [-5, -1, 2, 7], [0, 4, 7, 12]], melody: [12, 16, 19, 17, 16, 14, 12, 11] },
  "country-acoustic":  { chords: [[0, 4, 7, 12], [-5, -1, 2, 7], [-3, 0, 4, 9], [-7, -3, 0, 5]], melody: [7, 9, 12, 14, 12, 9, 7, 4] },
  "lofi-chill":        { chords: [[0, 4, 7, 11], [-3, 0, 4, 9], [-7, -3, 0, 4], [-5, -1, 2, 7]], melody: [11, 9, 7, 4, 7, 9, 12, 7] }
};

export function pickStyle(movie, rng) {
  const titleLower = (movie.title || "").toLowerCase();
  const genreLower = (movie.genre || "").toLowerCase();
  const filter = (movie.trailer?.filterPreset || "").toLowerCase();

  for (const rule of STYLE_RULES) {
    if (rule.titleWords.some((w) => titleLower.includes(w))) return rule.style;
  }
  for (const rule of STYLE_RULES) {
    if (rule.genres.some((g) => genreLower.includes(g))) return rule.style;
  }
  for (const rule of STYLE_RULES) {
    if (rule.filters.includes(filter)) return rule.style;
  }
  return FALLBACK_POOL[Math.floor(rng() * FALLBACK_POOL.length)];
}
