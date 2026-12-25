import { cn } from "@/lib/utils";

// A white block on the tinted page. Edge to edge on phones, rounded on wider screens.
const Panel = ({ as: Tag = "div", className, ...props }) => (
  <Tag className={cn("border-y bg-card text-card-foreground sm:rounded-2xl sm:border", className)} {...props} />
);

export default Panel;
