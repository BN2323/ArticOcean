import { Check } from "lucide-react";
import FormError from "@/components/FormError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// A label, a control and a hint, tied together for screen readers. An error takes the hint's place.
// aside: something small at the end of the label's row, such as a link.
// hintDone: ticks the hint, when what it asks for is done.
// hintLive: reads the hint out when it changes, for one that answers what was typed.
const Field = ({ id, label, aside, hint, hintDone = false, hintLive = false, error, as: Control = Input, ...props }) => (
  <div className="space-y-2">
    <div className="flex items-center justify-between gap-3">
      <Label htmlFor={id}>{label}</Label>
      {aside}
    </div>
    <Control id={id} aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined} aria-invalid={error ? true : undefined} {...props} />
    <FormError id={`${id}-error`}>{error}</FormError>
    {hint && !error && (
      <p id={`${id}-hint`} aria-live={hintLive ? "polite" : undefined} className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {hintDone && <Check aria-label="Done:" className="h-4 w-4 shrink-0 text-link" />}
        {hint}
      </p>
    )}
  </div>
);

export default Field;
