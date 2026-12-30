import { ImagePlus } from "lucide-react";
import ImageInput from "@/components/ImageInput";
import { Button } from "@/components/ui/button";

const CoverPicker = ({ image, uploading, onPick, onRemove }) => (
  <div>
    <ImageInput id="cover" label={image ? "Change cover image" : "Add a cover image"} disabled={uploading} onPick={onPick} />
    <label
      htmlFor="cover"
      className="flex aspect-[16/10] w-full cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border border-dashed border-input bg-canvas text-muted-foreground hover:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background"
    >
      {uploading ? (
        <span role="status">Uploading...</span>
      ) : image ? (
        <img src={image} alt="Your cover" className="h-full w-full object-cover" />
      ) : (
        <>
          <ImagePlus aria-hidden="true" className="h-7 w-7" />
          <span className="font-semibold text-foreground">Add a cover image</span>
          <span className="text-sm">Optional. It shows in the feed.</span>
        </>
      )}
    </label>
    {image && !uploading && (
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Tap the image to change it.</p>
        <Button variant="outline" size="sm" onClick={onRemove}>Remove cover</Button>
      </div>
    )}
  </div>
);

export default CoverPicker;
