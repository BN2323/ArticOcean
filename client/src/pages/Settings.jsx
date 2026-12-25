import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import AvatarPicker from "@/components/AvatarPicker";
import Column from "@/components/Column";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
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
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/user");
        setProfile(toForm(res.data));
        setLoaded(true);
      } catch (err) {
        setError(`Your profile didn't load. ${errorText(err)}`);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => setProfile({ ...profile, [e.target.id]: e.target.value });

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
    setError("");

    try {
      const newPicture = avatarFile && (await uploadPicture());
      const res = await api.put("/user", { ...profile, avatar: newPicture || profile.avatar });
      const saved = toForm(res.data.user);
      setProfile(saved);
      updateSessionUser(saved);
      client.invalidateQueries(); // the name and picture appear on every page

      if (avatarFile && !newPicture) {
        // The chosen picture stays, so saving again retries it.
        setError("Your picture didn't upload, but everything else is saved. Save again to retry, or choose a smaller picture.");
      } else {
        setAvatarFile(null);
        toast({ description: "Changes saved" });
      }
    } catch (err) {
      setError(`Your changes weren't saved. ${errorText(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Column title="Settings">
      <form onSubmit={handleSave} className="p-5 sm:p-7">
        <fieldset disabled={!loaded || saving} className="space-y-6">
          <legend className="mb-5 text-lg font-bold">Profile</legend>
          <AvatarPicker user={{ ...profile, id: me?.id }} file={avatarFile} onPick={setAvatarFile} />
          <Field id="name" label="Name" value={profile.name} onChange={handleChange} maxLength={255} required />
          <Field id="username" label="Username" value={profile.username} onChange={handleChange} minLength={3} maxLength={20} required />
          <Field
            as={Textarea}
            id="bio"
            label="Bio"
            hint="Shown on your profile and under your articles"
            rows={4}
            value={profile.bio}
            onChange={handleChange}
            maxLength={2000}
            className="text-base md:text-sm"
          />
          <Field id="location" label="Location" value={profile.location} onChange={handleChange} maxLength={255} />
          <Field id="website" label="Website" value={profile.website} onChange={handleChange} maxLength={255} placeholder="example.com" />
          <FormError>{error}</FormError>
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
    </Column>
  );
};

export default Settings;
