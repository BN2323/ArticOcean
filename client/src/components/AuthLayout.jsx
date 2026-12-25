import { Brand } from "@/components/AppNav";
import Panel from "@/components/Panel";

// Shared by sign in and create account. The same sheet as every other page.
const AuthLayout = ({ title, children, footer }) => (
  <div className="flex min-h-screen flex-col items-center bg-card py-6 sm:bg-canvas sm:py-12">
    <header><Brand /></header>
    <main className="mt-6 w-full max-w-md sm:mt-8">
      <Panel className="border-y-0 px-5 pb-8 pt-2 sm:border-y sm:rounded-3xl sm:p-8">
        <h1 className="text-center text-2xl">{title}</h1>
        {children}
      </Panel>
      <p className="mt-2 px-5 text-center text-muted-foreground sm:mt-6">{footer}</p>
    </main>
  </div>
);

export default AuthLayout;
