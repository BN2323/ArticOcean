import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

// One quiet line until the email is confirmed. Nothing is blocked without it.
const ConfirmEmailNotice = ({ canClose = false }) => {
  const { user } = useSession();
  const key = `confirm-email-closed-${user?.id}`;
  const [closed, setClosed] = useState(() => canClose && localStorage.getItem(key) === "yes");
  const { pathname } = useLocation();
  // Only false means "not confirmed". Older logins don't say.
  if (user?.isEmailVerified !== false || closed) return null;

  const close = () => {
    localStorage.setItem(key, "yes");
    setClosed(true);
  };

  return (
    <div className="flex items-center gap-2 border-b bg-canvas py-2 pl-4 pr-2 text-sm sm:pl-6">
      <p className="min-w-0 flex-1">Confirm your email so you can recover your account.</p>
      <Button asChild variant="outline" size="sm" className="h-11"><Link to="/verify-email" state={{ from: pathname }}>Confirm</Link></Button>
      {canClose && <Button variant="ghost" size="icon" aria-label="Close this message" className="h-11 w-11" onClick={close}><X /></Button>}
    </div>
  );
};

export default ConfirmEmailNotice;
