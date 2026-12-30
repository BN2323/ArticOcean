import FormError from "@/components/FormError";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// A label, a control, an optional hint and an optional error, tied together for screen readers.
const Field = ({ id, label, hint, error, as: Control = Input, ...props }) => {
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ");
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Control id={id} aria-describedby={describedBy || undefined} aria-invalid={error ? true : undefined} {...props} />
      <FormError id={`${id}-error`}>{error}</FormError>
      {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
};

export default Field;
