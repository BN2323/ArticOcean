import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import ImageInput from "@/components/ImageInput";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";

// Tap the picture to change it. Shows the choice before it is uploaded; pass the file up with onPick.
// Pass onRemove to let people go back to having no picture.
const AvatarPicker = ({ user, file, onPick, onRemove, label = "Profile picture" }) => {
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <ImageInput id="avatar" label={label} onPick={onPick} />
      <label
        htmlFor="avatar"
        className="relative cursor-pointer rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-card"
      >
        <UserAvatar user={{ ...user, avatar: preview || user?.avatar }} className="h-24 w-24 text-3xl" />
        <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground">
          <Camera aria-hidden="true" className="h-4 w-4" />
        </span>
      </label>
      <p aria-hidden="true" className="text-sm text-muted-foreground">{label}</p>
      {file && <Button type="button" variant="outline" size="sm" onClick={() => onPick(null)}>Undo new picture</Button>}
      {!file && user?.avatar && onRemove && <Button type="button" variant="outline" size="sm" onClick={onRemove}>Remove picture</Button>}
    </div>
  );
};

export default AvatarPicker;
