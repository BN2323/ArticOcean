import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import FormError from "@/components/FormError";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { sendReport } from "@/services/articleService";

const REASONS = [
  ["spam", "Spam or advertising"],
  ["abuse", "Abuse or harassment"],
  ["other", "Something else"],
];
const NAMES = { article: "article", comment: "comment", user: "person" };

// type: "article", "comment" or "user"
const ReportDialog = ({ type, id, open, onOpenChange }) => {
  const [reason, setReason] = useState("");
  const { toast } = useToast();
  const { mutate, isPending, error, reset } = useMutation({
    mutationFn: () => sendReport(type, id, reason),
    onSuccess: () => {
      close(false);
      toast({ description: "Thanks. We'll take a look." });
    },
  });

  const close = (next) => {
    onOpenChange(next);
    if (!next) {
      setReason("");
      reset();
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-card">
        <div>
          <DialogTitle className="pr-8 text-xl">Report this {NAMES[type]}</DialogTitle>
          <DialogDescription className="mt-1 text-base">What's wrong? They won't know who reported them.</DialogDescription>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutate();
          }}
        >
          <fieldset>
            <legend className="sr-only">Reason</legend>
            {REASONS.map(([value, label]) => (
              <label key={value} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-accent">
                <input type="radio" name="reason" value={value} checked={reason === value} onChange={() => setReason(value)} className="h-5 w-5 accent-primary" />
                {label}
              </label>
            ))}
          </fieldset>
          <FormError>{error && `Your report wasn't sent. ${errorText(error)}`}</FormError>
          <Button type="submit" size="lg" className="mt-4 w-full" disabled={!reason || isPending}>{isPending ? "Sending..." : "Send"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default ReportDialog;
