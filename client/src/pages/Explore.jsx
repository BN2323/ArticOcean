import { Link, useSearchParams } from "react-router-dom";
import ArticleList from "@/components/ArticleList";
import Column from "@/components/Column";
import { PopularTags, PopularWriters, SearchForm } from "@/components/Discover";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";
import { useTitle } from "@/hooks/use-title";
import { useArticles } from "@/lib/articles";

// The search and tag live in the address, so results can be shared and Back works.
const Explore = () => {
  const [params] = useSearchParams();
  const q = params.get("q")?.trim() ?? "";
  const tag = params.get("tag") ?? "";
  const filtering = Boolean(q || tag);
  const list = useArticles("/feed", { ...(q && { q }), ...(tag && { tag }), sort: filtering ? "latest" : "trending" });
  const heading = q ? `Results for "${q}"` : `#${tag}`;
  useTitle(filtering ? heading : "Explore");

  return (
    <Column title="Explore">
      <SearchForm q={q} className="m-4 sm:mx-6" />
      {filtering ? (
        <div className="flex items-center justify-between gap-3 border-b px-4 pb-4 sm:px-6">
          <h2 className="min-w-0 break-words text-xl">{heading}</h2>
          <Button asChild variant="outline" size="sm"><Link to="/explore">Clear</Link></Button>
        </div>
      ) : (
        <>
          <PopularWriters />
          <PopularTags />
          <h2 className="border-t px-4 pt-5 text-base sm:px-6">Most liked articles</h2>
        </>
      )}
      <ArticleList
        {...list}
        empty={
          filtering ? (
            <StateMessage title="No articles found" action={<Button asChild variant="outline"><Link to="/explore">Show all articles</Link></Button>}>
              {q ? "Check the spelling, or try fewer words." : "Nobody has published with this tag yet."}
            </StateMessage>
          ) : (
            <StateMessage title="No articles yet" action={<Button asChild><Link to="/write">Start writing</Link></Button>}>
              Popular articles will appear here.
            </StateMessage>
          )
        }
      />
    </Column>
  );
};

export default Explore;
