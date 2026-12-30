import { lazy, Suspense, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import FormError from "@/components/FormError";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cropImage } from "@/utils/cropImage";

// Only people who choose a picture download the cropper.
const Cropper = lazy(() => import("react-easy-crop"));

const MAX_ZOOM = 4;
const PICTURE_SIZE = 512; // sharp at the largest size we show, on any screen

// Choose which part of a profile picture shows. image: the address of the chosen file.
const CropDialog = ({ image, onDone, onCancel }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState(null); // in the picture's own pixels
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const finish = async () => {
    setBusy(true);
    setProblem("");
    try {
      onDone(await cropImage(image, area, PICTURE_SIZE));
    } catch (err) {
      console.error("Crop failed:", err.message);
      setProblem("The picture couldn't be cropped. Try another one.");
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-3xl bg-card p-5 sm:rounded-3xl">
        <div>
          <DialogTitle className="pr-8 text-xl">Adjust your picture</DialogTitle>
          <DialogDescription className="mt-1 text-base">Drag to move it. Pinch or use the slider to zoom.</DialogDescription>
        </div>

        <div className="relative h-[min(20rem,50dvh)] overflow-hidden rounded-2xl bg-[#0B2A45] has-[[role=group]:focus-visible]:ring-2 has-[[role=group]:focus-visible]:ring-ring has-[[role=group]:focus-visible]:ring-offset-2 has-[[role=group]:focus-visible]:ring-offset-card">
          <Suspense fallback={<p role="status" className="flex h-full items-center justify-center text-white">Opening your picture...</p>}>
            <Cropper
              image={image}
              crop={crop}
              zoom={zoom}
              maxZoom={MAX_ZOOM}
              aspect={1}
              cropShape="round"
              showGrid={false}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={(_, pixels) => setArea(pixels)}
              cropperProps={{ "aria-label": "Picture position. Use the arrow keys to move it.", role: "group" }}
              mediaProps={{ alt: "" }}
            />
          </Suspense>
        </div>

        <div className="flex items-center gap-3 text-muted-foreground">
          <ZoomOut aria-hidden="true" className="h-5 w-5 shrink-0" />
          <input
            type="range"
            aria-label="Zoom"
            aria-valuetext={`${Math.round(zoom * 100)}%`}
            min={1}
            max={MAX_ZOOM}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="h-11 w-full cursor-pointer rounded-lg accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <ZoomIn aria-hidden="true" className="h-5 w-5 shrink-0" />
        </div>

        <FormError>{problem}</FormError>
        <div className="flex gap-2">
          <Button type="button" variant="outline" className="h-11 flex-1" onClick={onCancel}>Cancel</Button>
          <Button type="button" className="h-11 flex-1" disabled={!area || busy} onClick={finish}>{busy ? "Cropping..." : "Use picture"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CropDialog;
