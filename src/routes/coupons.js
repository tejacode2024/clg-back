const router = require("express").Router();
const { pool } = require("../db");
const auth = require("../middleware/auth");

/* POST /api/coupons/validate — public: check coupon at checkout */
router.post("/validate", async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Coupon code required" });

  try {
    const [rows] = await pool.query(
      `SELECT * FROM coupons
       WHERE code = ?
         AND active = 1
         AND (max_uses = 0 OR uses_count < max_uses)
         AND (expires_at IS NULL OR expires_at > NOW())`,
      [code.toUpperCase()]
    );

    if (!rows.length)
      return res.status(404).json({ error: "Invalid or expired coupon" });

    const coupon = rows[0];
    res.json({
      valid: true,
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* GET /api/coupons — admin: list all coupons */
router.get("/", auth, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM coupons ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* POST /api/coupons — admin: create coupon */
router.post("/", auth, async (req, res) => {
  const { code, discount_type, discount_value, max_uses, expires_at } = req.body;
  if (!code || !discount_value)
    return res.status(400).json({ error: "code and discount_value required" });

  try {
    await pool.query(
      `INSERT INTO coupons (code, discount_type, discount_value, max_uses, expires_at)
       VALUES (?, ?, ?, ?, ?)`,
      [
        code.toUpperCase(),
        discount_type || "flat",
        discount_value,
        max_uses || 1,
        expires_at || null,
      ]
    );
    res.status(201).json({ success: true, code: code.toUpperCase() });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ error: "Coupon code already exists" });
    res.status(500).json({ error: "Server error" });
  }
});

/* PUT /api/coupons/:id/toggle — admin: activate/deactivate */
router.put("/:id/toggle", auth, async (req, res) => {
  try {
    await pool.query(
      "UPDATE coupons SET active = NOT active WHERE id = ?", [req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM coupons WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* DELETE /api/coupons/:id — admin: delete coupon */
router.delete("/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM coupons WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
