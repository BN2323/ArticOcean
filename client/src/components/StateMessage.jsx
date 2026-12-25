// One look for empty, error and sign-in screens: what happened, then what to do.
const StateMessage = ({ title, children, action }) => (
  <div className="px-6 py-14 text-center sm:py-20">
    <h2 className="text-xl">{title}</h2>
    {children && <p className="mx-auto mt-2 max-w-sm text-muted-foreground">{children}</p>}
    {action && <div className="mt-6 flex justify-center">{action}</div>}
  </div>
);

export default StateMessage;
