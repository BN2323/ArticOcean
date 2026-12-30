import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const SHOW_FOR = 5000;

const Message = ({ description, variant, action, onClose }) => {
  const [paused, setPaused] = useState(false); // being read or pointed at

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(onClose, SHOW_FOR);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- onClose is new on every draw, which would restart the timer
  }, [paused]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "pointer-events-auto flex items-center justify-between gap-2 rounded-xl border py-1 pl-5 pr-1 text-sm shadow-lg animate-in slide-in-from-top-full motion-reduce:animate-none",
        variant === "destructive" ? "border-destructive bg-destructive text-destructive-foreground" : "bg-background text-foreground"
      )}
    >
      <p className="flex-1 py-2">{description}</p>
      {action && (
        <Button
          variant="outline"
          className="h-11"
          onClick={() => {
            action.onClick();
            onClose();
          }}
        >
          {action.label}
        </Button>
      )}
      <button
        type="button"
        aria-label="Close message"
        onClick={onClose}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
};

// Short messages at the top centre, away from the buttons people press next.
// The box is always on the page, because screen readers only announce changes inside one they know.
export const Toaster = () => {
  const { toasts, dismiss } = useToast();
  return (
    <div role="status" className="pointer-events-none fixed left-1/2 top-0 z-[100] w-full max-w-[420px] -translate-x-1/2 p-3">
      {toasts.filter((toast) => toast.open).map(({ id, description, variant, action }) => (
        <Message key={id} description={description} variant={variant} action={action} onClose={() => dismiss(id)} />
      ))}
    </div>
  );
};
