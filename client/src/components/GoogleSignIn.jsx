import { useLayoutEffect, useRef, useState } from "react";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { useTheme } from "next-themes";
import FormError from "@/components/FormError";
import { api, errorText } from "@/lib/api";
import { saveSession } from "@/lib/session";

// Not a secret: every website with a Google button shows its client ID.
const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "668761095790-c3ekfnrpd05ltmfr87bhl2dmnlrcpkpi.apps.googleusercontent.com";

// Google's answer holds the person's email in its middle part.
const readEmail = (credential) => {
  try {
    return JSON.parse(atob(credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))).email ?? "";
  } catch {
    return "";
  }
};

// Google's own button, then "or" before the form. Shows nothing when Google can't be used.
// onEmail gets the address when that email already has a password account.
const GoogleSignIn = ({ onDone, onEmail }) => {
  const { resolvedTheme } = useTheme();
  const [error, setError] = useState("");
  const [unavailable, setUnavailable] = useState(false);
  const [width, setWidth] = useState(0);
  const box = useRef(null);

  // Google draws the button in pixels, 400 at most.
  useLayoutEffect(() => {
    setWidth(Math.min(400, Math.floor(box.current?.clientWidth ?? 0)));
  }, []);

  if (unavailable) return null;

  const finish = async ({ credential }) => {
    setError("");
    try {
      const { data } = await api.post("/auth/google", { credential });
      saveSession(data.token, data.user);
      onDone();
    } catch (err) {
      console.error("Google sign in failed:", err.message);
      if (err.response?.status === 503) return setUnavailable(true);
      if (err.response?.status === 409) onEmail(readEmail(credential));
      setError(errorText(err));
    }
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Google's frame is light. Without this, browsers paint a white box behind it in dark mode. */}
      <div ref={box} className="flex min-h-11 justify-center [color-scheme:light]">
        {width > 0 && (
          <GoogleOAuthProvider clientId={CLIENT_ID} locale="en" onScriptLoadError={() => setUnavailable(true)}>
            <GoogleLogin
              locale="en"
              text="continue_with"
              shape="pill"
              size="large"
              theme={resolvedTheme === "dark" ? "filled_black" : "outline"}
              width={width}
              onSuccess={finish}
              onError={() => setError("Google sign in didn't finish. Try again.")}
            />
          </GoogleOAuthProvider>
        )}
      </div>
      <FormError>{error}</FormError>
      <p className="flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</p>
    </div>
  );
};

export default GoogleSignIn;
