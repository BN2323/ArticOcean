import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import FollowButton from "@/components/FollowButton";
import TagLink from "@/components/TagLink";
import UserAvatar from "@/components/UserAvatar";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

export const SearchForm = ({ q = "", className }) => {
  const [text, setText] = useState(q);
  const navigate = useNavigate();
  useEffect(() => setText(q), [q]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navigate(text.trim() ? `/explore?q=${encodeURIComponent(text.trim())}` : "/explore");
      }}
      className={cn("relative", className)}
    >
      <Search aria-hidden="true" size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        enterKeyHint="search"
        aria-label="Search articles and writers"
        placeholder="Search articles and writers"
        maxLength={100}
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="h-11 w-full rounded-2xl border bg-canvas pl-11 pr-4 text-base placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[0.9375rem]"
      />
    </form>
  );
};

const usePopularTags = () =>
  useQuery({ queryKey: ["tags"], queryFn: async () => (await api.get("/tags")).data }).data ?? [];

// The API has no list of writers, so this uses the people behind the most liked articles.
const usePopularWriters = () => {
  const { user } = useSession();
  const { data = [] } = useQuery({
    queryKey: ["popular-writers", user?.id],
    queryFn: async () => (await api.get("/feed", { params: { sort: "trending", limit: 30 } })).data.map((a) => a.author),
    staleTime: 5 * 60 * 1000,
  });
  return [...new Map(data.map((writer) => [writer.id, writer])).values()].filter((w) => w.id !== user?.id);
};

export const PopularTags = () => {
  const tags = usePopularTags();
  if (!tags.length) return null;
  return (
    <section aria-labelledby="popular-tags" className="border-t px-4 py-5 sm:px-6">
      <h2 id="popular-tags" className="text-base">Popular tags</h2>
      <ul className="mt-1 flex flex-wrap gap-x-4">
        {tags.slice(0, 12).map(({ name }) => <li key={name}><TagLink name={name} /></li>)}
      </ul>
    </section>
  );
};

export const PopularWriters = () => {
  const writers = usePopularWriters();
  if (!writers.length) return null;
  return (
    <section aria-labelledby="popular-writers" className="border-t pt-5">
      <h2 id="popular-writers" className="px-4 text-base sm:px-6">Popular writers</h2>
      <ul className="mt-1">
        {writers.slice(0, 5).map((writer) => (
          <li key={writer.id} className="flex items-center pr-4 hover:bg-accent sm:pr-6">
            <Link to={`/profile/${writer.id}`} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6">
              <UserAvatar user={writer} className="h-10 w-10" />
              <span className="min-w-0 leading-snug">
                <span className="block truncate font-bold">{writer.name}</span>
                <span className="block truncate text-muted-foreground">@{writer.username}</span>
              </span>
            </Link>
            <FollowButton person={writer} className="h-11 shrink-0" />
          </li>
        ))}
      </ul>
    </section>
  );
};
