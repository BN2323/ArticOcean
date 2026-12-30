import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CodeInput from "@/components/CodeInput";
import Column from "@/components/Column";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import ResendCode from "@/components/ResendCode";
import StateMessage from "@/components/StateMessage";
import { Button } from "@/components/ui/button";
import { useFormError } from "@/hooks/use-form-error";
import { useTitle } from "@/hooks/use-title";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { isStillValid, sentCode } from "@/lib/codes";
import { updateSessionUser, useSession } from "@/lib/session";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/";
  const { user } = useSession();
  const { toast } = useToast();
  const purpose = `verify-${user?.id}`;
  const [sent, setSent] = useState(() => sentCode.read(purpose));
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(""); // "sending" or "checking"
  const { formError, fieldError, showError, clearError } = useFormError(["code"]);
  useTitle("Confirm your email");

  const send = async () => {
    clearError();
    setBusy("sending");
    try {
      await api.post("/auth/verify-email/send");
      setSent(sentCode.write(purpose, user.email));
      setCode("");
    } catch (err) {
      // Confirmed earlier, perhaps on another device.
      if (err.response?.status === 400) updateSessionUser({ isEmailVerified: true });
      else showError(err);
    } finally {
      setBusy("");
    }
  };

  useEffect(() => {
    // Opening the page asks for a code, unless the last one still works.
    if (user?.isEmailVerified !== true && !isStillValid(sent)) send();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on opening
  }, []);

  const check = async (digits) => {
    clearError();
    setBusy("checking");
    try {
      await api.post("/auth/verify-email", { code: digits });
      sentCode.clear(purpose);
      navigate(from, { replace: true });
      updateSessionUser({ isEmailVerified: true });
      toast({ description: "Email confirmed" });
    } catch (err) {
      showError(err);
      setBusy("");
    }
  };

  if (user?.isEmailVerified) {
    return (
      <Column title="Confirm your email" back>
        <StateMessage title="Your email is confirmed" action={<Button asChild><Link to="/">Go to Home</Link></Button>}>
          You can use it to recover your account.
        </StateMessage>
      </Column>
    );
  }

  return (
    <Column title="Confirm your email" back>
      <div className="mx-auto max-w-sm px-5 py-8">
        <p role="status" className="text-center text-muted-foreground">
          {busy === "sending" ? "Sending a code to " : sent ? "We sent a code to " : "We'll send a code to "}
          <strong className="break-all font-semibold text-foreground">{user?.email ?? "your email"}</strong>.
        </p>
        <div className="mt-6">
          <Field
            as={CodeInput}
            id="code"
            label="6-digit code"
            value={code}
            error={fieldError("code")}
            readOnly={busy === "checking"}
            autoFocus
            onCode={(next) => {
              setCode(next);
              clearError();
              if (next.length === 6 && next !== code) check(next);
            }}
          />
          {busy === "checking" && <p role="status" className="mt-2 text-sm text-muted-foreground">Checking...</p>}
          <ResendCode sent={sent} onSend={send} busy={busy === "sending"} />
          <FormError>{formError}</FormError>
        </div>
      </div>
    </Column>
  );
};

export default VerifyEmail;
