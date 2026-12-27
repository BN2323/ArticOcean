const config = require("../config/config");

const canSendMail = () => Boolean(config.RESEND_API_KEY) || !config.IS_PRODUCTION;

// Render's free plan blocks normal email ports, so this uses Resend's web API.
const sendMail = async ({ to, subject, text }) => {
  if (!config.RESEND_API_KEY) {
    if (config.IS_PRODUCTION) throw new Error("RESEND_API_KEY is missing");
    return console.log(`Email to ${to}: ${subject}\n${text}`);
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${config.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: config.MAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
};

module.exports = { canSendMail, sendMail };
