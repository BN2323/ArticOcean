import { useState } from "react";
import { Link } from "react-router-dom";
import CommentForm from "@/components/CommentForm";
import ConfirmDelete from "@/components/ConfirmDelete";
import ReportMenu from "@/components/ReportMenu";
import ThreadRow from "@/components/ThreadRow";
import TimeAgo from "@/components/TimeAgo";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

const FIRST_REPLIES = 2;
const smallButton = "h-11 px-2 text-sm text-muted-foreground hover:underline";

// One comment. With `replies` it also shows the conversation under it, moved in once.
const Comment = ({ comment, replies = [], line, onReply, onDelete }) => {
  const { isSignedIn, user: me } = useSession();
  const [replying, setReplying] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const { id, userId, commenter, content, createdAt, parentId } = comment;
  const name = commenter?.name;
  const shown = showAll ? replies : replies.slice(0, FIRST_REPLIES);
  const hidden = replies.length - shown.length;

  const reply = async (text) => {
    await onReply(text, id);
    setReplying(false);
    setShowAll(true); // so the new reply is on screen
  };

  return (
    <ThreadRow line={line} className="pt-2" avatar={<UserAvatar user={commenter} className="h-9 w-9" />}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex items-baseline gap-2">
            <Link to={`/profile/${userId}`} className="truncate font-bold hover:underline">{name}</Link>
            <TimeAgo date={createdAt} />
          </p>
          <p className="whitespace-pre-line break-words leading-normal">{content}</p>
        </div>
        {userId !== me?.id && <ReportMenu type="comment" id={id} label={`Options for ${name}'s comment`} className="-mr-2 -mt-1.5" />}
      </div>

      {isSignedIn ? (
        <div className="-ml-2 flex">
          <button type="button" className={smallButton} aria-expanded={replying} aria-label={`Reply to ${name}`} onClick={() => setReplying(!replying)}>Reply</button>
          {userId === me?.id && (
            <ConfirmDelete
              thing="comment"
              warning={parentId ? "Other people won't see it any more." : "Replies to it will be deleted too."}
              onDelete={() => onDelete(comment)}
            >
              <button type="button" className={smallButton}>Delete</button>
            </ConfirmDelete>
          )}
        </div>
      ) : (
        <div className="h-4" />
      )}
      {replying && <CommentForm label={`Reply to ${name}`} placeholder={`Reply to ${name}`} autoFocus onPost={reply} onCancel={() => setReplying(false)} />}

      {shown.length > 0 && (
        <ul aria-label={`Replies to ${name}`}>
          {shown.map((item, i) => (
            <li key={item.id}><Comment comment={item} line={i < shown.length - 1} onReply={onReply} onDelete={onDelete} /></li>
          ))}
        </ul>
      )}
      {hidden > 0 && (
        <Button variant="link" className="mb-2 h-11 p-0 text-link" onClick={() => setShowAll(true)}>Show {hidden} more {hidden === 1 ? "reply" : "replies"}</Button>
      )}
    </ThreadRow>
  );
};

export default Comment;
