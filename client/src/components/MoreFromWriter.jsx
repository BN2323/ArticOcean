import { Link } from "react-router-dom";
import TimeAgo from "@/components/TimeAgo";
import { useArticles } from "@/lib/articles";

// Gives readers somewhere to go when an article ends. Shows nothing if there is nothing else.
const MoreFromWriter = ({ author, isMine, exceptId }) => {
  const { articles } = useArticles(`/user/${author.id}/articles`);
  const others = articles.filter((article) => article.id !== exceptId).slice(0, 3);
  if (!others.length) return null;

  return (
    <section aria-labelledby="more-from" className="border-t pb-3 pt-5">
      <h2 id="more-from" className="px-4 text-base sm:px-8">{isMine ? "Your other articles" : `More from ${author.name}`}</h2>
      <ul className="mt-1">
        {others.map(({ id, title, readTime, publishedAt, image }) => (
          <li key={id}>
            <Link to={`/article/${id}`} className="flex items-center gap-4 px-4 py-3 hover:bg-accent focus-visible:bg-accent focus-visible:outline-none sm:px-8">
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-bold leading-snug">{title}</span>
                <span className="mt-0.5 flex gap-3 text-[0.9375rem] text-muted-foreground">
                  <span>{readTime} min read</span>
                  <TimeAgo date={publishedAt} />
                </span>
              </span>
              {image && <img src={image} alt="" loading="lazy" className="aspect-[16/10] w-20 shrink-0 rounded-lg border bg-muted object-cover" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MoreFromWriter;
