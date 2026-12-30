// What is wrong with a value, or "" when it's fine. Limits match the API's rules.
export const checkField = ({ label, type, minLength }, value) => {
  const text = value.trim();
  if (!text) return `Enter your ${label.toLowerCase()}.`;
  if (type === "email" && !/^\S+@\S+\.\S+$/.test(text)) return "Enter a full email address, like name@example.com.";
  // Spaces count in a password, but the API trims them from everything else.
  const length = (label.toLowerCase().includes("password") ? value : text).length;
  if (length < minLength) return `Use at least ${minLength} characters.`;
  return "";
};
