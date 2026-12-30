import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { secondsToWait } from "@/lib/codes";

// sent: when the last code went out. onSend asks for a new one.
const ResendCode = ({ sent, onSend, busy }) => {
  const [seconds, setSeconds] = useState(() => secondsToWait(sent));

  useEffect(() => {
    setSeconds(secondsToWait(sent));
    const timer = setInterval(() => setSeconds(secondsToWait(sent)), 1000);
    return () => clearInterval(timer);
  }, [sent]);

  return (
    <p className="mt-2 flex min-h-11 flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
      Didn't get it? Check your spam folder, or
      {seconds > 0 ? (
        <span className="tabular-nums">send again in 0:{String(seconds).padStart(2, "0")}</span>
      ) : (
        <Button type="button" variant="link" className="h-11 p-0 text-link" disabled={busy} onClick={onSend}>{busy ? "Sending..." : "send it again"}</Button>
      )}
    </p>
  );
};

export default ResendCode;
