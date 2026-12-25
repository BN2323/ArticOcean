import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import SignInButton from "@/components/SignInButton";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "@/lib/api";
import { useSession } from "@/lib/session";
import { followUser, unfollowUser } from "@/services/articleService";

const Stat = ({ value, one, many }) => (
  <span>
    <strong className="font-bold text-foreground">{(value || 0).toLocaleString()}</strong> {value === 1 ? one : many}
  </span>
);

// queryKey: where this profile is cached, so following updates it at once.
const ProfileHeader = ({ user, isMe, queryKey }) => {
  const { isSignedIn } = useSession();
  const [saving, setSaving] = useState(false);
  const client = useQueryClient();
  const { toast } = useToast();

  const toggleFollow = async () => {
    const { isFollowed } = user;
    setSaving(true);
    try {
      await (isFollowed ? unfollowUser(user.id) : followUser(user.id));
      client.setQueryData(queryKey, (old) => ({ ...old, isFollowed: !isFollowed, followers: old.followers + (isFollowed ? -1 : 1) }));
      client.invalidateQueries({ queryKey: ["articles", "/feed/following"] });
    } catch (err) {
      toast({ description: `That didn't save. ${errorText(err)}`, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="px-4 pb-6 pt-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="break-words text-2xl sm:text-[1.75rem]">{user.name}</h2>
          <p className="text-muted-foreground">@{user.username}</p>
        </div>
        <UserAvatar user={user} className="h-20 w-20 text-3xl" />
      </div>
      {user.bio && <p className="mt-3 max-w-md whitespace-pre-line leading-normal">{user.bio}</p>}

      <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        <Stat value={user.followers} one="follower" many="followers" />
        <Stat value={user.following} one="following" many="following" />
        <Stat value={user.totalLikes} one="like" many="likes" />
      </p>
      <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        {user.location && <span>{user.location}</span>}
        <span>Joined {user.joinDate}</span>
        {user.website && (
          <a href={`https://${user.website}`} target="_blank" rel="noopener noreferrer" className="break-all text-link hover:underline">
            {user.website}
          </a>
        )}
      </p>

      <div className="mt-5">
        {isMe ? (
          <Button asChild variant="outline" className="w-full"><Link to="/settings">Edit profile</Link></Button>
        ) : !isSignedIn ? (
          <SignInButton className="w-full">Sign in to follow</SignInButton>
        ) : (
          <Button className="w-full" variant={user.isFollowed ? "outline" : "default"} disabled={saving} onClick={toggleFollow} title={user.isFollowed ? "Unfollow" : undefined} aria-label={user.isFollowed ? `Following ${user.name}. Press to unfollow.` : undefined}>
            {user.isFollowed ? "Following" : "Follow"}
          </Button>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
