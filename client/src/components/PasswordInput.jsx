import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Being able to see the password replaces typing it twice.
const PasswordInput = (props) => {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex gap-2">
      <Input {...props} type={shown ? "text" : "password"} autoCapitalize="none" spellCheck={false} />
      <Button
        type="button"
        variant="outline"
        className="w-16 shrink-0"
        aria-label={shown ? "Hide password" : "Show password"}
        onClick={() => setShown(!shown)}
      >
        {shown ? "Hide" : "Show"}
      </Button>
    </div>
  );
};

export default PasswordInput;
