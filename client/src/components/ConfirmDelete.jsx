import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";

// Wrap the button that opens it, or control it with open and onOpenChange.
// thing: "article", "draft" or "comment". Stays open if deleting fails.
const ConfirmDelete = ({ thing, warning, onDelete, children, ...control }) => {
  const [ownOpen, setOwnOpen] = useState(false);
  const open = control.open ?? ownOpen;
  const setOpen = control.onOpenChange ?? setOwnOpen;
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const confirm = async () => {
    setBusy(true);
    try {
      await onDelete();
      setOpen(false);
      toast({ description: `Deleted the ${thing}` });
    } catch (err) {
      toast({ description: `The ${thing} wasn't deleted. ${errorText(err)}`, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      {children && <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this {thing}?</AlertDialogTitle>
          <AlertDialogDescription>{warning} You can't undo this.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep {thing}</AlertDialogCancel>
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy ? "Deleting..." : `Delete ${thing}`}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ConfirmDelete;
