// Raw database errors can hold SQL and submitted values, so send only the message and log only the kind of error.
function sendServerError(res, message, error) {
  console.error(`${message}:`, error.name, error.original?.code ?? error.code);
  res.status(500).json({ message });
}

module.exports = sendServerError;
