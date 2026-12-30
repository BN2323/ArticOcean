import { useState } from "react";
import { DangerItem } from "@/components/OptionsMenu";
import ReportMenu from "@/components/ReportMenu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useBlock } from "@/hooks/use-block";

// Report or block someone, from their profile.
const PersonMenu = ({ person }) => {
  const { id, name, isBlocked } = person;
  const [confirming, setConfirming] = useState(false);
  const { block } = useBlock(person);
  return (
    <>
      <ReportMenu type="user" id={id} label={`Options for ${name}`}>
        {!isBlocked && <DangerItem onSelect={() => setConfirming(true)}>Block</DangerItem>}
      </ReportMenu>
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Block {name}?</AlertDialogTitle>
            <AlertDialogDescription>
              You'll both stop following each other. You won't see their articles or comments, and they can't follow you or comment on your articles.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => block.mutate()}>Block</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default PersonMenu;
