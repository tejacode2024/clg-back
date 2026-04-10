const router = require("express").Router();
const { pool } = require("../db");
const auth = require("../middleware/auth");
const { generateToken } = require("../utils/token");

/* POST /api/orders — public: customer places order (called when WhatsApp button clicked) */
router.post("/", async (req, res) => {
  const { customer_name, customer_phone, payment_mode, items, coupon_code, discount, total } = req.body;

  if (!customer_name || !customer_phone || !items || !items.length)
    return res.status(400).json({ error: "Name, phone and items required" });

  // Generate unique token (retry up to 5 times on collision)
  let token, attempts = 0;
  while (attempts < 5) {
    token = generateToken();
    const [existing] = await pool.query("SELECT id FROM orders WHERE token = ?", [token]);
    if (!existing.length) break;
    attempts++;
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO orders
         (token, customer_name, customer_phone, payment_mode, coupon_code, discount, total)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [token, customer_name, customer_phone, payment_mode || "cod",
       coupon_code || null, discount || 0, total]
    );

    const orderId = result.insertId;

    for (const item of items) {
      await conn.query(
        "INSERT INTO order_items (order_id, item_id, item_name, price, qty) VALUES (?,?,?,?,?)",
        [orderId, item.id, item.name, item.price, item.qty]
      );
    }

    // If coupon used, increment uses count
    if (coupon_code) {
      await conn.query(
        "UPDATE coupons SET uses_count = uses_count + 1 WHERE code = ?",
        [coupon_code]
      );
    }

    await conn.commit();
    res.status(201).json({ success: true, token, orderId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Server error" });
  } finally {
    conn.release();
  }
});

/* GET /api/orders — admin: list all orders with items */
router.get("/", auth, async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT
        o.*,
        DATE_FORMAT(o.created_at, '%Y-%m-%d %H:%i') AS ordered_at
      FROM orders o
      ORDER BY o.created_at DESC
    `);

    // Attach items to each order
    for (const order of orders) {
      const [items] = await pool.query(
        "SELECT * FROM order_items WHERE order_id = ?", [order.id]
      );
      order.items = items;
    }

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* GET /api/orders/stats — admin: summary counts */
router.get("/stats", auth, async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        COUNT(*) AS total_orders,
        SUM(CASE WHEN status='confirmed' THEN 1 ELSE 0 END) AS confirmed,
        SUM(CASE WHEN status='pending'   THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled,
        SUM(CASE WHEN status='confirmed' THEN total ELSE 0 END) AS revenue
      FROM orders
    `);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/* PUT /api/orders/:id/status — admin: confirm or cancel */
router.put("/:id/status", auth, async (req, res) => {
  const { status } = req.body;
  if (!["pending", "confirmed", "cancelled"].includes(status))
    return res.status(400).json({ error: "Invalid status" });
  try {
    await pool.query("UPDATE orders SET status = ? WHERE id = ?", [status, req.params.id]);
    const [rows] = await pool.query("SELECT * FROM orders WHERE id = ?", [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
