import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

// Remembers the current page, so people come back to it after signing in.
const SignInButton = ({ to = "/signin", children = "Sign in", ...props }) => {
  const { pathname, search, hash } = useLocation();
  return (
    <Button asChild {...props}>
      <Link to={to} state={{ from: pathname + search + hash }}>{children}</Link>
    </Button>
  );
};

export default SignInButton;
