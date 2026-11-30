export const DEFAULT_PAGE_SIZE = 10;

export function parsePagination(url: URL) {
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1);
  const rawSize = Number.parseInt(url.searchParams.get("pageSize") || String(DEFAULT_PAGE_SIZE), 10) || DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(50, Math.max(1, rawSize));
  return {
    page,
    pageSize,
    skip: (page - 1) * pageSize,
  };
}

export function parseSearch(url: URL) {
  return (url.searchParams.get("q") || "").trim().slice(0, 80);
}

export function formatSavedAt(savedAt: number) {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(savedAt));
  } catch {
    return new Date(savedAt).toLocaleString();
  }
}

export type PageResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function pageResult<T>(items: T[], total: number, page: number, pageSize: number): PageResult<T> {
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
