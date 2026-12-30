import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ArticleList from "@/components/ArticleList";
import Column from "@/components/Column";
import DraftList from "@/components/DraftList";
import ProfileHeader from "@/components/ProfileHeader";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { useArticles } from "@/lib/articles";
import { useSession } from "@/lib/session";

// /profile/:id shows anyone. /profile shows the signed-in user.
const Profile = () => {
  const { user: me } = useSession();
  const { id = me?.id } = useParams();
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "drafts" ? "drafts" : "articles";

  const { data: user, error } = useQuery({
    queryKey: ["profile", String(id), me?.id],
    queryFn: async () => (await api.get(`/user/${id}`)).data,
    retry: 1,
  });
  const list = useArticles(`/user/${id}/articles`);
  useTitle(user?.name);

  if (error && !user) {
    const missing = error.response?.status === 404;
    return (
      <Column title="Profile" back>
        <StateMessage
          title={missing ? "This person isn't on ArticOcean" : "The profile didn't load"}
          action={<Button asChild variant="outline"><Link to="/">Go to Home</Link></Button>}
        >
          {missing ? "The link may be wrong." : errorText(error)}
        </StateMessage>
      </Column>
    );
  }

  if (!user) {
    return (
      <Column title="Profile">
        <div role="status" aria-label="Loading profile" className="space-y-4 p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
        </div>
      </Column>
    );
  }

  const isMe = me?.id === user.id;
  const articles = (
    <ArticleList
      {...list}
      hideAuthor
      empty={
        isMe ? (
          <StateMessage title="You haven't published anything yet" action={<Button asChild><Link to="/write">Start writing</Link></Button>}>
            Your published articles will appear here.
          </StateMessage>
        ) : (
          <StateMessage title={`${user.name} hasn't published anything yet`} />
        )
      }
    />
  );

  return (
    <Column title="Profile" back={!isMe}>
      <ProfileHeader user={user} isMe={isMe} />

      {isMe ? (
        <Tabs value={view} onValueChange={(next) => setParams(next === "drafts" ? { view: next } : {}, { replace: true })}>
          <TabsList aria-label="Choose what to show">
            <TabsTrigger value="articles">Articles</TabsTrigger>
            <TabsTrigger value="drafts">Drafts</TabsTrigger>
          </TabsList>
          <TabsContent value={view} className="mt-0">{view === "drafts" ? <DraftList /> : articles}</TabsContent>
        </Tabs>
      ) : user.isBlocked ? (
        <div className="border-t">
          <StateMessage title={`You blocked ${user.name}`}>Unblock them to see their articles here.</StateMessage>
        </div>
      ) : (
        <>
          <h2 className="border-y px-4 py-3.5 text-center text-[0.9375rem] tracking-normal sm:px-6">
            {user.totalArticles} {user.totalArticles === 1 ? "article" : "articles"}
          </h2>
          {articles}
        </>
      )}
    </Column>
  );
};

export default Profile;
