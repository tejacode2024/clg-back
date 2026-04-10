# ClgBites Backend — Deployment Guide

## Project Structure
```
clgbites-backend/
├── src/
│   ├── index.js          ← Main server entry point
│   ├── seed.js           ← Run once to setup DB + admin user
│   ├── db/index.js       ← MySQL connection + table creation
│   ├── middleware/auth.js ← JWT verification
│   ├── routes/
│   │   ├── auth.js       ← POST /api/auth/login
│   │   ├── settings.js   ← GET/PUT /api/settings
│   │   ├── menu.js       ← CRUD /api/menu
│   │   ├── orders.js     ← /api/orders
│   │   ├── coupons.js    ← /api/coupons
│   │   └── export.js     ← GET /api/export/excel
│   └── utils/
│       ├── token.js      ← CLG-XXXX token generator
│       ├── excel.js      ← Excel report generator
│       └── mailer.js     ← Daily email report
├── admin-dashboard.html  ← Deploy this anywhere (Replit/Railway)
├── .env.example          ← Copy to .env and fill in values
└── package.json
```

---

## STEP 1 — PlanetScale (MySQL Database)

1. Go to https://planetscale.com and create a free account
2. Create a new database called `clgbites`
3. Go to **Connect** → choose **Node.js** → copy the connection details
4. You'll get:
   - Host: something.aws.connect.psdb.cloud
   - Username: your-username
   - Password: your-password
5. Keep these ready for Step 3

---

## STEP 2 — Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial ClgBites backend"
git remote add origin https://github.com/YOUR_USERNAME/clgbites-backend.git
git push -u origin main
```

---

## STEP 3 — Deploy on Railway

1. Go to https://railway.app and sign in with GitHub
2. Click **New Project** → **Deploy from GitHub repo**
3. Select your `clgbites-backend` repo
4. Railway will auto-detect Node.js
5. Go to **Variables** tab and add ALL these:

```
DB_HOST=your-planetscale-host.aws.connect.psdb.cloud
DB_PORT=3306
DB_USER=your-db-username
DB_PASSWORD=your-db-password
DB_NAME=clgbites
JWT_SECRET=clgbites_super_secret_change_me_12345
ADMIN_USERNAME=admin
ADMIN_PASSWORD=clgbites@admin123
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-gmail@gmail.com
SMTP_PASS=your-gmail-app-password
REPORT_EMAIL=your-gmail@gmail.com
FRONTEND_URL=https://your-replit-app.replit.app
PORT=3000
```

6. In **Settings** → set Start Command: `node src/index.js`
7. Deploy! Railway gives you a URL like: `https://clgbites-backend.up.railway.app`

---

## STEP 4 — Run Seed (ONE TIME ONLY)

After Railway deploys, open Railway terminal and run:
```bash
node src/seed.js
```
This creates your admin user and seeds all menu items into MySQL.

---

## STEP 5 — Update Admin Dashboard

Open `admin-dashboard.html` and change line at top of `<script>`:
```javascript
const API = "https://YOUR-RAILWAY-BACKEND.up.railway.app";
const FRONTEND_URL = "https://your-replit-app.replit.app";
```

Deploy `admin-dashboard.html` to Replit as a separate page or host on Railway.

---

## STEP 6 — Update Frontend (Replit App)

In your frontend `App.tsx`, add these API calls:

### 1. Check if orders are open (on app load)
```javascript
const res = await fetch("https://your-backend.up.railway.app/api/settings");
const { orders_open, delivery_time } = await res.json();
// Show closed banner if orders_open === 0
```

### 2. Fetch live menu instead of hardcoded data
```javascript
const res = await fetch("https://your-backend.up.railway.app/api/menu");
const items = await res.json();
// Filter out items where available === 0
```

### 3. Save order when WhatsApp button clicked
```javascript
const res = await fetch("https://your-backend.up.railway.app/api/orders", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    customer_name: customerName,
    customer_phone: customerPhone,
    payment_mode: paymentMode,        // "cod" or "prepaid"
    items: cart.map(c => ({
      id: c.id, name: c.name, price: c.price, qty: c.qty
    })),
    coupon_code: appliedCoupon?.code || null,
    discount: discountAmount || 0,
    total: finalTotal,
  })
});
const { token } = await res.json();
// Show token to customer: "Your order token is CLG-4823"
```

### 4. Validate coupon at checkout
```javascript
const res = await fetch("https://your-backend.up.railway.app/api/coupons/validate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ code: couponCode })
});
const data = await res.json();
if (data.valid) {
  // Apply discount
  // discount_type: "flat" or "percent"
  // discount_value: number
}
```

---

## Gmail App Password (for email reports)

1. Go to https://myaccount.google.com/security
2. Enable 2-Factor Authentication
3. Search "App Passwords" → Generate one for "Mail"
4. Copy the 16-character password → use as SMTP_PASS

---

## Admin Login

- URL: wherever you host admin-dashboard.html
- Username: `admin` (or whatever you set in ADMIN_USERNAME)
- Password: `clgbites@admin123` (or whatever you set in ADMIN_PASSWORD)

---

## API Reference

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /api/auth/login | — | Admin login |
| GET | /api/settings | — | Get site settings |
| PUT | /api/settings | ✅ | Update settings |
| GET | /api/menu | — | Get all menu items |
| PUT | /api/menu/:id/toggle | ✅ | Toggle item availability |
| PUT | /api/menu/:id/price | ✅ | Update item price |
| POST | /api/orders | — | Place new order |
| GET | /api/orders | ✅ | List all orders |
| GET | /api/orders/stats | ✅ | Get order stats |
| PUT | /api/orders/:id/status | ✅ | Update order status |
| POST | /api/coupons/validate | — | Validate coupon code |
| GET | /api/coupons | ✅ | List all coupons |
| POST | /api/coupons | ✅ | Create coupon |
| PUT | /api/coupons/:id/toggle | ✅ | Toggle coupon |
| DELETE | /api/coupons/:id | ✅ | Delete coupon |
| GET | /api/export/excel | ✅ | Download Excel report |
