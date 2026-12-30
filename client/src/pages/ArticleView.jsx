import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DOMPurify from "dompurify";
import ArticleActions from "@/components/ArticleActions";
import ArticleMenu from "@/components/ArticleMenu";
import Column from "@/components/Column";
import Comments from "@/components/Comments";
import FollowButton from "@/components/FollowButton";
import MoreFromWriter from "@/components/MoreFromWriter";
import ReportMenu from "@/components/ReportMenu";
import StateMessage from "@/components/StateMessage";
import TagLink from "@/components/TagLink";
import TimeAgo from "@/components/TimeAgo";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { refreshArticles } from "@/lib/articles";
import { useSession } from "@/lib/session";
import { deleteArticle } from "@/services/articleService";

const ArticleView = () => {
  const { id } = useParams();
  const { hash } = useLocation();
  const navigate = useNavigate();
  const client = useQueryClient();
  const { user: me } = useSession();

  const queryKey = ["article", id, me?.id];
  const { data: article, error } = useQuery({
    queryKey,
    // Same names as in lists, so likes stay right in both.
    queryFn: async () => {
      const { data } = await api.get(`/article/${id}`);
      return { ...data, likes: data.likeCount, comments: data.comments.length };
    },
    retry: 1,
  });
  useTitle(article?.title);

  const isLoaded = Boolean(article);
  useEffect(() => {
    if (isLoaded && hash === "#comments") document.getElementById("comments")?.scrollIntoView();
  }, [isLoaded, hash]);

  const removeArticle = async () => {
    await deleteArticle(id);
    navigate("/profile", { replace: true });
    client.removeQueries({ queryKey: ["article", id] });
    refreshArticles(client);
  };

  if (error && !article) {
    const missing = error.response?.status === 404;
    return (
      <Column title="Article" back>
        <StateMessage
          title={missing ? "This article isn't available" : "The article didn't load"}
          action={<Button asChild variant="outline"><Link to="/">Find another article</Link></Button>}
        >
          {missing ? "The writer may have deleted it or made it private." : errorText(error)}
        </StateMessage>
      </Column>
    );
  }

  if (!article) {
    return (
      <Column title="Article" back>
        <div role="status" aria-label="Loading article" className="space-y-5 p-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Column>
    );
  }

  const { author } = article;
  const isMine = me?.id === author.id;
  const profile = isMine ? "/profile" : `/profile/${author.id}`;

  return (
    <Column title="Article" back>
      <article className="px-4 pb-3 pt-5 sm:px-8 sm:pt-7">
        <div className="flex items-center gap-3">
          <Link to={profile} tabIndex={-1} aria-hidden="true"><UserAvatar user={author} className="h-11 w-11" /></Link>
          <div className="min-w-0 flex-1 leading-snug">
            <p className="flex items-baseline gap-2">
              <Link to={profile} className="truncate font-bold hover:underline">{author.name}</Link>
              <TimeAgo date={article.publishedAt || article.createdAt} />
            </p>
            <p className="text-muted-foreground">{article.publishedAt ? `${article.readTime} min read` : "Draft. Only you can see it."}</p>
          </div>
          {isMine ? (
            <ArticleMenu id={article.id} onDelete={removeArticle} />
          ) : (
            <>
              <FollowButton person={author} className="h-11" />
              <ReportMenu type="article" id={article.id} label="Article options" className="-ml-2 -mr-2" />
            </>
          )}
        </div>

        <h2 className="mt-6 text-3xl leading-tight sm:text-4xl sm:leading-[1.15]">{article.title}</h2>
        {article.thumbnail && (
          <img src={article.thumbnail} alt="" className="mt-6 aspect-[16/10] w-full rounded-xl border bg-muted object-cover" />
        )}
        <div className="article-body mt-6" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content) }} />

        {article.tags?.length > 0 && (
          <ul aria-label="Tags" className="mt-8 flex flex-wrap gap-x-4">
            {article.tags.map((tag) => <li key={tag}><TagLink name={tag} /></li>)}
          </ul>
        )}
        <ArticleActions article={article} className="mt-3" />
        {author.bio && (
          <section aria-labelledby="about-writer" className="mb-3 mt-4 rounded-xl bg-canvas p-4">
            <h2 id="about-writer" className="text-base">About {author.name}</h2>
            <p className="mt-1 line-clamp-4 whitespace-pre-line break-words text-muted-foreground">{author.bio}</p>
          </section>
        )}
      </article>

      <section id="comments" aria-label="Comments" className="scroll-mt-4 border-t px-4 py-5 sm:px-8">
        <Comments article={article} />
      </section>
      <MoreFromWriter author={author} isMine={isMine} exceptId={article.id} />
    </Column>
  );
};

export default ArticleView;
