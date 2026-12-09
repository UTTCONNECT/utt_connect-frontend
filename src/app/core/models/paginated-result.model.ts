export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PageQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export const EMPTY_PAGE = <T>(limit = 20): PaginatedResult<T> => ({
  data: [],
  total: 0,
  page: 1,
  limit,
  totalPages: 0,
});
