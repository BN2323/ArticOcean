import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";
import ArticleEditor from "@/components/ArticleEditor";
import BackButton from "@/components/BackButton";
import FormError from "@/components/FormError";
import Panel from "@/components/Panel";
import PublishDialog from "@/components/PublishDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useDraft } from "@/hooks/use-draft";
import { useTitle } from "@/hooks/use-title";
import { useToast } from "@/hooks/use-toast";
import { countWords, whatIsMissing } from "@/lib/draft";
import { charsLeft } from "@/lib/validate";

const TITLE_MAX = 255;

const statusText = ({ status, isPublished, isNew }) =>
  ({
    idle: isPublished ? "Published" : isNew ? "Saves as you type" : "Draft",
    changed: "Changes not saved yet",
    saving: "Saving...",
    saved: isPublished ? "Changes saved" : "Draft saved",
    failed: "Not saved",
    "publish-failed": "Not published",
    restored: "Not saved yet",
  })[status];

// The writing screen. useDraft does the saving; this shows it.
const DraftEditor = ({ article, backupPrefix, onCreated }) => {
  const { form, status, problem, busy, isPublished, change, save, discard, publish } = useDraft({ article, backupPrefix, onCreated });
  const [isPreview, setIsPreview] = useState(false);
  const [finishing, setFinishing] = useState(false); // the last step is open
  const [asked, setAsked] = useState(false); // pressed Next too early
  const navigate = useNavigate();
  const { toast } = useToast();
  useTitle(isPublished ? "Edit article" : "Write");

  const words = countWords(form.content);
  const missing = whatIsMissing(form);

  const next = () => {
    setAsked(Boolean(missing));
    setFinishing(!missing);
  };

  const finish = async () => {
    const id = await publish();
    if (!id) return;
    toast({ description: isPublished ? "Changes saved" : "Published" });
    navigate(`/article/${id}`);
  };

  return (
    <main className="mx-auto max-w-[40rem]">
      <h1 className="sr-only">{isPublished ? "Edit article" : "Write an article"}</h1>
      <div className="sticky top-0 z-30 flex h-14 items-center gap-1 bg-canvas px-2 sm:h-16 sm:px-0">
        <BackButton />
        <p role="status" className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{statusText({ status, isPublished, isNew: !article })}</p>
        <Button variant="ghost" onClick={() => setIsPreview(!isPreview)}>{isPreview ? "Keep editing" : "Preview"}</Button>
        <Button onClick={next}>Next</Button>
      </div>
      {asked && missing && <div className="px-4 pb-3 text-right sm:px-0"><FormError>{missing}</FormError></div>}

      {status === "restored" && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3 bg-accent px-4 py-3 text-accent-foreground sm:rounded-2xl">
          <p>We brought back changes that weren't saved last time.</p>
          <Button variant="outline" size="sm" className="text-foreground" onClick={discard}>Discard them</Button>
        </div>
      )}
      {problem && (
        <div className="mb-3 flex flex-wrap items-center gap-3 px-4 sm:px-0">
          <FormError>{problem} Your text is safe on this device.</FormError>
          {status === "failed" && <Button variant="outline" size="sm" onClick={save}>Save again</Button>}
        </div>
      )}

      {isPreview ? (
        <Panel as="article" className="p-5 sm:rounded-3xl sm:p-8">
          <h2 className="text-3xl leading-tight sm:text-4xl sm:leading-tight">{form.title || "Untitled"}</h2>
          {form.thumbnail && <img src={form.thumbnail} alt="" className="mt-8 aspect-[16/10] w-full rounded-lg object-cover" />}
          <div className="article-body mt-8" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.content) }} />
        </Panel>
      ) : (
        <Panel className="min-w-0 p-5 sm:rounded-3xl sm:p-8">
          <Textarea
            aria-label="Title"
            placeholder="Title"
            rows={2}
            maxLength={TITLE_MAX}
            autoFocus={!article}
            value={form.title}
            onChange={(e) => change({ title: e.target.value.replace(/\n/g, " ") })}
            className="min-h-0 resize-none rounded-none border-0 bg-transparent p-0 text-2xl font-bold leading-tight tracking-tight focus-visible:ring-0 focus-visible:ring-offset-0 sm:text-3xl sm:leading-tight"
          />
          <p className="mt-1 text-sm text-muted-foreground empty:hidden">{charsLeft(form.title, TITLE_MAX)}</p>
          <ArticleEditor value={form.content} onChange={(content, byUser) => change({ content }, byUser)} />
        </Panel>
      )}

      <div className="flex items-center justify-between gap-3 px-4 py-4 text-sm text-muted-foreground sm:px-0">
        <span>{words.toLocaleString()} {words === 1 ? "word" : "words"}</span>
        {!isPublished && <Link to="/drafts" className="py-3 font-semibold text-link hover:underline">See all drafts</Link>}
      </div>

      <PublishDialog
        open={finishing}
        onOpenChange={setFinishing}
        form={form}
        change={change}
        isPublished={isPublished}
        busy={busy}
        problem={problem}
        onFinish={finish}
      />
    </main>
  );
};

export default DraftEditor;
