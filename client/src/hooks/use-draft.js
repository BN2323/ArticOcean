import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { errorText } from "@/lib/api";
import { refreshArticles } from "@/lib/articles";
import { backup, isEmpty, toForm, toRequest } from "@/lib/draft";
import { createDraft, publishDraft, updateArticle } from "@/services/articleService";

const AUTOSAVE_DELAY = 1500;

// Everything about keeping an article safe: autosave, the backup on this device, and publishing.
// status: idle, changed, saving, saved, restored, failed or publish-failed.
export const useDraft = ({ article, backupPrefix, onCreated }) => {
  const client = useQueryClient();
  const id = useRef(article?.id);
  // Follows the draft: "new" until the first save gives it an id.
  const backupKey = useCallback(() => `${backupPrefix}:${id.current ?? "new"}`, [backupPrefix]);
  const [restored] = useState(() => backup.read(backupKey()));
  const [form, setForm] = useState(() => restored ?? toForm(article));
  const [status, setStatus] = useState(restored ? "restored" : "idle");
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  const isPublished = Boolean(article?.publishedAt);
  const latest = useRef(form);
  const saved = useRef(restored ? null : form);
  const queue = useRef(Promise.resolve(true));
  const timer = useRef();
  const mounted = useRef(true);

  // Saves run one after another, so an older version never overwrites a newer one.
  const save = useCallback(() => {
    clearTimeout(timer.current);
    queue.current = queue.current.then(async () => {
      const current = latest.current;
      if (current === saved.current || (!id.current && isEmpty(current))) return true;
      setStatus("saving");
      try {
        if (id.current) {
          await updateArticle(id.current, toRequest(current));
        } else {
          const { data } = await createDraft(toRequest(current));
          backup.clear(backupKey());
          id.current = data.id;
          // Words typed while the draft was being created move to its own backup.
          if (latest.current !== current) backup.write(backupKey(), latest.current);
          if (mounted.current) onCreated(data.id);
        }
        saved.current = current;
        if (latest.current === current) backup.clear(backupKey());
        client.removeQueries({ queryKey: ["edit", String(id.current)] });
        client.invalidateQueries({ queryKey: ["drafts"] });
        setProblem("");
        setStatus("saved");
        return true;
      } catch (err) {
        setProblem(errorText(err));
        setStatus("failed");
        return false;
      }
    });
    return queue.current;
  }, [backupKey, client, onCreated]);

  // Published articles are live, so they only change when the writer says so.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      if (!isPublished) save();
    };
  }, [isPublished, save]);

  const change = (changes, byUser = true) => {
    const wasClean = latest.current === saved.current;
    latest.current = { ...latest.current, ...changes };
    setForm(latest.current);
    // The editor tidies loaded HTML by itself. That is not an edit.
    if (!byUser && wasClean) {
      saved.current = latest.current;
      return;
    }
    backup.write(backupKey(), latest.current);
    if (isPublished) return setStatus("changed");
    clearTimeout(timer.current);
    timer.current = setTimeout(save, AUTOSAVE_DELAY);
  };

  const discard = () => {
    backup.clear(backupKey());
    latest.current = toForm(article);
    saved.current = latest.current;
    setForm(latest.current);
    setStatus("idle");
  };

  // Returns the article's id, or null when something went wrong.
  const publish = async () => {
    setBusy(true);
    try {
      if (!(await save())) return null;
      if (!isPublished) await publishDraft(id.current);
      client.removeQueries({ queryKey: ["article", String(id.current)] });
      refreshArticles(client);
      return id.current;
    } catch (err) {
      setProblem(errorText(err));
      setStatus("publish-failed");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const hasFailed = status === "failed" || status === "publish-failed";
  return { form, status, problem: hasFailed ? problem : "", busy, isPublished, change, save, discard, publish };
};
