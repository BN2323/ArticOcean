import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import AuthField from "@/components/AuthField";
import FormError from "@/components/FormError";
import GoogleSignIn from "@/components/GoogleSignIn";
import PasswordInput from "@/components/PasswordInput";
import SubmitButton from "@/components/SubmitButton";
import { useFormError } from "@/hooks/use-form-error";
import { useUsernameCheck } from "@/hooks/use-username-check";
import { useTitle } from "@/hooks/use-title";
import { api } from "@/lib/api";
import { saveSession } from "@/lib/session";

// Limits match the API's rules.
const FIELDS = [
  { id: "name", label: "Name", hint: "Shown on your articles and comments", autoComplete: "name", maxLength: 255 },
  { id: "username", label: "Username", hint: "3 to 20 characters. You can change it later.", autoComplete: "username", minLength: 3, maxLength: 20 },
  { id: "email", label: "Email", type: "email", autoComplete: "email" },
  { id: "password", as: PasswordInput, label: "Password", hint: "At least 8 characters", autoComplete: "new-password", minLength: 8 },
];
const FIELD_IDS = FIELDS.map((field) => field.id);

const SignUp = () => {
  const navigate = useNavigate();
  const from = useLocation().state?.from || "/"; // the page they were on
  useTitle("Create account");
  const [formData, setFormData] = useState({ name: "", email: "", password: "", username: "" });
  const { formError, fieldError, showError, clearError, checkAll, checkSoon, checkOne } = useFormError(FIELD_IDS);
  const [loading, setLoading] = useState(false);
  const username = useUsernameCheck(formData.username);

  const finish = () => navigate(from, { replace: true });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!checkAll(FIELDS, formData, { username: username.problem })) return;
    clearError();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", formData);
      saveSession(data.token, data.user);
      finish();
    } catch (err) {
      // The full error holds the password, so log only its message.
      console.error("Register failed:", err.message);
      if (err.response?.data?.message === "Username already taken") username.markTaken();
      showError(err);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      intro="Write, follow people and join the conversation."
      footer={<>Already have an account? <Link to="/signin" state={{ from }} className="font-semibold text-link underline underline-offset-4">Sign in</Link></>}
    >
      {/* An email that already has an account can only sign in with its password. */}
      <GoogleSignIn onDone={finish} onEmail={(email) => setFormData((old) => ({ ...old, email }))} />
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {FIELDS.map((field) => (
          <AuthField
            key={field.id}
            {...field}
            value={formData[field.id]}
            error={fieldError(field.id)}
            {...(field.id === "password" && { hintDone: formData.password.length >= field.minLength })}
            {...(field.id === "username" && {
              error: username.problem || fieldError("username"),
              hint: username.hint || field.hint,
              hintDone: username.isFree,
              hintLive: true,
            })}
            onChange={(e) => {
              const { value } = e.target;
              setFormData((old) => ({ ...old, [field.id]: value }));
              checkSoon(field, value);
            }}
            onBlur={(e) => checkOne(field, e.target.value)}
            required
          />
        ))}
        <FormError>{formError}</FormError>
        <SubmitButton disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </SubmitButton>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
