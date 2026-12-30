import Field from "@/components/Field";
import { cn } from "@/lib/utils";

// A field on the sign in pages: bigger than elsewhere, because it's all there is to do on the page.
const AuthField = ({ className, ...props }) => (
  <Field className={cn("h-12 rounded-xl px-4 md:text-base", className)} {...props} />
);

export default AuthField;
