import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import PasswordInput from "@/components/PasswordInput";
import { Button } from "@/components/ui/button";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { saveSession } from "@/lib/session";

const SignIn = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/"; // the page they were on
  useTitle("Sign in");

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data } = await api.post("/auth/login", formData);
      saveSession(data.token, data.user);
      navigate(from, { replace: true });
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
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <Field id="email" label="Email" type="email" autoComplete="email" value={formData.email} onChange={handleChange} required />
        <Field as={PasswordInput} id="password" label="Password" autoComplete="current-password" value={formData.password} onChange={handleChange} required />
        <FormError>{error}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default SignIn;
