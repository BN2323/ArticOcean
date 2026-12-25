import mapArticleToCard from "@/utils/mapArticleToCard";
import { changeItems, usePaged } from "./paged";
import { useSession } from "./session";

// Any list of articles. Returns what <ArticleList> needs.
export const useArticles = (path, params = {}, { enabled = true } = {}) => {
  const { user } = useSession();
  const { query, items } = usePaged({
    queryKey: ["articles", path, params, user?.id],
    path,
    params,
    toItem: mapArticleToCard,
    enabled,
  });

  return {
    articles: items,
    loading: query.isPending,
    error: query.data ? null : query.error,
    onRetry: query.refetch,
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    moreFailed: query.isFetchNextPageError,
    onMore: query.fetchNextPage,
  };
};

// Updates one article everywhere it is already on screen or cached.
export const patchArticle = (client, id, changes) => {
  const patch = (article) => (article.id === id ? { ...article, ...changes } : article);
  client.setQueriesData({ queryKey: ["articles"] }, (data) => changeItems(data, (items) => items.map(patch)));
  client.setQueriesData({ queryKey: ["article"] }, (data) => data && patch(data));
};

// After writing, editing or deleting, every list may be out of date.
export const refreshArticles = (client) =>
  Promise.all(["articles", "drafts", "tags", "profile"].map((key) => client.invalidateQueries({ queryKey: [key] })));
