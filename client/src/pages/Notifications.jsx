import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Column from "@/components/Column";
import StateMessage from "@/components/StateMessage";
import TimeAgo from "@/components/TimeAgo";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { unreadKey } from "@/lib/notifications";
import { usePaged } from "@/lib/paged";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const WHAT = {
  like: "liked",
  comment: "commented on",
  reply: "replied to your comment on",
  follow: "started following you",
};

const linkTo = ({ type, actor, article }) => {
  if (!article) return `/profile/${actor.id}`;
  return `/article/${article.id}${type === "like" ? "" : "#comments"}`;
};

const Item = ({ item }) => {
  const { type, actor, article, isRead, createdAt } = item;
  return (
    <Link
      to={linkTo(item)}
      className={cn(
        "flex items-start gap-3 px-4 py-4 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-6",
        !isRead && "bg-canvas"
      )}
    >
      <UserAvatar user={actor} className="h-10 w-10" />
      <span className="min-w-0 flex-1 break-words leading-snug">
        {!isRead && <span className="sr-only">New: </span>}
        <strong className="font-bold">{actor.name}</strong> {WHAT[type]} {article && <strong className="font-bold">{article.title}</strong>}
        <span className="mt-0.5 block text-[0.9375rem]"><TimeAgo date={createdAt} /></span>
      </span>
      {!isRead && <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-like" />}
    </Link>
  );
};

const Notifications = () => {
  const client = useQueryClient();
  const { user } = useSession();
  const userId = user?.id;
  const { query, items } = usePaged({ queryKey: ["notifications", userId], path: "/notifications" });
  useTitle("Notifications");

  // Seen now, so the bell's number goes away. New ones keep their mark until the next visit.
  const hasNew = items.some((item) => !item.isRead);
  useEffect(() => {
    if (!hasNew) return;
    api
      .put("/notifications/read")
      .then(() => client.setQueryData(unreadKey(userId), 0))
      .catch((err) => console.error("Notifications weren't marked as read:", err.message)); // tried again next visit
  }, [hasNew, query.dataUpdatedAt, client, userId]);

  return (
    <Column title="Notifications">
      {query.isPending && (
        <div role="status" aria-label="Loading notifications" className="space-y-4 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}
      {query.isError && !query.data && (
        <StateMessage title="Your notifications didn't load" action={<Button variant="outline" onClick={() => query.refetch()}>Try again</Button>}>
          {errorText(query.error)}
        </StateMessage>
      )}
      {query.data && !items.length && (
        <StateMessage title="No notifications yet">When people like, comment or follow you, you'll see it here.</StateMessage>
      )}
      {items.length > 0 && <ul className="divide-y">{items.map((item) => <li key={item.id}><Item item={item} /></li>)}</ul>}
      {query.hasNextPage && (
        <div className="flex justify-center border-t p-4">
          <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>{query.isFetchingNextPage ? "Loading..." : "Show more"}</Button>
        </div>
      )}
    </Column>
  );
};

export default Notifications;
