import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import CodeInput from "@/components/CodeInput";
import Field from "@/components/Field";
import AuthField from "@/components/AuthField";
import FormError from "@/components/FormError";
import PasswordInput from "@/components/PasswordInput";
import ResendCode from "@/components/ResendCode";
import SubmitButton from "@/components/SubmitButton";
import { useFormError } from "@/hooks/use-form-error";
import { useTitle } from "@/hooks/use-title";
import { api } from "@/lib/api";
import { sentCode } from "@/lib/codes";

const CODE = { id: "code", label: "6-digit code", minLength: 6 };
const PASSWORD = { id: "password", label: "New password", hint: "At least 8 characters", autoComplete: "new-password", minLength: 8 };

// The API checks the code and the new password together, so they share a page.
const ResetPassword = () => {
  const navigate = useNavigate();
  const [sent, setSent] = useState(() => sentCode.read("reset"));
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(""); // "saving" or "sending"
  const { formError, fieldError, setFieldError, showError, clearError, checkAll, checkSoon, checkOne } = useFormError(["code", "password"]);
  useTitle("Choose a new password");

  if (!sent) return <Navigate to="/forgot-password" replace />;
  const { email } = sent;

  const save = async (e) => {
    e.preventDefault();
    if (!checkAll([CODE, PASSWORD], { code, password })) return;
    clearError();
    setBusy("saving");
    try {
      await api.post("/auth/reset-password", { email, code, password });
      navigate("/signin", { replace: true, state: { email, notice: "Password changed. Sign in with your new password." } });
      sentCode.clear("reset");
    } catch (err) {
      // The full error holds the password, so log only its message.
      console.error("Password reset failed:", err.message);
      showError(err);
      setBusy("");
    }
  };

  const sendAgain = async () => {
    clearError();
    setBusy("sending");
    try {
      await api.post("/auth/forgot-password", { email });
      setSent(sentCode.write("reset", email));
      setCode("");
    } catch (err) {
      showError(err);
    } finally {
      setBusy("");
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      footer={<Link to="/signin" state={{ email }} className="font-semibold text-link underline underline-offset-4">Back to sign in</Link>}
    >
      <p className="mt-4 text-center text-muted-foreground">
        If <strong className="break-all font-semibold text-foreground">{email}</strong> has an account, we sent it a code.{" "}
        <Link to="/forgot-password" state={{ email }} className="font-semibold text-link underline underline-offset-4">Change email</Link>
      </p>
      <form onSubmit={save} noValidate className="mt-6 space-y-5">
        <div>
          <Field
            as={CodeInput}
            {...CODE}
            value={code}
            error={fieldError("code")}
            onCode={(next) => {
              setCode(next);
              setFieldError("code", "");
            }}
            onBlur={(e) => checkOne(CODE, e.target.value)}
            autoFocus
            required
          />
          <ResendCode sent={sent} onSend={sendAgain} busy={busy === "sending"} />
        </div>
        <AuthField
          as={PasswordInput}
          {...PASSWORD}
          value={password}
          error={fieldError("password")}
          hintDone={password.length >= PASSWORD.minLength}
          onChange={(e) => {
            setPassword(e.target.value);
            checkSoon(PASSWORD, e.target.value);
          }}
          onBlur={(e) => checkOne(PASSWORD, e.target.value)}
          required
        />
        <FormError>{formError}</FormError>
        <SubmitButton disabled={Boolean(busy)}>{busy === "saving" ? "Changing password..." : "Change password"}</SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default ResetPassword;
