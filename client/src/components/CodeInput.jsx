import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const digits = (text) => text.replace(/\D/g, "").slice(0, 6);

// One box for all 6 digits, so filling in from the phone, pasting and screen readers work.
const CodeInput = ({ onCode, className, ...props }) => (
  <Input
    type="text"
    inputMode="numeric"
    autoComplete="one-time-code"
    maxLength={6}
    className={cn("h-14 text-center font-mono text-2xl tracking-[0.5em] md:text-2xl", className)}
    onChange={(e) => onCode(digits(e.target.value))}
    onPaste={(e) => {
      // maxLength would cut "123 456" short, so clean it first.
      e.preventDefault();
      onCode(digits(e.clipboardData.getData("text")));
    }}
    {...props}
  />
);

export default CodeInput;
