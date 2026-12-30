import { useEffect, useRef, useState } from "react";
import { errorText } from "@/lib/api";
import { checkField } from "@/lib/validate";

// The API's messages name the field they are about, such as "Username already taken".
const findField = (error, ids) => {
  const { status, data } = error.response ?? {};
  if (status !== 400 && status !== 409) return undefined;
  return ids.find((id) => new RegExp(`\\b${id}\\b`, "i").test(data?.message));
};

const CHECK_DELAY = 800; // long enough not to interrupt someone who is still typing

// The API's words, with what to do next.
const CLEARER = {
  "Email already used": "This email already has an account. Sign in instead.",
  "Username already taken": "This username is taken. Try another one.",
};
const clearText = (err) => CLEARER[errorText(err)] ?? errorText(err);

// Keeps each error next to the field that caused it, and moves focus there after a failed save.
// When no field is to blame, the message goes in formError.
export const useFormError = (ids) => {
  const [errors, setErrors] = useState({}); // by field id, plus "form"
  const [focus, setFocus] = useState(null); // a new object each time, so the same field can get focus again

  useEffect(() => {
    if (focus) document.getElementById(focus.id)?.focus();
  }, [focus]);

  const timers = useRef({}); // checks waiting for a pause in typing, by field id
  const stopTimers = () => Object.values(timers.current).forEach(clearTimeout);
  useEffect(() => stopTimers, []);

  const setFieldError = (id, text) => setErrors((old) => ({ ...old, [id]: text }));
  const setAll = (next) => {
    stopTimers();
    setErrors(next);
  };

  return {
    formError: errors.form ?? "",
    fieldError: (id) => errors[id] || undefined,
    setFieldError,
    showMessage: (text) => setAll({ form: text }),
    clearError: () => setAll({}),

    showError: (err, intro = "") => {
      const id = findField(err, ids);
      setAll({ [id ?? "form"]: id ? clearText(err) : `${intro} ${errorText(err)}`.trim() });
      if (id) setFocus({ id });
    },

    // Checks every field before sending. Returns false and goes to the first problem if there is one.
    // known: problems found another way, by field id.
    checkAll: (fields, values, known = {}) => {
      const found = Object.fromEntries(fields.map((field) => [field.id, checkField(field, values[field.id])]));
      setAll(found);
      const first = fields.find((field) => found[field.id] || known[field.id]);
      if (first) setFocus({ id: first.id });
      return !first;
    },

    // For typing. The old error goes away at once; a new one waits for a pause.
    checkSoon: (field, value) => {
      setFieldError(field.id, "");
      clearTimeout(timers.current[field.id]);
      timers.current[field.id] = setTimeout(() => setFieldError(field.id, checkField(field, value)), CHECK_DELAY);
    },

    // For leaving a field. An empty one isn't a mistake yet.
    checkOne: (field, value) => value && setFieldError(field.id, checkField(field, value)),
  };
};
