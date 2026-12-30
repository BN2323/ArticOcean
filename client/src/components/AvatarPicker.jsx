import { useEffect, useState } from "react";
import { Camera } from "lucide-react";
import CropDialog from "@/components/CropDialog";
import FormError from "@/components/FormError";
import ImageInput from "@/components/ImageInput";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { CANT_OPEN, canOpen } from "@/utils/cropImage";

// An address the browser can show for a chosen file, freed when it's no longer needed.
const useFileUrl = (file) => {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return setUrl(null);
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
};

// Tap the picture to change it: choose a file, then which part of it shows.
// The cropped file goes up with onPick, and is uploaded when the form is saved.
// Pass onRemove to let people go back to having no picture.
const AvatarPicker = ({ user, file, onPick, onRemove, label = "Profile picture" }) => {
  const [original, setOriginal] = useState(null); // kept, so it can be adjusted again
  const [cropping, setCropping] = useState(false);
  const [problem, setProblem] = useState("");
  const originalUrl = useFileUrl(original);
  const preview = useFileUrl(file);

  const choose = async (chosen) => {
    const isPicture = await canOpen(chosen);
    setProblem(isPicture ? "" : CANT_OPEN);
    if (!isPicture) return;
    setOriginal(chosen);
    setCropping(true);
  };

  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <ImageInput id="avatar" label={label} onPick={choose} />
      <label
        htmlFor="avatar"
        className="relative cursor-pointer rounded-full peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-4 peer-focus-visible:ring-offset-card"
      >
        <UserAvatar user={{ ...user, avatar: preview || user?.avatar }} className="h-24 w-24 text-3xl" />
        <span className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground">
          <Camera aria-hidden="true" className="h-4 w-4" />
        </span>
      </label>
      <p role="status" className="text-sm text-muted-foreground">{file ? "Save changes to use this picture." : label}</p>
      <FormError>{problem}</FormError>
      {file && (
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-11" onClick={() => setCropping(true)}>Adjust</Button>
          <Button type="button" variant="outline" className="h-11" onClick={() => onPick(null)}>Undo</Button>
        </div>
      )}
      {!file && user?.avatar && onRemove && <Button type="button" variant="outline" className="h-11" onClick={onRemove}>Remove picture</Button>}

      {cropping && originalUrl && (
        <CropDialog
          image={originalUrl}
          onCancel={() => setCropping(false)}
          onDone={(cropped) => {
            onPick(cropped);
            setCropping(false);
          }}
        />
      )}
    </div>
  );
};

export default AvatarPicker;
