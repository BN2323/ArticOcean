// Announced to screen readers as soon as it appears.
const FormError = ({ id, children }) =>
  children ? <p id={id} role="alert" className="text-sm font-medium text-destructive dark:text-like">{children}</p> : null;

export default FormError;
