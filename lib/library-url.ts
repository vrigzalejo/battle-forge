export function buildLibraryHref(path: "/matchups" | "/characters", page: number, query: string) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  const q = query.trim();
  if (q) params.set("q", q);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export function readLibraryPage(raw: string | null) {
  return Math.max(1, Number.parseInt(raw || "1", 10) || 1);
}
