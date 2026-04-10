const router = require("express").Router();
const { pool } = require("../db");
const auth = require("../middleware/auth");

/* GET /api/settings — public (frontend reads this) */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM settings WHERE id = 1");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* PUT /api/settings — admin only */
router.put("/", auth, async (req, res) => {
  const { orders_open, delivery_time } = req.body;
  try {
    await pool.query(
      "UPDATE settings SET orders_open = ?, delivery_time = ? WHERE id = 1",
      [orders_open ? 1 : 0, delivery_time]
    );
    const [rows] = await pool.query("SELECT * FROM settings WHERE id = 1");
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
