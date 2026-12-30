import { Link } from "react-router-dom";
import Column from "@/components/Column";
import StateMessage from "@/components/StateMessage";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBlock } from "@/hooks/use-block";
import { useTitle } from "@/hooks/use-title";
import { errorText } from "@/lib/api";
import { usePaged } from "@/lib/paged";
import { useSession } from "@/lib/session";

const Person = ({ person }) => {
  const { unblock } = useBlock(person);
  return (
    <li className="flex items-center gap-3 px-4 py-3 sm:px-6">
      <UserAvatar user={person} className="h-10 w-10" />
      <Link to={`/profile/${person.id}`} className="min-w-0 flex-1 leading-snug hover:underline">
        <span className="block truncate font-bold">{person.name}</span>
        <span className="block truncate text-muted-foreground">@{person.username}</span>
      </Link>
      <Button variant="outline" className="h-11" aria-label={`Unblock ${person.name}`} disabled={unblock.isPending} onClick={() => unblock.mutate()}>Unblock</Button>
    </li>
  );
};

const BlockedPeople = () => {
  const { user } = useSession();
  const { query, items } = usePaged({ queryKey: ["blocked", user?.id], path: "/user/blocked" });
  useTitle("Blocked people");

  return (
    <Column title="Blocked people" back>
      {query.isPending && <div role="status" aria-label="Loading blocked people" className="p-6"><Skeleton className="h-10 w-full" /></div>}
      {query.isError && !query.data && (
        <StateMessage title="The list didn't load" action={<Button variant="outline" onClick={() => query.refetch()}>Try again</Button>}>
          {errorText(query.error)}
        </StateMessage>
      )}
      {query.data && !items.length && (
        <StateMessage title="You haven't blocked anyone">To block someone, open their profile and use the "..." menu.</StateMessage>
      )}
      <ul className="divide-y">{items.map((person) => <Person key={person.id} person={person} />)}</ul>
      {query.hasNextPage && (
        <div className="flex justify-center border-t p-4">
          <Button variant="outline" disabled={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Show more</Button>
        </div>
      )}
    </Column>
  );
};

export default BlockedPeople;
