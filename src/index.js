require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const cron    = require("node-cron");
const { initDB } = require("./db");
const { sendDailyReport } = require("./utils/mailer");

const app = express();

/* ─── CORS ─── */
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "*",
    "http://localhost:3000",
    "http://localhost:5173",
  ],
  credentials: true,
}));

app.use(express.json());

/* ─── ROUTES ─── */
app.use("/api/auth",     require("./routes/auth"));
app.use("/api/settings", require("./routes/settings"));
app.use("/api/menu",     require("./routes/menu"));
app.use("/api/orders",   require("./routes/orders"));
app.use("/api/coupons",  require("./routes/coupons"));
app.use("/api/export",   require("./routes/export"));

/* ─── HEALTH CHECK ─── */
app.get("/health", (req, res) => res.json({ status: "ok", service: "clgbites-api" }));

/* ─── 404 ─── */
app.use((req, res) => res.status(404).json({ error: "Route not found" }));

/* ─── DAILY REPORT CRON — every day at 11:30 PM IST (18:00 UTC) ─── */
cron.schedule("0 18 * * *", async () => {
  try {
    await sendDailyReport();
  } catch (err) {
    console.error("❌ Daily report failed:", err.message);
  }
});

/* ─── START ─── */
const PORT = process.env.PORT || 3000;

initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 ClgBites API running on port ${PORT}`);
    });
  })
  .catch(err => {
    console.error("❌ DB init failed:", err);
    process.exit(1);
  });
