import { Link, useSearchParams } from "react-router-dom";
import ArticleList from "@/components/ArticleList";
import Column from "@/components/Column";
import ConfirmEmailNotice from "@/components/ConfirmEmailNotice";
import SignInButton from "@/components/SignInButton";
import StateMessage from "@/components/StateMessage";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTitle } from "@/hooks/use-title";
import { useArticles } from "@/lib/articles";
import { useSession } from "@/lib/session";

const VIEWS = ["latest", "trending", "following"];

const Composer = ({ user }) => (
  <Link
    to="/write"
    className="flex items-center gap-3 border-b px-4 py-4 focus-visible:bg-accent focus-visible:outline-none sm:px-6"
  >
    <UserAvatar user={user} className="h-10 w-10" />
    <span className="min-w-0 flex-1 truncate text-muted-foreground">Write something...</span>
    <span className="rounded-full border border-input px-4 py-1.5 text-sm font-semibold">Write</span>
  </Link>
);

// One row, so the first article shows without scrolling.
const Welcome = () => (
  <div className="flex items-center justify-between gap-4 border-b px-4 py-4 sm:px-6">
    <h2 className="text-base leading-snug tracking-normal">Read, write and talk about it</h2>
    <SignInButton to="/signup" size="sm">Create account</SignInButton>
  </div>
);

const Feed = () => {
  const { isSignedIn, user } = useSession();
  const [params, setParams] = useSearchParams();
  const view = VIEWS.includes(params.get("view")) ? params.get("view") : "latest";
  const isFollowing = view === "following";
  const list = useArticles(isFollowing ? "/feed/following" : "/feed", isFollowing ? {} : { sort: view }, {
    enabled: !isFollowing || isSignedIn,
  });
  useTitle(null);

  const showView = (next) => setParams(next === "latest" ? {} : { view: next }, { replace: true });

  const empty = isFollowing ? (
    <StateMessage
      title="No articles from people you follow"
      action={<Button variant="outline" onClick={() => showView("trending")}>See most liked articles</Button>}
    >
      When you like an article, open its writer's profile and follow them. Their new articles will appear here.
    </StateMessage>
  ) : (
    <StateMessage
      title="No articles yet"
      action={isSignedIn ? <Button asChild><Link to="/write">Write the first article</Link></Button> : <SignInButton to="/signup">Create account</SignInButton>}
    >
      {isSignedIn ? "Publish one and it will appear here for everyone." : "Create an account to write the first one."}
    </StateMessage>
  );

  return (
    <Column title="Home" home>
      <ConfirmEmailNotice canClose />
      {isSignedIn ? <Composer user={user} /> : <Welcome />}
      <Tabs value={view} onValueChange={showView}>
        <TabsList aria-label="Choose which articles to show">
          <TabsTrigger value="latest">Latest</TabsTrigger>
          <TabsTrigger value="trending">Most liked</TabsTrigger>
          <TabsTrigger value="following">Following</TabsTrigger>
        </TabsList>
        <TabsContent value={view} className="mt-0">
          {isFollowing && !isSignedIn ? (
            <StateMessage title="Follow writers you like" action={<SignInButton />}>
              Sign in to follow people and see their new articles here.
            </StateMessage>
          ) : (
            <ArticleList {...list} empty={empty} />
          )}
        </TabsContent>
      </Tabs>
    </Column>
  );
};

export default Feed;
