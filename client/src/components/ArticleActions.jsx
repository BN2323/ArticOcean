import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Bookmark, Heart, MessageCircle, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { patchArticle } from "@/lib/articles";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { bookmarkArticle, likeArticle, unbookmarkArticle, unlikeArticle } from "@/services/articleService";

const action = "h-11 min-w-11 gap-1.5 px-3 font-normal text-muted-foreground [&_svg]:size-5";

// Like, comment, bookmark and share. In the feed, onComment opens the comments
// in place. On the article page the button jumps down to them.
const ArticleActions = ({ article, className, onComment, commentsOpen }) => {
  const { id, title, likes, comments, isLiked, isBookmarked } = article;
  const [busy, setBusy] = useState(false);
  const [justLiked, setJustLiked] = useState(false);
  const client = useQueryClient();
  const { isSignedIn } = useSession();
  const { toast } = useToast();

  // Shows the change at once, and puts it back if the server says no.
  const change = async (verb, changes, undo, work) => {
    if (!isSignedIn) return toast({ description: `Sign in to ${verb} articles` });
    setBusy(true);
    patchArticle(client, id, changes);
    try {
      await work(id);
    } catch (err) {
      patchArticle(client, id, undo);
      toast({ description: `That didn't save. ${errorText(err)}`, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const toggleLike = () => {
    setJustLiked(isSignedIn && !isLiked);
    return change(
      "like",
      { isLiked: !isLiked, likes: likes + (isLiked ? -1 : 1) },
      { isLiked, likes },
      isLiked ? unlikeArticle : likeArticle
    );
  };

  const toggleBookmark = () =>
    change("bookmark", { isBookmarked: !isBookmarked }, { isBookmarked }, isBookmarked ? unbookmarkArticle : bookmarkArticle);

  const share = async () => {
    const url = `${window.location.origin}/article/${id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast({ description: "Link copied" });
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        toast({ description: "The link wasn't copied. Copy it from the address bar instead.", variant: "destructive" });
      }
    }
  };

  const commentLabel = (
    <>
      <MessageCircle />
      {comments > 0 && <span className="tabular-nums">{comments}</span>}
    </>
  );

  return (
    <div className={cn("-ml-3 flex items-center", className)}>
      <Button
        variant="ghost"
        className={cn(action, "hover:text-like", isLiked && "text-like")}
        onClick={toggleLike}
        disabled={busy}
        aria-pressed={isLiked}
        aria-label={`Like, ${likes} so far`}
        title="Like"
      >
        <Heart className={cn(isLiked && "fill-current", isLiked && justLiked && "animate-pop")} />
        {likes > 0 && <span className="tabular-nums">{likes}</span>}
      </Button>
      {onComment ? (
        <Button variant="ghost" className={cn(action, commentsOpen && "text-foreground")} onClick={onComment} aria-expanded={commentsOpen} aria-label={`Comments, ${comments}`}>
          {commentLabel}
        </Button>
      ) : (
        <Button asChild variant="ghost" className={action}>
          <a href="#comments" aria-label={`Comments, ${comments}`}>{commentLabel}</a>
        </Button>
      )}
      <Button
        variant="ghost"
        className={cn(action, isBookmarked && "text-foreground")}
        onClick={toggleBookmark}
        disabled={busy}
        aria-pressed={isBookmarked}
        aria-label="Bookmark"
        title={isBookmarked ? "Remove bookmark" : "Bookmark"}
      >
        <Bookmark className={cn(isBookmarked && "fill-current")} />
      </Button>
      <Button variant="ghost" className={action} onClick={share} aria-label="Share" title="Share">
        <Share />
      </Button>
    </div>
  );
};

export default ArticleActions;
