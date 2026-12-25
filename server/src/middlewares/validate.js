const validate = (schemas) => (req, res, next) => {
  const valid = {};
  const errors = [];

  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (result.success) valid[part] = result.data;
    else errors.push(...result.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })));
  }

  if (errors.length) return res.status(400).json({ message: errors[0].message, errors });
  req.valid = valid;
  next();
};

module.exports = validate;
