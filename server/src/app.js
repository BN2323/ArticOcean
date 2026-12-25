const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const config = require("./config/config");
const { sequelize } = require("./models");
const { PAGE_HEADERS } = require("./utils/pagination");
const { notFound, errorHandler } = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors({ origin: config.CORS_ORIGINS.length ? config.CORS_ORIGINS : "*", exposedHeaders: PAGE_HEADERS }));
app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => res.send("API Running"));
app.get("/health", async (req, res) => {
  await sequelize.authenticate();
  res.json({ status: "ok" });
});

app.use("/api/feed", require("./routes/feeds"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/article", require("./routes/articles"));
app.use("/api/user", require("./routes/users"));
app.use("/api/follow", require("./routes/follow"));
app.use("/api/cloudinary", require("./routes/cloudinarySignature"));
app.use("/api", require("./routes/like"));
app.use("/api", require("./routes/bookmark"));
app.use("/api", require("./routes/comment"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
