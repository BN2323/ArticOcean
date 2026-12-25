import { useState } from "react";
import { Link } from "react-router-dom";
import ArticleList from "@/components/ArticleList";
import Column from "@/components/Column";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTitle } from "@/hooks/use-title";
import { useArticles } from "@/lib/articles";

const EMPTY = {
  bookmarked: ["No bookmarks yet", "Use the bookmark button on any article to keep it here for later."],
  liked: ["No liked articles yet", "Articles you like are kept here. Only you can see this list."],
};

const Bookmarks = () => {
  const [view, setView] = useState("bookmarked");
  const list = useArticles(`/feed/${view}`);
  const [title, text] = EMPTY[view];
  useTitle("Bookmarks");

  return (
    <Column title="Bookmarks">
      <Tabs value={view} onValueChange={setView}>
        <TabsList aria-label="Choose a list">
          <TabsTrigger value="bookmarked">Bookmarked</TabsTrigger>
          <TabsTrigger value="liked">Liked</TabsTrigger>
        </TabsList>
        <TabsContent value={view} className="mt-0">
          <ArticleList
            {...list}
            empty={
              <StateMessage title={title} action={<Button asChild><Link to="/explore">Find an article</Link></Button>}>{text}</StateMessage>
            }
          />
        </TabsContent>
      </Tabs>
    </Column>
  );
};

export default Bookmarks;
