import { Button } from "@/components/ui/button";

// The main button of a form that checks fields when people leave them. Pressing it doesn't count
// as leaving: a new error would push the button away mid-press, and the press would be lost.
const SubmitButton = (props) => (
  <Button type="submit" size="lg" className="h-12 w-full text-base font-semibold" onMouseDown={(e) => e.preventDefault()} {...props} />
);

export default SubmitButton;
