import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { blockUser, unblockUser } from "@/services/articleService";

// Blocking changes articles, comments, follows and notifications, so everything on screen loads again.
export const useBlock = ({ id, name }) => {
  const client = useQueryClient();
  const { toast } = useToast();
  const onError = (err) => toast({ description: `That didn't save. ${errorText(err)}`, variant: "destructive" });
  const refresh = () => client.invalidateQueries();

  const unblock = useMutation({
    mutationFn: () => unblockUser(id),
    onSuccess: () => {
      toast({ description: `Unblocked ${name}` });
      return refresh();
    },
    onError,
  });

  const block = useMutation({
    mutationFn: () => blockUser(id),
    onSuccess: () => {
      toast({ description: `Blocked ${name}`, action: { label: "Undo", onClick: () => unblock.mutate() } });
      return refresh();
    },
    onError,
  });

  return { block, unblock };
};
