// Remembers which email a code was sent to and when, so a refresh loses nothing.
// Kept for this tab only, and never in the page address.
const MINUTE = 60 * 1000;

const read = (key) => {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
};

export const sentCode = {
  read: (purpose) => read(`code-${purpose}`),
  write: (purpose, email) => {
    const sent = { email, at: Date.now() };
    sessionStorage.setItem(`code-${purpose}`, JSON.stringify(sent));
    return sent;
  },
  clear: (purpose) => sessionStorage.removeItem(`code-${purpose}`),
};

// The API's rules: a code works for 10 minutes, and a new one can be sent after 1 minute.
export const isStillValid = (sent) => Boolean(sent) && Date.now() - sent.at < 10 * MINUTE;
export const secondsToWait = (sent) => (sent ? Math.max(0, Math.ceil((sent.at + MINUTE - Date.now()) / 1000)) : 0);
