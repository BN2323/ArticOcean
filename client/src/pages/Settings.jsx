import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { ChevronRight } from "lucide-react";
import AvatarPicker from "@/components/AvatarPicker";
import Column from "@/components/Column";
import ConfirmEmailNotice from "@/components/ConfirmEmailNotice";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import LeaveGuard from "@/components/LeaveGuard";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useFormError } from "@/hooks/use-form-error";
import { useToast } from "@/hooks/use-toast";
import { useTitle } from "@/hooks/use-title";
import { api, errorText } from "@/lib/api";
import { updateSessionUser, useSession } from "@/lib/session";
import { uploadToCloudinary } from "@/utils/cloudinary";

const FIELDS = ["name", "username", "bio", "avatar", "location", "website"];

// The API sends null for empty fields, but inputs need text.
const toForm = (user) => Object.fromEntries(FIELDS.map((field) => [field, user[field] || ""]));

const Settings = () => {
  const { toast } = useToast();
  const client = useQueryClient();
  const { user: me } = useSession();
  useTitle("Settings");
  const { resolvedTheme, setTheme } = useTheme();
  const [profile, setProfile] = useState(toForm({}));
  const [saved, setSaved] = useState(null); // what the server has, or null before it loads
  const [saving, setSaving] = useState(false);
  const { formError, fieldError, setFieldError, showError, showMessage, clearError } = useFormError(FIELDS);
  const [avatarFile, setAvatarFile] = useState(null);
  const hasChanges = Boolean(saved) && (Boolean(avatarFile) || FIELDS.some((field) => profile[field] !== saved[field]));

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/user");
        setProfile(toForm(res.data));
        setSaved(toForm(res.data));
        updateSessionUser({ isEmailVerified: res.data.isEmailVerified });
      } catch (err) {
        showMessage(`Your profile didn't load. ${errorText(err)}`);
      }
    };

    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.id]: e.target.value });
    setFieldError(e.target.id, "");
  };

  // Returns null when the upload fails, so the rest of the profile can still be saved.
  const uploadPicture = async () => {
    try {
      return await uploadToCloudinary(avatarFile, "avatars");
    } catch (err) {
      // The full error holds the upload signature, so log only its message.
      console.error("Picture upload failed:", err.message);
      return null;
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    clearError();

    try {
      const newPicture = avatarFile && (await uploadPicture());
      const res = await api.put("/user", { ...profile, avatar: newPicture || profile.avatar });
      const updated = toForm(res.data.user);
      setProfile(updated);
      setSaved(updated);
      updateSessionUser(updated);
      client.invalidateQueries(); // the name and picture appear on every page

      if (avatarFile && !newPicture) {
        // The chosen picture stays, so saving again retries it.
        showMessage("Your picture didn't upload, but everything else is saved. Save again to retry, or choose a smaller picture.");
      } else {
        setAvatarFile(null);
        toast({ description: "Changes saved" });
      }
    } catch (err) {
      showError(err, "Your changes weren't saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Column title="Settings">
      <LeaveGuard when={hasChanges} />
      <ConfirmEmailNotice />
      <form onSubmit={handleSave} className="p-5 sm:p-7">
        <fieldset disabled={!saved || saving} className="space-y-6">
          <legend className="mb-5 text-lg font-bold">Profile</legend>
          <AvatarPicker user={{ ...profile, id: me?.id }} file={avatarFile} onPick={setAvatarFile} onRemove={() => setProfile({ ...profile, avatar: "" })} />
          <Field id="name" error={fieldError("name")} label="Name" value={profile.name} onChange={handleChange} maxLength={255} required />
          <Field id="username" error={fieldError("username")} label="Username" value={profile.username} onChange={handleChange} minLength={3} maxLength={20} required />
          <Field
            as={Textarea}
            id="bio"
            error={fieldError("bio")}
            label="Bio"
            hint="Shown on your profile and under your articles"
            rows={4}
            value={profile.bio}
            onChange={handleChange}
            maxLength={2000}
            className="text-base md:text-sm"
          />
          <Field id="location" error={fieldError("location")} label="Location" value={profile.location} onChange={handleChange} maxLength={255} />
          <Field id="website" error={fieldError("website")} label="Website" value={profile.website} onChange={handleChange} maxLength={255} placeholder="example.com" />
          <FormError>{formError}</FormError>
          <Button type="submit">{saving ? "Saving..." : "Save changes"}</Button>
        </fieldset>
      </form>

      <section className="border-t p-5 sm:p-7">
        <h2 className="text-lg">Appearance</h2>
        <div className="mt-4 flex items-center justify-between gap-4">
          <Label htmlFor="dark-mode" className="text-base">Dark mode</Label>
          <Switch
            id="dark-mode"
            checked={resolvedTheme === "dark"}
            onCheckedChange={(on) => setTheme(on ? "dark" : "light")}
          />
        </div>
        <p className="mt-1 text-sm text-muted-foreground">Changes this device only.</p>
      </section>

      <Link to="/settings/blocked" className="flex min-h-14 items-center justify-between border-t px-5 py-4 font-bold hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-7">
        Blocked people <ChevronRight aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
      </Link>
    </Column>
  );
};

export default Settings;
