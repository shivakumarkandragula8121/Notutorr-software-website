import { Request } from 'express';

export interface PaginatedResult<T> {
  total: number;
  data: T[];
  page?: number;
  limit?: number;
  totalPages?: number;
}

/**
 * Applies optional server-side pagination when `page` or `limit` query params are supplied.
 * Preserves full-array response for legacy callers that omit both parameters.
 */
export function paginateList<T>(list: T[], query: Request['query']): PaginatedResult<T> {
  const hasPagination = query.page !== undefined || query.limit !== undefined;
  if (!hasPagination) {
    return {
      total: list.length,
      data: list,
    };
  }

  const page = Math.max(1, parseInt(String(query.page || '1'), 10) || 1);
  const limit = Math.min(200, Math.max(1, parseInt(String(query.limit || '50'), 10) || 50));
  const start = (page - 1) * limit;

  return {
    total: list.length,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
    data: list.slice(start, start + limit),
  };
}
