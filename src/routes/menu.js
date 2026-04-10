const router = require("express").Router();
const { pool } = require("../db");
const auth = require("../middleware/auth");

/* GET /api/menu — public */
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM menu_items ORDER BY category, id"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* PUT /api/menu/:id/toggle — admin: toggle available on/off */
router.put("/:id/toggle", auth, async (req, res) => {
  try {
    await pool.query(
      "UPDATE menu_items SET available = NOT available WHERE id = ?",
      [req.params.id]
    );
    const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* PUT /api/menu/:id/price — admin: update price */
router.put("/:id/price", auth, async (req, res) => {
  const { price } = req.body;
  if (!price || isNaN(price))
    return res.status(400).json({ error: "Valid price required" });
  try {
    await pool.query("UPDATE menu_items SET price = ? WHERE id = ?", [price, req.params.id]);
    const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* POST /api/menu — admin: add new item */
router.post("/", auth, async (req, res) => {
  const { id, category, name, price, veg, img } = req.body;
  if (!id || !category || !name || !price)
    return res.status(400).json({ error: "id, category, name, price required" });
  try {
    await pool.query(
      "INSERT INTO menu_items (id, category, name, price, veg, img, available) VALUES (?,?,?,?,?,?,1)",
      [id, category, name, price, veg ? 1 : 0, img || ""]
    );
    const [rows] = await pool.query("SELECT * FROM menu_items WHERE id = ?", [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY")
      return res.status(409).json({ error: "Item ID already exists" });
    res.status(500).json({ error: "Server error" });
  }
});

/* DELETE /api/menu/:id — admin: remove item */
router.delete("/:id", auth, async (req, res) => {
  try {
    await pool.query("DELETE FROM menu_items WHERE id = ?", [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
