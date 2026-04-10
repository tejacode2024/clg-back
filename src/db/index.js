// const mysql = require("mysql2/promise");

// const host     = process.env.MYSQLHOST;
// const port     = parseInt(process.env.MYSQLPORT || "3306");
// const user     = process.env.MYSQLUSER;
// const password = process.env.MYSQLPASSWORD;
// const database = process.env.MYSQLDATABASE;

// console.log(`🔌 DB config → host:${host} port:${port} user:${user} db:${database}`);

// if (!host || !user || !password || !database) {
//   console.error("❌ Missing DB environment variables. Check DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME");
//   process.exit(1);
// }

// const pool = mysql.createPool({
//   host,
//   port,
//   user,
//   password,
//   database,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

const mysql = require("mysql2/promise");

console.log("🔌 Using MYSQL_URL connection");

const pool = mysql.createPool(process.env.MYSQL_URL);

/* ─── CREATE ALL TABLES ─── */
async function initDB() {
  const conn = await pool.getConnection();
  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id              INT PRIMARY KEY DEFAULT 1,
        orders_open     TINYINT(1) DEFAULT 1,
        delivery_time   VARCHAR(50) DEFAULT '7:30-8:30',
        updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      INSERT IGNORE INTO settings (id, orders_open, delivery_time) VALUES (1, 1, '7:30-8:30')
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        username     VARCHAR(50) UNIQUE NOT NULL,
        password     VARCHAR(255) NOT NULL,
        created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS menu_items (
        id           VARCHAR(10) PRIMARY KEY,
        category     VARCHAR(50) NOT NULL,
        name         VARCHAR(150) NOT NULL,
        price        INT NOT NULL,
        veg          TINYINT(1) DEFAULT 0,
        img          VARCHAR(255),
        available    TINYINT(1) DEFAULT 1,
        updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id             INT AUTO_INCREMENT PRIMARY KEY,
        token          VARCHAR(10) UNIQUE NOT NULL,
        customer_name  VARCHAR(100) NOT NULL,
        customer_phone VARCHAR(20) NOT NULL,
        payment_mode   ENUM('cod','prepaid') DEFAULT 'cod',
        total          INT NOT NULL,
        coupon_code    VARCHAR(30) DEFAULT NULL,
        discount       INT DEFAULT 0,
        status         ENUM('pending','confirmed','cancelled') DEFAULT 'pending',
        created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        order_id    INT NOT NULL,
        item_id     VARCHAR(10) NOT NULL,
        item_name   VARCHAR(150) NOT NULL,
        price       INT NOT NULL,
        qty         INT NOT NULL,
        FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
      )
    `);
    await conn.query(`
      CREATE TABLE IF NOT EXISTS coupons (
        id              INT AUTO_INCREMENT PRIMARY KEY,
        code            VARCHAR(30) UNIQUE NOT NULL,
        discount_type   ENUM('percent','flat') DEFAULT 'flat',
        discount_value  INT NOT NULL,
        max_uses        INT DEFAULT 1,
        uses_count      INT DEFAULT 0,
        active          TINYINT(1) DEFAULT 1,
        expires_at      DATETIME DEFAULT NULL,
        created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log("✅ All tables ready");
  } finally {
    conn.release();
  }
}

module.exports = { pool, initDB };
