import FormError from "@/components/FormError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// A label, a control, an optional hint and an optional error, tied together for screen readers.
// aside: something small at the end of the label's row, such as a link.
const Field = ({ id, label, aside, hint, error, as: Control = Input, ...props }) => {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {aside}
      </div>
      <Control id={id} aria-describedby={describedBy || undefined} aria-invalid={error ? true : undefined} {...props} />
      <FormError id={`${id}-error`}>{error}</FormError>
      {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
};

export default Field;
