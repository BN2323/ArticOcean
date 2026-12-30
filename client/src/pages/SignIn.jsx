import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import GoogleSignIn from "@/components/GoogleSignIn";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { saveSession } from "@/lib/session";

const SignIn = () => {
  const { from = "/", email = "", notice } = useLocation().state ?? {}; // from: the page they were on
  const [formData, setFormData] = useState({ email, password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useTitle("Sign in");

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const finish = () => navigate(from, { replace: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", formData);
      saveSession(data.token, data.user);
      finish();
    } catch (err) {
      // The full error holds the password, so log only its message.
      console.error("Login failed:", err.message);
      const message = errorText(err);
      setError(message === "Invalid credentials" ? "The email or password is wrong. Check both and try again." : message);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      footer={<>New here? <Link to="/signup" state={{ from }} className="font-semibold text-link underline underline-offset-4">Create account</Link></>}
    >
      {notice && <p role="status" className="mt-4 rounded-xl bg-accent px-4 py-3 text-center text-accent-foreground">{notice}</p>}
      <GoogleSignIn onDone={finish} onEmail={(known) => setFormData((old) => ({ ...old, email: known }))} />
      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        <Field id="email" label="Email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
        <Field
          as={PasswordInput}
          id="password"
          label="Password"
          aside={<Link to="/forgot-password" state={{ email: formData.email }} className="-my-3 py-3 text-sm font-semibold text-link hover:underline">Forgot password?</Link>}
          autoComplete="current-password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <FormError>{error}</FormError>
        <SubmitButton disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
