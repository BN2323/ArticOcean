import { useState } from "react";
import { Link } from "react-router-dom";
import ArticleActions from "@/components/ArticleActions";
import Comments from "@/components/Comments";
import TagLink from "@/components/TagLink";
import ThreadRow from "@/components/ThreadRow";
import TimeAgo from "@/components/TimeAgo";
import UserAvatar from "@/components/UserAvatar";
import { cn } from "@/lib/utils";

const LABELS = { private: "Only you", unlisted: "Unlisted" };

const ArticleCard = ({ article, hideAuthor = false }) => {
  const { id, title, excerpt, author, publishedAt, readTime, tags, image, visibility } = article;
  const [commentsOpen, setCommentsOpen] = useState(false);
  // Without a photo, the words set the look: a big title for a long read, more text for a short one.
  const isLongRead = !image && readTime >= 2;
  const profile = `/profile/${author.id}`;

  const label = LABELS[visibility] && <span className="ml-auto shrink-0 text-sm text-muted-foreground">{LABELS[visibility]}</span>;
  const post = (
    <>
      <Link to={`/article/${id}`} className="group mt-0.5 block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card">
        <h2 className={cn("leading-snug [text-wrap:pretty] group-hover:underline", isLongRead ? "mt-1 text-2xl leading-tight" : "text-lg tracking-normal")}>{title}</h2>
        <p className={cn("mt-1 leading-normal", image ? "line-clamp-3" : isLongRead ? "mt-2 line-clamp-2 text-muted-foreground" : "line-clamp-6")}>{excerpt}</p>
        {image && <img src={image} alt="" loading="lazy" className="mt-3 aspect-[16/10] w-full rounded-xl border bg-muted object-cover" />}
      </Link>

      <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[0.9375rem] text-muted-foreground">
        {hideAuthor && <TimeAgo date={publishedAt} />}
        <span>{readTime} min read</span>
        {tags.map((tag) => <TagLink key={tag} name={tag} />)}
        {hideAuthor && label}
      </div>

      <ArticleActions article={article} commentsOpen={commentsOpen} onComment={() => setCommentsOpen(!commentsOpen)} />
    </>
  );

  return (
    <article className="px-4 pb-2 pt-4 sm:px-6">
      {hideAuthor ? post : (
        <ThreadRow
          line={commentsOpen}
          avatar={<Link to={profile} tabIndex={-1} aria-hidden="true"><UserAvatar user={author} className="h-10 w-10" /></Link>}
        >
          <div className="flex items-baseline gap-2">
            <Link to={profile} className="truncate font-bold hover:underline">{author.name}</Link>
            <TimeAgo date={publishedAt} />
            {label}
          </div>
          {post}
        </ThreadRow>
      )}
      {commentsOpen && <Comments article={article} autoFocus className="pb-3 pt-2" />}
    </article>
  );
};

export default ArticleCard;
