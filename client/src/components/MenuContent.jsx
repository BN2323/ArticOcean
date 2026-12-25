import { DropdownMenuContent } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

// The look shared by every menu: rounded, with rows big enough to tap.
const MenuContent = ({ className, ...props }) => (
  <DropdownMenuContent
    className={cn(
      "rounded-2xl p-2 [&_[role=menuitem]]:rounded-lg [&_[role=menuitem]]:px-3 [&_[role=menuitem]]:py-2.5 [&_[role=menuitem]]:text-[0.9375rem] [&_[role=menuitem]]:font-semibold",
      className
    )}
    {...props}
  />
);

export default MenuContent;
