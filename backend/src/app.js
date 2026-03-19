const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const candidateRoutes = require("./routes/candidateRoutes");
const recruiterRoutes = require("./routes/recruiterRoutes");
const matchRoutes = require("./routes/matchRoutes");
const applyRoutes = require("./routes/applyRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true, message: "Job portal API is running" });
});

app.use("/auth", authRoutes);
app.use("/candidate", candidateRoutes);
app.use("/", recruiterRoutes);
app.use("/", matchRoutes);
app.use("/", applyRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

module.exports = app;
