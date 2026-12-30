import { useQueryClient } from "@tanstack/react-query";
import Comment from "@/components/Comment";
import CommentForm from "@/components/CommentForm";
import SignInButton from "@/components/SignInButton";
import ThreadRow from "@/components/ThreadRow";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { patchArticle } from "@/lib/articles";
import { changeItems, usePaged } from "@/lib/paged";
import { useSession } from "@/lib/session";
import { addComment, deleteComment } from "@/services/articleService";

// The conversation under an article, in the feed and on its own page.
const Comments = ({ article, autoFocus = false, className }) => {
  const { id } = article;
  const client = useQueryClient();
  const { isSignedIn, user: me } = useSession();
  const isMine = me?.id === article.author.id;

  const queryKey = ["comments", id];
  const { query, items: all } = usePaged({ queryKey, path: `/${id}/comment` });
  const changeComments = (change) => client.setQueryData(queryKey, (data) => changeItems(data, change));

  // The API sends one flat list, oldest first. Replies point to the comment they belong to.
  const comments = all.filter((comment) => !comment.parentId);
  const repliesTo = (comment) => all.filter((other) => other.parentId === comment.id);

  const post = async (content, parentId) => {
    const { data } = await addComment(id, { content, parentId });
    changeComments((list, isLast) => (isLast ? [...list, data] : list));
    patchArticle(client, id, { comments: article.comments + 1 });
  };

  const remove = async (comment) => {
    await deleteComment(comment.id);
    const gone = new Set([comment.id, ...repliesTo(comment).map((reply) => reply.id)]);
    changeComments((list) => list.filter((other) => !gone.has(other.id)));
    patchArticle(client, id, { comments: Math.max(0, article.comments - gone.size) });
  };

  return (
    <div className={className}>
      <ThreadRow
        line={comments.length > 0}
        className="min-h-16"
        avatar={<UserAvatar user={isSignedIn ? me : null} className="h-9 w-9" />}
      >
        {isSignedIn ? (
          <CommentForm label="Add a comment" placeholder={isMine ? "Add a comment" : `Reply to ${article.author.name}`} autoFocus={autoFocus} onPost={(text) => post(text)} />
        ) : (
          <SignInButton variant="outline" size="sm">Sign in to comment</SignInButton>
        )}
      </ThreadRow>

      {query.isPending && <Skeleton role="status" aria-label="Loading comments" className="ml-[3.25rem] h-12" />}
      {query.isError && !query.data && (
        <p className="pl-[3.25rem]">
          The comments didn't load. <Button variant="link" className="h-auto p-0" onClick={() => query.refetch()}>Try again</Button>
        </p>
      )}
      {query.data && !comments.length && <p className="pl-[3.25rem] text-muted-foreground">No comments yet. Start the conversation.</p>}

      <ul>
        {comments.map((comment, i) => (
          <li key={comment.id}>
            <Comment comment={comment} replies={repliesTo(comment)} line={i < comments.length - 1} onReply={post} onDelete={remove} />
          </li>
        ))}
      </ul>
      {query.hasNextPage && (
        <Button variant="link" className="ml-[3.25rem] p-0" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Show more comments</Button>
      )}
    </div>
  );
};

export default Comments;
