import { Link } from "react-router-dom";
import { BellLink, Mark, MoreMenu } from "@/components/AppNav";
import BackButton from "@/components/BackButton";
import Panel from "@/components/Panel";
import SignInButton from "@/components/SignInButton";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// Every page is one centred column: a title on top, everything else in a single sheet.
// On phones this row also holds the menu. home: phones show the logo in place of the title.
const Column = ({ title, back = false, home = false, action, children }) => {
  const { isSignedIn } = useSession();
  return (
    <main className="mx-auto max-w-[40rem]">
      <h1 className="sr-only">{title}</h1>
      <div className="grid h-14 grid-cols-[1fr_auto_1fr] items-center gap-2 px-2 sm:h-16 sm:px-0">
        <div>
          {back ? <BackButton /> : !isSignedIn && <SignInButton variant="ghost" size="sm" className="md:hidden" />}
        </div>
        <div className="min-w-0">
          {home && <Link to="/" aria-label="ArticOcean home" className="block md:hidden"><Mark /></Link>}
          <p aria-hidden="true" className={cn("truncate font-bold", home && "hidden md:block")}>{title}</p>
        </div>
        <div className="flex items-center justify-end">
          {action}
          <BellLink className="w-11 md:hidden" />
          <MoreMenu align="end" className="w-12 md:hidden" />
        </div>
      </div>
      <Panel className="overflow-hidden sm:rounded-3xl">{children}</Panel>
    </main>
  );
};

export default Column;
