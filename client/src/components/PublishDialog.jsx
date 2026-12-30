import { useState } from "react";
import CoverPicker from "@/components/CoverPicker";
import Field from "@/components/Field";
import FormError from "@/components/FormError";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { tagProblem } from "@/lib/draft";
import { uploadToCloudinary } from "@/utils/cloudinary";
import { CANT_OPEN, canOpen } from "@/utils/cropImage";

const VISIBILITY = {
  public: "Everyone can find and read it.",
  unlisted: "Only people with the link can read it.",
  private: "Only you can read it.",
};

// The last step: choices that matter only when the writing is done.
// A sheet from the bottom on phones, a centred box on wider screens.
const PublishDialog = ({ open, onOpenChange, form, change, isPublished, busy, problem, onFinish }) => {
  const [uploading, setUploading] = useState(false);
  const [coverProblem, setCoverProblem] = useState("");

  const badTags = tagProblem(form.tags);

  const finish = () => (badTags ? document.getElementById("tags").focus() : onFinish());

  const uploadCover = async (file) => {
    if (!(await canOpen(file))) return setCoverProblem(CANT_OPEN);
    setUploading(true);
    setCoverProblem("");
    try {
      change({ thumbnail: await uploadToCloudinary(file, "thumbnails") });
    } catch (err) {
      // The full error holds the upload signature, so log only its message.
      console.error("Cover upload failed:", err.message);
      setCoverProblem("The cover image didn't upload. Try again, or use a smaller image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="[&>button.absolute]:right-2 [&>button.absolute]:top-2 [&>button.absolute]:flex [&>button.absolute]:h-11 [&>button.absolute]:w-11 [&>button.absolute]:items-center [&>button.absolute]:justify-center [&>button.absolute]:rounded-full bottom-0 top-auto max-h-[92dvh] translate-y-0 gap-6 overflow-y-auto rounded-t-3xl bg-card p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:bottom-auto sm:top-[50%] sm:max-w-md sm:translate-y-[-50%] sm:rounded-3xl sm:p-6">
        <div>
          <DialogTitle className="pr-8 text-xl">{isPublished ? "Save your changes" : "Publish your article"}</DialogTitle>
          <DialogDescription className="mt-1 text-base">
            {isPublished ? "Readers will see the new version." : "You can still edit it after you publish."}
          </DialogDescription>
        </div>

        <div className="space-y-2">
          <CoverPicker image={form.thumbnail} uploading={uploading} onPick={uploadCover} onRemove={() => change({ thumbnail: "" })} />
          <FormError>{coverProblem}</FormError>
        </div>

        <Field
          id="tags"
          label="Tags (optional)"
          hint="Up to 5, with commas between them. Tags help people find your article."
          placeholder="ocean, travel"
          value={form.tags}
          error={badTags}
          onChange={(e) => change({ tags: e.target.value })}
        />

        <Field
          as="select"
          id="visibility"
          label="Who can read it"
          hint={VISIBILITY[form.visibility]}
          value={form.visibility}
          onChange={(e) => change({ visibility: e.target.value })}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <option value="public">Everyone</option>
          <option value="unlisted">People with the link</option>
          <option value="private">Only me</option>
        </Field>

        <FormError>{problem && `${problem} Your text is safe on this device.`}</FormError>
        <Button size="lg" className="w-full" onClick={finish} disabled={uploading || busy}>
          {isPublished ? (busy ? "Saving..." : "Save changes") : busy ? "Publishing..." : "Publish"}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default PublishDialog;
