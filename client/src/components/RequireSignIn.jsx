import { Outlet, useLocation } from "react-router-dom";
import Column from "@/components/Column";
import SignInButton from "@/components/SignInButton";
import StateMessage from "@/components/StateMessage";
import { useSession } from "@/lib/session";

const REASONS = {
  write: ["Sign in to write", "Your drafts save to your account as you type."],
  drafts: ["Sign in to see your drafts", "Drafts are only visible to you."],
  bookmarks: ["Sign in to see your bookmarks", "Bookmark any article and find it here later."],
  settings: ["Sign in to change your settings"],
  "verify-email": ["Sign in to confirm your email"],
  notifications: ["Sign in to see your notifications"],
  profile: ["Sign in to see your profile"],
};

const RequireSignIn = () => {
  const { isSignedIn } = useSession();
  const { pathname } = useLocation();
  if (isSignedIn) return <Outlet />;

  const [title, text] = REASONS[pathname.split("/")[1]] ?? ["Sign in to open this page"];
  return (
    <Column title="ArticOcean">
      <StateMessage
        title={title}
        action={
          <div className="flex gap-3">
            <SignInButton />
            <SignInButton to="/signup" variant="outline">Create account</SignInButton>
          </div>
        }
      >
        {text}
      </StateMessage>
    </Column>
  );
};

export default RequireSignIn;
