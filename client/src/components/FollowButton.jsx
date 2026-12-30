import { useMutation, useQueryClient } from "@tanstack/react-query";
import SignInButton from "@/components/SignInButton";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { patchFollow } from "@/lib/people";
import { useSession } from "@/lib/session";
import { followUser, unfollowUser } from "@/services/articleService";

// Changes at once, and goes back if the server says no.
const FollowButton = ({ person, ...props }) => {
  const { id, name, isFollowed } = person;
  const { isSignedIn } = useSession();
  const client = useQueryClient();
  const { toast } = useToast();

  const { mutate, isPending } = useMutation({
    mutationFn: (follow) => (follow ? followUser(id) : unfollowUser(id)),
    onMutate: (follow) => patchFollow(client, id, follow),
    onError: (err, follow) => {
      patchFollow(client, id, !follow);
      toast({ description: `That didn't save. ${errorText(err)}`, variant: "destructive" });
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ["articles", "/feed/following"] }),
  });

  if (!isSignedIn) return <SignInButton aria-label={`Sign in to follow ${name}`} {...props}>Follow</SignInButton>;
  return (
    <Button
      variant={isFollowed ? "outline" : "default"}
      // Not disabled while saving: that would drop keyboard focus.
      onClick={() => !isPending && mutate(!isFollowed)}
      aria-label={isFollowed ? `Following ${name}. Press to unfollow.` : `Follow ${name}`}
      {...props}
    >
      {isFollowed ? "Following" : "Follow"}
    </Button>
  );
};

export default FollowButton;
