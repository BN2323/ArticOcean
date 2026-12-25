import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import ConfirmDelete from "@/components/ConfirmDelete";
import StateMessage from "@/components/StateMessage";
import TimeAgo from "@/components/TimeAgo";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { errorText } from "@/lib/api";
import { refreshArticles } from "@/lib/articles";
import { usePaged } from "@/lib/paged";
import { useSession } from "@/lib/session";
import { deleteArticle } from "@/services/articleService";

// Used on the Drafts page and in the writer's own profile.
const DraftList = () => {
  const client = useQueryClient();
  const { user } = useSession();
  const { query, items: drafts } = usePaged({ queryKey: ["drafts", user?.id], path: "/article/drafts" });

  const remove = async (id) => {
    await deleteArticle(id);
    await refreshArticles(client);
  };

  return (
    <>
      {query.isPending && <Skeleton role="status" aria-label="Loading drafts" className="m-6 h-24" />}
      {query.isError && !query.data && (
        <StateMessage title="Your drafts didn't load" action={<Button variant="outline" onClick={() => query.refetch()}>Try again</Button>}>
          {errorText(query.error)}
        </StateMessage>
      )}
      {query.data && !drafts.length && (
        <StateMessage title="No drafts" action={<Button asChild><Link to="/write">Start writing</Link></Button>}>
          Anything you start writing is saved here until you publish it. Only you can see it.
        </StateMessage>
      )}

      {drafts.length > 0 && <ul className="divide-y px-4 sm:px-6">
        {drafts.map((draft) => (
          <li key={draft.id} className="flex items-center justify-between gap-4 py-5">
            <Link to={`/write/${draft.id}`} className="group min-w-0 flex-1 rounded-sm">
              <h2 className="truncate text-lg group-hover:text-primary group-hover:underline">{draft.title || "Untitled draft"}</h2>
              <p className="truncate text-muted-foreground">{draft.excerpt || "No text yet"}</p>
              <p className="mt-1 text-sm text-muted-foreground">Last edited <TimeAgo date={draft.updatedAt} /></p>
            </Link>
            <ConfirmDelete thing="draft" warning="The text will be gone for good." onDelete={() => remove(draft.id)}>
              <Button variant="outline" size="sm" aria-label={`Delete ${draft.title || "untitled draft"}`}>Delete</Button>
            </ConfirmDelete>
          </li>
        ))}
      </ul>}
      {query.hasNextPage && (
        <Button variant="outline" className="m-4 sm:mx-6" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Show more drafts</Button>
      )}
    </>
  );
};

export default DraftList;
