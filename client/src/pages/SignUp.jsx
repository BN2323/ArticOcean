import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import AvatarPicker from "@/components/AvatarPicker";
import PasswordInput from "@/components/PasswordInput";
import { Button } from "@/components/ui/button";
import { useFormError } from "@/hooks/use-form-error";
import { useToast } from "@/hooks/use-toast";
import { useTitle } from "@/hooks/use-title";
import { api } from "@/lib/api";
import { saveSession, updateSessionUser } from "@/lib/session";
import { uploadToCloudinary } from "@/utils/cloudinary";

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
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: "", email: "", password: "", username: "" });
  const [avatarFile, setAvatarFile] = useState(null);
  const { formError, fieldError, showError, clearError } = useFormError(FIELD_IDS);
  const [loading, setLoading] = useState(false);

  // Uploading needs a login, so this runs after the account exists.
  const saveAvatar = async () => {
    const avatar = await uploadToCloudinary(avatarFile, "avatars");
    const { data } = await api.put("/user", { avatar });
    return data.user.avatar;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setLoading(true);
    try {
      const { name, email, password, username } = formData;
      const { data } = await api.post("/auth/register", { name, email, password, username });
      saveSession(data.token, data.user);

      if (avatarFile) {
        try {
          updateSessionUser({ avatar: await saveAvatar() });
        } catch {
          toast({ description: "Your account is ready, but your picture didn't upload. You can add it in Settings.", variant: "destructive" });
        }
      }
      navigate(from, { replace: true });
    } catch (err) {
      // The full error holds the password, so log only its message.
      console.error("Register failed:", err.message);
      showError(err);
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create account"
      footer={<>Already have an account? <Link to="/signin" state={{ from }} className="font-semibold text-link underline underline-offset-4">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <AvatarPicker label="Profile picture (optional)" user={formData} file={avatarFile} onPick={setAvatarFile} />
        {FIELDS.map((field) => (
          <Field
            key={field.id}
            {...field}
            value={formData[field.id]}
            error={fieldError(field.id)}
            onChange={(e) => {
              setFormData({ ...formData, [field.id]: e.target.value });
              if (fieldError(field.id)) clearError();
            }}
            required
          />
        ))}
        <FormError>{formError}</FormError>
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthLayout>
  );
};

export default SignUp;
