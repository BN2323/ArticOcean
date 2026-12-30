import { Link } from "react-router-dom";
import FollowButton from "@/components/FollowButton";
import PersonMenu from "@/components/PersonMenu";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { useBlock } from "@/hooks/use-block";

const Stat = ({ value, one, many }) => (
  <span>
    <strong className="font-bold text-foreground">{(value || 0).toLocaleString()}</strong> {value === 1 ? one : many}
  </span>
);

const ProfileHeader = ({ user, isMe }) => {
  const { unblock } = useBlock(user);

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
        ) : (
          <div className="flex gap-2">
            {user.isBlocked ? (
              <Button variant="outline" className="h-11 flex-1" disabled={unblock.isPending} onClick={() => unblock.mutate()}>Unblock</Button>
            ) : (
              <FollowButton person={user} className="h-11 flex-1" />
            )}
            <PersonMenu person={user} />
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
