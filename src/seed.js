require("dotenv").config();
const bcrypt = require("bcryptjs");
const { pool, initDB } = require("./db");

const MENU_ITEMS = [
  // Biryani
  { id: "b1", category: "biryani", name: "Chicken Dum Biryani",      price: 199, veg: 0, img: "/images/chicken-dum-biryani.webp" },
  { id: "b2", category: "biryani", name: "Chicken Fry Piece Biryani",price: 219, veg: 0, img: "/images/chicken-fry-biryani.webp" },
  { id: "b3", category: "biryani", name: "Chicken Mixed Biryani",    price: 219, veg: 0, img: "/images/chicken-dum-biryani.webp" },
  { id: "b4", category: "biryani", name: "Chicken Mughali Biryani",  price: 249, veg: 0, img: "/images/chicken-mughali-biryani.webp" },
  { id: "b5", category: "biryani", name: "Chicken Special Biryani",  price: 249, veg: 0, img: "/images/chicken-special-biryani.webp" },
  { id: "b6", category: "biryani", name: "Veg Biryani",              price: 179, veg: 1, img: "/images/veg-biryani.webp" },
  { id: "b7", category: "biryani", name: "Special Veg Biryani",      price: 189, veg: 1, img: "/images/veg-biryani.webp" },
  { id: "b8", category: "biryani", name: "Paneer Biryani",           price: 229, veg: 1, img: "/images/paneer-biryani.webp" },
  // Pulao & Fried Rice
  { id: "p1", category: "pulaoRice", name: "Bagara Rice Chicken Fry",price: 219, veg: 0, img: "/images/chicken-fry-biryani.webp" },
  { id: "p2", category: "pulaoRice", name: "Veg Fried Rice",         price: 169, veg: 1, img: "/images/veg-biryani.webp" },
  { id: "p3", category: "pulaoRice", name: "Sp Veg Fried Rice",      price: 229, veg: 1, img: "/images/veg-biryani.webp" },
  // Tandoori
  { id: "t1",  category: "tandoori", name: "Tandoori Chicken Full",    price: 550, veg: 0, img: "/images/tandoori-chicken.webp" },
  { id: "t2",  category: "tandoori", name: "Tandoori Chicken Half",    price: 300, veg: 0, img: "/images/tandoori-chicken.webp" },
  { id: "t3",  category: "tandoori", name: "Tangdi Kabab (4 Pcs)",     price: 390, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t4",  category: "tandoori", name: "Kalmi Kabab (4 Pcs)",      price: 390, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t5",  category: "tandoori", name: "Reshmi Kabab",              price: 350, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t6",  category: "tandoori", name: "Chicken Tikka",             price: 350, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t7",  category: "tandoori", name: "Murg Malai Kabab",          price: 350, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t8",  category: "tandoori", name: "Fish Tikka",                price: 350, veg: 0, img: "/images/tandoori-chicken.webp" },
  { id: "t9",  category: "tandoori", name: "Prawns Tikka",              price: 450, veg: 0, img: "/images/tandoori-chicken.webp" },
  { id: "t10", category: "tandoori", name: "Boti Kabab",                price: 400, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t11", category: "tandoori", name: "Chicken Seekh Kebab",       price: 350, veg: 0, img: "/images/chicken-tikka.webp" },
  { id: "t12", category: "tandoori", name: "Non Veg Tandoori Platter",  price: 450, veg: 0, img: "/images/tandoori-chicken.webp" },
  { id: "t13", category: "tandoori", name: "Paneer Tikka",              price: 300, veg: 1, img: "/images/paneer-biryani.webp" },
  { id: "t14", category: "tandoori", name: "Haraba Kabab",              price: 250, veg: 1, img: "/images/veg-biryani.webp" },
  { id: "t15", category: "tandoori", name: "Veg Seekh Kebab",           price: 250, veg: 1, img: "/images/veg-biryani.webp" },
  { id: "t16", category: "tandoori", name: "Veg Tandoori Platter",      price: 450, veg: 1, img: "/images/veg-biryani.webp" },
];

async function seed() {
  await initDB();

  // Create admin
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "clgbites@admin123", 10);
  await pool.query(
    "INSERT IGNORE INTO admins (username, password) VALUES (?, ?)",
    [process.env.ADMIN_USERNAME || "admin", hash]
  );
  console.log("✅ Admin user created:", process.env.ADMIN_USERNAME || "admin");

  // Seed menu items
  for (const item of MENU_ITEMS) {
    await pool.query(
      `INSERT IGNORE INTO menu_items (id, category, name, price, veg, img, available)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [item.id, item.category, item.name, item.price, item.veg, item.img]
    );
  }
  console.log(`✅ ${MENU_ITEMS.length} menu items seeded`);

  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
