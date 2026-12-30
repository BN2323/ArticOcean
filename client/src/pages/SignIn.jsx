import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import AuthField from "@/components/AuthField";
import FormError from "@/components/FormError";
import GoogleSignIn from "@/components/GoogleSignIn";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useFormError } from "@/hooks/use-form-error";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { saveSession } from "@/lib/session";

const EMAIL = { id: "email", label: "Email", type: "email", autoComplete: "email" };
const PASSWORD = { id: "password", label: "Password", autoComplete: "current-password" };

const SignIn = () => {
  const { from = "/", email = "", notice } = useLocation().state ?? {}; // from: the page they were on
  const [formData, setFormData] = useState({ email, password: "" });
  const { formError, fieldError, setFieldError, showMessage, clearError, checkAll, checkSoon, checkOne } = useFormError(["email", "password"]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useTitle("Sign in");

  const change = (id, value) => setFormData((old) => ({ ...old, [id]: value }));

  const finish = () => navigate(from, { replace: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!checkAll([EMAIL, PASSWORD], formData)) return;
    clearError();
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", formData);
      saveSession(data.token, data.user);
      finish();
    } catch (err) {
      // The full error holds the password, so log only its message.
      console.error("Login failed:", err.message);
      const message = errorText(err);
      showMessage(message === "Invalid credentials" ? "The email or password is wrong. Check both and try again." : message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      intro="Pick up where you left off."
      footer={<>New here? <Link to="/signup" state={{ from }} className="font-semibold text-link underline underline-offset-4">Create account</Link></>}
    >
      {notice && <p role="status" className="mt-4 rounded-xl bg-accent px-4 py-3 text-center text-accent-foreground">{notice}</p>}
      <GoogleSignIn onDone={finish} onEmail={(known) => change("email", known)} />
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        <AuthField
          {...EMAIL}
          value={formData.email}
          error={fieldError("email")}
          onChange={(e) => {
            change("email", e.target.value);
            checkSoon(EMAIL, e.target.value);
          }}
          onBlur={(e) => checkOne(EMAIL, e.target.value)}
          required
        />
        <AuthField
          as={PasswordInput}
          {...PASSWORD}
          aside={<Link to="/forgot-password" state={{ email: formData.email }} className="-my-3 py-3 text-sm font-semibold text-link hover:underline">Forgot password?</Link>}
          value={formData.password}
          error={fieldError("password")}
          onChange={(e) => {
            change("password", e.target.value);
            setFieldError("password", "");
          }}
          required
        />
        <FormError>{formError}</FormError>
        <SubmitButton disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
