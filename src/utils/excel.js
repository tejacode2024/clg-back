const XLSX = require("xlsx");
const { pool } = require("../db");

async function generateExcel() {
  // ── Orders sheet ──
  const [orders] = await pool.query(`
    SELECT
      o.token, o.customer_name, o.customer_phone,
      o.payment_mode, o.coupon_code, o.discount,
      o.total, o.status,
      DATE_FORMAT(o.created_at, '%Y-%m-%d %H:%i') AS ordered_at
    FROM orders o
    ORDER BY o.created_at DESC
  `);

  // ── Order items sheet ──
  const [items] = await pool.query(`
    SELECT
      o.token, oi.item_name, oi.qty, oi.price,
      (oi.qty * oi.price) AS subtotal
    FROM order_items oi
    JOIN orders o ON oi.order_id = o.id
    ORDER BY o.created_at DESC
  `);

  // ── Summary sheet ──
  const [summary] = await pool.query(`
    SELECT
      COUNT(*) AS total_orders,
      SUM(CASE WHEN status='confirmed' THEN 1 ELSE 0 END) AS confirmed_orders,
      SUM(CASE WHEN status='pending'   THEN 1 ELSE 0 END) AS pending_orders,
      SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
      SUM(CASE WHEN status='confirmed' THEN total ELSE 0 END) AS total_revenue
    FROM orders
  `);

  const wb = XLSX.utils.book_new();

  // Sheet 1 — Orders
  const wsOrders = XLSX.utils.json_to_sheet(orders.length ? orders : [{ message: "No orders yet" }]);
  XLSX.utils.book_append_sheet(wb, wsOrders, "Orders");

  // Sheet 2 — Order Items
  const wsItems = XLSX.utils.json_to_sheet(items.length ? items : [{ message: "No items yet" }]);
  XLSX.utils.book_append_sheet(wb, wsItems, "Order Items");

  // Sheet 3 — Summary
  const wsSummary = XLSX.utils.json_to_sheet(summary);
  XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

module.exports = { generateExcel };
