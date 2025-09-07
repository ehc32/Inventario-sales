export function parsePagination(q: any) {
  const page = Math.max(1, Number(q.page ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(q.pageSize ?? 20)));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip, take: pageSize };
}

export function buildPageMeta(total: number, page: number, pageSize: number) {
	const totalPages = Math.max(1, Math.ceil(total / pageSize));
	return { total, page, pageSize, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
}

export type PageResponse<T> = { status: number; message: string; data: T[]; meta: ReturnType<typeof buildPageMeta> };
