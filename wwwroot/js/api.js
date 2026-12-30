export async function loadLocales() {
  const res = await fetch("/api/locales");
  if (!res.ok) throw new Error("Failed to load regions.");
  return res.json();
}

export async function fetchMovies({ locale, seed, page, pageSize, likes, reviews }) {
  const params = new URLSearchParams({
    locale,
    seed: seed || "0",
    page: String(page),
    pageSize: String(pageSize),
    likes: String(likes),
    reviews: String(reviews)
  });
  const res = await fetch(`/api/movies?${params}`);
  if (!res.ok) throw new Error(`API error (${res.status})`);
  return res.json();
}
