import { useState } from "react";
import OptionsMenu from "@/components/OptionsMenu";
import ReportDialog from "@/components/ReportDialog";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useSession } from "@/lib/session";

// The "..." menu on things other people wrote. children: more choices.
const ReportMenu = ({ type, id, label, className, children }) => {
  const [reporting, setReporting] = useState(false);
  const { isSignedIn } = useSession();
  if (!isSignedIn) return null;
  return (
    <>
      <OptionsMenu label={label} className={className}>
        <DropdownMenuItem onSelect={() => setReporting(true)}>Report</DropdownMenuItem>
        {children}
      </OptionsMenu>
      <ReportDialog type={type} id={id} open={reporting} onOpenChange={setReporting} />
    </>
  );
};

export default ReportMenu;
