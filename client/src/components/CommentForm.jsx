import { useState } from "react";
import FormError from "@/components/FormError";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { errorText } from "@/lib/api";
import { charsLeft } from "@/lib/validate";

const MAX = 2000;

// For a new comment or a reply. onPost does the saving; the text stays if that fails.
const CommentForm = ({ label, placeholder, autoFocus, onPost, onCancel }) => {
  const [text, setText] = useState("");
  const [posting, setPosting] = useState(false);
  const [problem, setProblem] = useState("");

  const post = async (e) => {
    e.preventDefault();
    setPosting(true);
    setProblem("");
    try {
      await onPost(text.trim());
      setText("");
    } catch (err) {
      setProblem(`Your ${onCancel ? "reply" : "comment"} wasn't posted. ${errorText(err)}`);
    } finally {
      setPosting(false);
    }
  };

  return (
    <form onSubmit={post} className="pb-4">
      <div className="flex items-end gap-2">
        <Textarea
          aria-label={label}
          placeholder={placeholder}
          rows={text ? 3 : 1}
          maxLength={MAX}
          autoFocus={autoFocus}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-0 resize-none border-0 bg-transparent px-0 py-1.5 text-base focus-visible:ring-0 focus-visible:ring-offset-0 md:text-base"
        />
        {onCancel && <Button type="button" variant="ghost" size="sm" disabled={posting} onClick={onCancel}>Cancel</Button>}
        <Button type="submit" variant="outline" size="sm" disabled={posting || !text.trim()}>{posting ? "Posting..." : "Post"}</Button>
      </div>
      <p className="text-sm text-muted-foreground empty:hidden">{charsLeft(text, MAX)}</p>
      <FormError>{problem}</FormError>
    </form>
  );
};

export default CommentForm;
