import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "./api";

// The API gives a cursor for lists sorted by date, and page numbers for the rest.
const nextPage = ({ headers }, { page }) => {
  if (headers["x-next-cursor"]) return { cursor: headers["x-next-cursor"] };
  return page && page < Number(headers["x-total-pages"]) ? { page: page + 1 } : undefined;
};

// Any list the API sends in pages: articles, drafts and comments.
export const usePaged = ({ queryKey, path, params, toItem = (item) => item, enabled }) => {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: async ({ pageParam }) => {
      const res = await api.get(path, { params: { ...params, ...pageParam } });
      return { items: res.data.map(toItem), next: nextPage(res, pageParam) };
    },
    initialPageParam: { page: 1 },
    getNextPageParam: (last) => last.next,
    enabled,
    retry: 1,
  });

  // New items can shift page numbers and repeat a row, so keep each id once.
  const all = query.data?.pages.flatMap((page) => page.items) ?? [];
  return { query, items: [...new Map(all.map((item) => [item.id, item])).values()] };
};

// Edits a cached list. change(items, isLastPage) returns the new items.
export const changeItems = (data, change) =>
  data && { ...data, pages: data.pages.map((page, i) => ({ ...page, items: change(page.items, i === data.pages.length - 1) })) };
