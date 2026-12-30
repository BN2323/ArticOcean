import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import ConfirmDelete from "@/components/ConfirmDelete";
import FormError from "@/components/FormError";
import SignInButton from "@/components/SignInButton";
import ThreadRow from "@/components/ThreadRow";
import TimeAgo from "@/components/TimeAgo";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { errorText } from "@/lib/api";
import { patchArticle } from "@/lib/articles";
import { changeItems, usePaged } from "@/lib/paged";
import { useSession } from "@/lib/session";
import { addComment, deleteComment } from "@/services/articleService";

// The conversation under an article, in the feed and on its own page.
const Comments = ({ article, autoFocus = false, className }) => {
  const { id } = article;
  const client = useQueryClient();
  const { isSignedIn, user: me } = useSession();
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [problem, setProblem] = useState("");

  const queryKey = ["comments", id];
  const { query, items: comments } = usePaged({ queryKey, path: `/${id}/comment` });
  const changeComments = (change) => client.setQueryData(queryKey, (data) => changeItems(data, change));

  const post = async (e) => {
    e.preventDefault();
    setPosting(true);
    setProblem("");
    try {
      const { data } = await addComment(id, { content: text.trim() });
      changeComments((list, isLast) => (isLast ? [...list, data] : list));
      patchArticle(client, id, { comments: article.comments + 1 });
      setText("");
    } catch (err) {
      setProblem(`Your comment wasn't posted. ${errorText(err)}`);
    } finally {
      setPosting(false);
    }
  };

  const remove = async (commentId) => {
    await deleteComment(commentId);
    changeComments((list) => list.filter((c) => c.id !== commentId));
    patchArticle(client, id, { comments: Math.max(0, article.comments - 1) });
  };

  return (
    <div className={className}>
      <ThreadRow
        line={comments.length > 0}
        className="min-h-16"
        avatar={<UserAvatar user={isSignedIn ? me : null} className="h-9 w-9" />}
      >
        {isSignedIn ? (
          <form onSubmit={post} className="pb-4">
            <div className="flex items-end gap-2">
              <Textarea
                aria-label="Add a comment"
                placeholder={me?.id === article.author.id ? "Add a comment" : `Reply to ${article.author.name}`}
                rows={text ? 3 : 1}
                maxLength={2000}
                autoFocus={autoFocus}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-0 resize-none border-0 bg-transparent px-0 py-1.5 text-base focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base"
              />
              <Button type="submit" variant="outline" size="sm" disabled={posting || !text.trim()}>{posting ? "Posting..." : "Post"}</Button>
            </div>
            <FormError>{problem}</FormError>
          </form>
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
            <ThreadRow
              line={i < comments.length - 1}
              className="pt-2"
              avatar={<UserAvatar user={comment.commenter} className="h-9 w-9" />}
            >
              <div className="pb-4">
                <p className="flex items-baseline gap-2">
                  <Link to={`/profile/${comment.userId}`} className="truncate font-bold hover:underline">{comment.commenter?.name}</Link>
                  <TimeAgo date={comment.createdAt} />
                </p>
                <p className="whitespace-pre-line break-words leading-normal">{comment.content}</p>
                {comment.userId === me?.id && (
                  <ConfirmDelete thing="comment" warning="Other people won't see it any more." onDelete={() => remove(comment.id)}>
                    <button type="button" className="-mb-3 -ml-2 h-11 px-2 text-sm text-muted-foreground hover:underline">Delete</button>
                  </ConfirmDelete>
                )}
              </div>
            </ThreadRow>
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
