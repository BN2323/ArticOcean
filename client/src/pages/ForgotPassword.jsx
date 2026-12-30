import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import AuthField from "@/components/AuthField";
import FormError from "@/components/FormError";
import SubmitButton from "@/components/SubmitButton";
import { useFormError } from "@/hooks/use-form-error";
import { useTitle } from "@/hooks/use-title";
import { api } from "@/lib/api";
import { sentCode } from "@/lib/codes";

const EMAIL = { id: "email", label: "Email", type: "email", autoComplete: "email" };

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState(useLocation().state?.email ?? ""); // typed on the sign in page
  const { formError, fieldError, showError, clearError, checkAll, checkSoon, checkOne } = useFormError(["email"]);
  const [sending, setSending] = useState(false);
  useTitle("Forgot password");

  const send = async (e) => {
    e.preventDefault();
    if (!checkAll([EMAIL], { email })) return;
    clearError();
    setSending(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      sentCode.write("reset", email.trim());
      navigate("/reset-password");
    } catch (err) {
      showError(err);
      setSending(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot password"
      intro="We'll email you a code to choose a new password."
      footer={<>Remembered it? <Link to="/signin" state={{ email }} className="font-semibold text-link underline underline-offset-4">Sign in</Link></>}
    >
      <form onSubmit={send} noValidate className="mt-6 space-y-5">
        <AuthField
          {...EMAIL}
          value={email}
          error={fieldError("email")}
          onChange={(e) => {
            setEmail(e.target.value);
            clearError();
            checkSoon(EMAIL, e.target.value);
          }}
          onBlur={(e) => checkOne(EMAIL, e.target.value)}
          required
        />
        <FormError>{formError}</FormError>
        <SubmitButton disabled={sending}>{sending ? "Sending..." : "Send code"}</SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default ForgotPassword;
