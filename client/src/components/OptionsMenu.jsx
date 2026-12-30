import { MoreHorizontal } from "lucide-react";
import MenuContent from "@/components/MenuContent";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// The "..." button. label says what the options are for.
const OptionsMenu = ({ label, className, children }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon" aria-label={label} className={cn("h-11 w-11 shrink-0 text-muted-foreground [&_svg]:size-5", className)}><MoreHorizontal /></Button>
    </DropdownMenuTrigger>
    <MenuContent align="end" className="w-48">{children}</MenuContent>
  </DropdownMenu>
);

// For choices that delete or block.
export const DangerItem = (props) => (
  <DropdownMenuItem className="text-destructive focus:text-destructive dark:text-like dark:focus:text-like" {...props} />
);

export default OptionsMenu;
