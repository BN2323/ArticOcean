import { useCallback, useRef } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Column from "@/components/Column";
import DraftEditor from "@/components/DraftEditor";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, errorText } from "@/lib/api";
import { useSession } from "@/lib/session";

// Loads the article when there is an id, and starts a fresh editor for each one.
const Write = () => {
  const { id } = useParams();
  const { user } = useSession();
  const navigate = useNavigate();
  const doc = useRef({ id, key: 0, isNew: !id });
  if (doc.current.id !== id) doc.current = { id, key: doc.current.key + 1, isNew: !id };

  // The first save gives a new draft its own address, without restarting the editor.
  const handleCreated = useCallback(
    (newId) => {
      doc.current.id = String(newId);
      navigate(`/write/${newId}`, { replace: true });
    },
    [navigate]
  );

  const { data: article, error } = useQuery({
    queryKey: ["edit", id],
    queryFn: async () => (await api.get(`/article/${id}`)).data,
    enabled: !doc.current.isNew,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: 1,
  });

  const blocked = article && article.authorId !== user?.id;
  if (!doc.current.isNew && (error || blocked)) {
    return (
      <Column title="Write" back>
        <StateMessage title="You can't edit this article" action={<Button asChild variant="outline"><Link to="/drafts">See your drafts</Link></Button>}>
          {blocked ? "Only its writer can change it." : errorText(error)}
        </StateMessage>
      </Column>
    );
  }
  if (!doc.current.isNew && !article) {
    return <main className="mx-auto max-w-[40rem]" role="status" aria-label="Loading"><Skeleton className="h-96 w-full" /></main>;
  }

  return (
    <DraftEditor
      key={doc.current.key}
      article={doc.current.isNew ? undefined : article}
      backupPrefix={`unsaved:${user?.id}`}
      onCreated={handleCreated}
    />
  );
};

export default Write;
