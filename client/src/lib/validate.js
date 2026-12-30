const WEBSITE = /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i;

// What is wrong with a value, or "" when it's fine. Limits match the API's rules.
export const checkField = ({ label, type, minLength, optional }, value) => {
  const name = label.toLowerCase();
  const text = value.trim();
  if (!text) return optional ? "" : `Enter your ${name}.`;
  if (type === "email" && !/^\S+@\S+\.\S+$/.test(text)) return "Enter a full email address, like name@example.com.";
  if (type === "website" && !WEBSITE.test(text)) return "Enter a website address, like example.com.";
  if (name.includes("digit")) return text.length < minLength ? `Enter all ${minLength} digits.` : "";

  // Spaces count in a password, but the API trims them from everything else.
  const isPassword = name.includes("password");
  if ((isPassword ? value : text).length < minLength) return `Use at least ${minLength} characters.`;
  // Counted in bytes, because some letters take more room than others.
  if (isPassword && new TextEncoder().encode(value).length > 72) return "This password is too long. Use a shorter one.";
  return "";
};

// Boxes stop accepting letters at their limit, so say so shortly before. "" when there is plenty of room.
export const charsLeft = (value, max) => {
  const left = max - value.length;
  if (left > max / 10) return "";
  return left === 1 ? "1 character left" : `${left} characters left`;
};
