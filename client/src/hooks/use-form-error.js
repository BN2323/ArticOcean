import { useEffect, useState } from "react";
import { errorText } from "@/lib/api";

// The API's messages name the field they are about, such as "Username already taken".
const findField = (error, fields) => {
  const { status, data } = error.response ?? {};
  if (status !== 400 && status !== 409) return undefined;
  return fields.find((field) => new RegExp(`\\b${field}\\b`, "i").test(data?.message));
};

// Shows a failed save next to the field that caused it and moves focus there.
// When no field is to blame, the message goes in formError.
export const useFormError = (fields) => {
  const [error, setError] = useState(null);

  useEffect(() => {
    if (error?.field) document.getElementById(error.field)?.focus();
  }, [error]);

  return {
    formError: error && !error.field ? error.text : "",
    fieldError: (field) => (error?.field === field ? error.text : undefined),
    showError: (err, intro = "") => {
      const field = findField(err, fields);
      setError({ field, text: field ? errorText(err) : `${intro} ${errorText(err)}`.trim() });
    },
    showMessage: (text) => setError({ text }),
    clearError: () => setError(null),
  };
};
