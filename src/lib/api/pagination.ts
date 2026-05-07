export interface PaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
  ordering?: string;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

type BackendPaginationMeta = Record<string, unknown> | null | undefined;

function numberFromMeta(
  meta: BackendPaginationMeta,
  keys: string[],
  fallback: number,
) {
  if (!meta) {
    return fallback;
  }

  for (const key of keys) {
    const value = meta[key];
    if (typeof value === "number" && Number.isFinite(value)) {
      return value;
    }
  }

  return fallback;
}

export function createPaginationParams({
  page = 1,
  pageSize = 20,
  search,
  ordering,
}: PaginationParams = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("page_size", String(pageSize));

  if (search) {
    params.set("search", search);
  }

  if (ordering) {
    params.set("ordering", ordering);
  }

  return params;
}

export function appendPaginationParams(
  endpoint: string,
  params?: PaginationParams,
) {
  if (!params) {
    return endpoint;
  }

  const query = createPaginationParams(params).toString();
  const separator = endpoint.includes("?") ? "&" : "?";
  return query ? `${endpoint}${separator}${query}` : endpoint;
}

export function normalizePaginationMeta(
  meta: BackendPaginationMeta,
): PaginationMeta {
  const page = numberFromMeta(meta, ["page", "current_page"], 1);
  const pageSize = numberFromMeta(meta, ["page_size", "pageSize", "limit"], 20);
  const total = numberFromMeta(meta, ["total", "count", "total_count"], 0);
  const totalPages = numberFromMeta(
    meta,
    ["total_pages", "totalPages"],
    Math.max(1, Math.ceil(total / pageSize)),
  );

  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function getNextPageParam(meta: BackendPaginationMeta) {
  const pagination = normalizePaginationMeta(meta);
  return pagination.hasNextPage ? pagination.page + 1 : undefined;
}

export function getPreviousPageParam(meta: BackendPaginationMeta) {
  const pagination = normalizePaginationMeta(meta);
  return pagination.hasPreviousPage ? pagination.page - 1 : undefined;
}
