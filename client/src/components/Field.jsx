import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// A label, a control and an optional hint, tied together for screen readers.
const Field = ({ id, label, hint, as: Control = Input, ...props }) => (
  <div className="space-y-2">
    <Label htmlFor={id}>{label}</Label>
    <Control id={id} aria-describedby={hint && `${id}-hint`} {...props} />
    {hint && <p id={`${id}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
  </div>
);

export default Field;
