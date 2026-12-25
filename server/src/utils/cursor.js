const make = ({ publishedAt, id }) => Buffer.from(JSON.stringify([publishedAt, id])).toString("base64url");

const read = (value) => {
  try {
    const [date, id] = JSON.parse(Buffer.from(value, "base64url").toString());
    const publishedAt = new Date(date);
    return Number.isInteger(id) && id > 0 && id <= 2147483647 && typeof date === "string" && !Number.isNaN(publishedAt.getTime()) ? { publishedAt, id } : null;
  } catch {
    return null;
  }
};

module.exports = { make, read };
