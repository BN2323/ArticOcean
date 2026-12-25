import ArticleCard from "@/components/ArticleCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import StateMessage from "@/components/StateMessage";
import ThreadRow from "@/components/ThreadRow";
import { errorText } from "@/lib/api";

const LoadingPosts = () => (
  <div role="status" aria-label="Loading articles" className="divide-y">
    {[1, 2, 3].map((n) => (
      <ThreadRow key={n} className="px-4 py-5 sm:px-6" avatar={<Skeleton className="h-10 w-10 rounded-full" />}>
        <Skeleton className="h-4 w-32" />
        <Skeleton className="mt-3 h-5 w-4/5" />
        <Skeleton className="mt-3 h-4 w-full" />
      </ThreadRow>
    ))}
  </div>
);

// Takes what useArticles returns, plus what to show when there is nothing.
// hideAuthor: for profiles, where every article has the same writer.
const ArticleList = ({ articles, loading, error, onRetry, empty, hasMore, loadingMore, moreFailed, onMore, hideAuthor }) => {
  if (loading) return <LoadingPosts />;
  if (error) {
    return (
      <StateMessage title="The articles didn't load" action={<Button variant="outline" onClick={() => onRetry()}>Try again</Button>}>
        {errorText(error)}
      </StateMessage>
    );
  }
  if (!articles.length) return empty;

  return (
    <>
      <div className="divide-y">
        {articles.map((article) => <ArticleCard key={article.id} article={article} hideAuthor={hideAuthor} />)}
      </div>
      {hasMore && (
        <div className="border-t px-4 py-6 text-center">
          {moreFailed && <p role="alert" className="mb-3">More articles didn't load. Check your connection.</p>}
          <Button variant="outline" size="lg" disabled={loadingMore} onClick={() => onMore()}>
            {loadingMore ? "Loading..." : moreFailed ? "Try again" : "Show more articles"}
          </Button>
        </div>
      )}
    </>
  );
};

export default ArticleList;
