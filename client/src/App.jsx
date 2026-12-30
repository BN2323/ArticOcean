import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { lazy, Suspense, useEffect } from "react";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Outlet,
  Route,
  RouterProvider,
  useLocation,
  useNavigationType,
  useRouteError,
} from "react-router-dom";
import { SideNav, TabBar } from "./components/AppNav";
import RequireSignIn from "./components/RequireSignIn";
import SignedOutOnly from "./components/SignedOutOnly";
import Explore from "./pages/Explore";
import Feed from "./pages/Feed";
import ArticleView from "./pages/ArticleView";
import Profile from "./pages/Profile";
import Drafts from "./pages/Drafts";
import Settings from "./pages/Settings";
import Bookmarks from "./pages/Bookmarks";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import BlockedPeople from "./pages/BlockedPeople";
import Notifications from "./pages/Notifications";
import VerifyEmail from "./pages/VerifyEmail";
import NotFound from "./pages/NotFound";

// Shared layout wrapper for main app
const MainLayout = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  useEffect(() => {
    // Back and Forward keep the place the reader was at.
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return (
    // Bottom padding leaves room for the phone tab bar.
    <div className="min-h-screen pb-24 md:pb-10">
      <a
        href="#content"
        className="sr-only z-50 rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      <SideNav />
      {/* The same space on both sides keeps the column in the middle of the screen. */}
      <div id="content" tabIndex={-1} className="outline-none sm:px-4 md:px-20">
        <Outlet />
      </div>
      <TabBar />
    </div>
  );
};

// The editor is large, so only people who write download it.
const Write = lazy(() => import("./pages/Write"));

const queryClient = new QueryClient();

// Hands page errors to ErrorBoundary, in place of the router's own error screen.
const PassError = () => {
  throw useRouteError();
};

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route errorElement={<PassError />}>
      <Route element={<SignedOutOnly />}>
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Route>

      <Route path="/" element={<MainLayout />}>
        <Route index element={<Feed />} />
        <Route path="explore" element={<Explore />} />
        <Route path="article/:id" element={<ArticleView />} />
        <Route path="profile/:id" element={<Profile />} />
        <Route element={<RequireSignIn />}>
          <Route path="write/:id?" element={<Suspense fallback={<p role="status" className="py-20 text-center text-muted-foreground">Opening the editor...</p>}><Write /></Suspense>} />
          <Route path="drafts" element={<Drafts />} />
          <Route path="settings" element={<Settings />} />
          <Route path="settings/blocked" element={<BlockedPeople />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="verify-email" element={<VerifyEmail />} />
          <Route path="bookmarks" element={<Bookmarks />} />
          <Route path="profile" element={<Profile />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Route>
  )
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system">
      <TooltipProvider>
        <Toaster />
        <RouterProvider router={router} />
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
