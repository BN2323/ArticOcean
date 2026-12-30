import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import { Bell, Bookmark, Home, Menu, Plus, Search, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import MenuContent from "@/components/MenuContent";
import SignInButton from "@/components/SignInButton";
import { useUnreadCount } from "@/lib/notifications";
import { clearSession, useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

// White tile keeps the navy wave visible on dark backgrounds.
export const Mark = ({ className }) => <img src="/mark.png" alt="" className={cn("h-10 w-10 rounded-xl bg-white p-0.5", className)} />;

export const Brand = ({ className }) => (
  <Link to="/" className={cn("flex items-center gap-2.5 rounded-md text-xl font-extrabold tracking-tight", className)}>
    <Mark /> ArticOcean
  </Link>
);

const ITEMS = [
  { to: "/", end: true, icon: Home, label: "Home" },
  { to: "/explore", icon: Search, label: "Explore" },
  { to: "/write", icon: Plus, label: "Write", raised: true },
  { to: "/bookmarks", icon: Bookmark, label: "Bookmarks" },
  { to: "/profile", end: true, icon: User, label: "Profile" },
];

const navButton = "flex h-12 w-14 items-center justify-center rounded-xl hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

const NavItem = ({ to, end, icon: Icon, label, raised }) => (
  <NavLink
    to={to}
    end={end}
    aria-label={label}
    className={({ isActive }) =>
      cn(
        navButton,
        raised && "bg-accent",
        isActive ? "text-foreground [&_svg]:stroke-[2.75]" : "text-muted-foreground"
      )
    }
  >
    <Icon aria-hidden="true" className="h-6 w-6" />
  </NavLink>
);

// Notifications, with how many are new. For signed-in people.
export const BellLink = ({ className }) => {
  const { isSignedIn } = useSession();
  const unread = useUnreadCount();
  const count = unread > 9 ? "9+" : unread;
  if (!isSignedIn) return null;
  return (
    <NavLink
      to="/notifications"
      aria-label={unread ? `Notifications, ${count} new` : "Notifications"}
      className={({ isActive }) => cn(navButton, "relative", isActive ? "text-foreground [&_svg]:stroke-[2.75]" : "text-muted-foreground", className)}
    >
      <Bell aria-hidden="true" className="h-6 w-6" />
      {unread > 0 && (
        <span aria-hidden="true" className="absolute left-1/2 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C93A54] px-1 text-xs font-bold tabular-nums text-white">
          {count}
        </span>
      )}
    </NavLink>
  );
};

export const MoreMenu = ({ className, ...content }) => {
  const navigate = useNavigate();
  const { isSignedIn } = useSession();
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const signOut = () => {
    clearSession();
    navigate("/");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="More"
        className={cn("flex h-12 w-14 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", className)}
      >
        <Menu aria-hidden="true" className="h-6 w-6" />
      </DropdownMenuTrigger>
      <MenuContent className="w-52" {...content}>
        {isSignedIn && (
          <>
            <DropdownMenuItem asChild><Link to="/drafts">Drafts</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link to="/settings">Settings</Link></DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem onSelect={() => setTheme(isDark ? "light" : "dark")}>{isDark ? "Light mode" : "Dark mode"}</DropdownMenuItem>
        {isSignedIn && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>Sign out</DropdownMenuItem>
          </>
        )}
      </MenuContent>
    </DropdownMenu>
  );
};

// Tablets and computers
export const SideNav = () => {
  const { isSignedIn } = useSession();
  return (
    <header>
      <div className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col items-center justify-between py-4 md:flex">
        <Link to="/" aria-label="ArticOcean home" className="rounded-xl"><Mark className="h-11 w-11" /></Link>
        <nav aria-label="Main" className="space-y-2">
          {ITEMS.map((item) => (
            <Tooltip key={item.to} delayDuration={200}>
              <TooltipTrigger asChild><div><NavItem {...item} /></div></TooltipTrigger>
              <TooltipContent side="right">{item.label}</TooltipContent>
            </Tooltip>
          ))}
          {isSignedIn && (
            <Tooltip delayDuration={200}>
              <TooltipTrigger asChild><div><BellLink /></div></TooltipTrigger>
              <TooltipContent side="right">Notifications</TooltipContent>
            </Tooltip>
          )}
        </nav>
        <MoreMenu side="top" align="start" />
      </div>
      {!isSignedIn && (
        <div className="fixed right-5 top-3 z-40 hidden gap-2 lg:flex">
          <SignInButton variant="ghost" size="sm" />
          <SignInButton to="/signup" size="sm">Create account</SignInButton>
        </div>
      )}
    </header>
  );
};

// Phones
export const TabBar = () => (
  <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-card px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
    {ITEMS.map((item) => <NavItem key={item.to} {...item} />)}
  </nav>
);
