const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const swaggerUi = require("swagger-ui-express");
const config = require("./config/config");
const openapi = require("./docs/openapi");
const { sequelize } = require("./models");
const { PAGE_HEADERS } = require("./utils/pagination");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.set("trust proxy", config.TRUST_PROXY);

app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGINS.length ? config.CORS_ORIGINS : "*", exposedHeaders: PAGE_HEADERS }));
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => res.send("API Running"));
// Called every few seconds. It leaves the database alone so Neon can sleep and save its free hours.
app.get("/health", (req, res) => res.json({ status: "ok" }));
app.get("/health/database", async (req, res) => {
  await sequelize.authenticate();
  res.json({ status: "ok" });
});

app.get("/api/docs.json", (req, res) => res.json(openapi));
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: "ArticOcean API" }));

app.use("/api/feed", require("./routes/feeds"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/article", require("./routes/articles"));
app.use("/api/tags", require("./routes/tags"));
app.use("/api/user", require("./routes/users"));
app.use("/api/follow", require("./routes/follow"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/report", require("./routes/reports"));
app.use("/api/cloudinary", require("./routes/cloudinarySignature"));
app.use("/api", require("./routes/like"));
app.use("/api", require("./routes/bookmark"));
app.use("/api", require("./routes/comment"));

app.use("/share", require("./routes/share"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
