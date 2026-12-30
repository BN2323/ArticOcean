import { useEffect, useState } from "react";
import { errorText } from "@/lib/api";
import { checkField } from "@/lib/validate";

// The API's messages name the field they are about, such as "Username already taken".
const findField = (error, ids) => {
  const { status, data } = error.response ?? {};
  if (status !== 400 && status !== 409) return undefined;
  return ids.find((id) => new RegExp(`\\b${id}\\b`, "i").test(data?.message));
};

// Keeps each error next to the field that caused it, and moves focus there after a failed save.
// When no field is to blame, the message goes in formError.
export const useFormError = (ids) => {
  const [errors, setErrors] = useState({}); // by field id, plus "form"
  const [focus, setFocus] = useState(null); // a new object each time, so the same field can get focus again

  useEffect(() => {
    if (focus) document.getElementById(focus.id)?.focus();
  }, [focus]);

  const setFieldError = (id, text) => setErrors((old) => ({ ...old, [id]: text }));

  return {
    formError: errors.form ?? "",
    fieldError: (id) => errors[id] || undefined,
    setFieldError,
    showMessage: (text) => setErrors({ form: text }),
    clearError: () => setErrors({}),

    showError: (err, intro = "") => {
      const id = findField(err, ids);
      setErrors({ [id ?? "form"]: id ? errorText(err) : `${intro} ${errorText(err)}`.trim() });
      if (id) setFocus({ id });
    },

    // Checks every field before sending. Returns false and goes to the first problem if there is one.
    checkAll: (fields, values) => {
      const found = Object.fromEntries(fields.map((field) => [field.id, checkField(field, values[field.id])]));
      setErrors(found);
      const first = fields.find((field) => found[field.id]);
      if (first) setFocus({ id: first.id });
      return !first;
    },

    // For leaving a field. An empty one isn't a mistake yet.
    checkOne: (field, value) => value && setFieldError(field.id, checkField(field, value)),
  };
};
