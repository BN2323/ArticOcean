import { useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "@/lib/session";

// Sign in and Create account are no use to someone who is signed in.
const SignedOutOnly = () => {
  const { isSignedIn } = useSession();
  // Checked once, on arrival. After signing in, the form itself decides where to go next.
  const [cameSignedIn] = useState(isSignedIn);
  return cameSignedIn ? <Navigate to="/" replace /> : <Outlet />;
};

export default SignedOutOnly;
