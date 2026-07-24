# BiteDash — Online Food Ordering System

BiteDash is a fully responsive, modern full-stack web application designed for browsing restaurants, custom-building menus in a shopping cart, executing card checkout payments, and tracking order delivery status in real-time. It includes a complete administration command panel to handle restaurant listings, menu items CRUD, order queues, and real-time dashboard analytics (popular items, revenues, and tracking distributions).

---

## 🌟 Key Features

1. **User Authentication (JWT & Bcrypt)**: Hashed credentials stored securely. Separate customer vs. admin dashboards. Pre-seeded demo credentials for instant testing.
2. **Dynamic Shopping Cart**: Quantity adjustments, cart retention tied to logged-in user profile, and automatic restaurant collision prevention (restricts ordering from multiple locations simultaneously).
3. **Double-Mode Checkout (Stripe & Sandbox Mock)**:
   - Integrates with Stripe elements checkout for test payments.
   - Falls back to a visually styled Mock card sandbox form when Stripe secret keys are not configured, enabling complete local checkout testing immediately out of the box.
4. **Order tracking workflow**: Status progression: `Placed` ➔ `Confirmed` ➔ `Preparing` ➔ `Out for Delivery` ➔ `Delivered` with automatic real-time frontend polling.
5. **Admin Operations Board**: One-click status triggers for dispatching meals, fully functional modals for adding/editing restaurants and menu dishes, and revenue graphs.
6. **Zero-Setup Database Fallback**: Spins up a self-contained, in-memory MongoDB server instance (`mongodb-memory-server`) automatically if no local `MONGO_URI` is supplied, pre-seeded with beautiful mockup restaurants and menu selections.

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite) + Tailwind CSS v4 + Lucide Icons + React Router DOM
- **Backend**: Node.js + Express.js + Mongoose
- **Database**: MongoDB (Mongoose) / `mongodb-memory-server`
- **State management**: React Context API
- **Billing API**: Stripe SDK & Elements Card Form

---

## 📂 Project Organization

```text
/client   → React client files (Vite + Tailwind CSS v4)
/server   → Express server files (models, controllers, routes, db)
/docs     → API endpoints and Database schemas documentation
```

---

## ⚙️ Environment Configuration

### 1. Server Environment (`/server/.env`)
Create a `.env` file in the `/server` folder:
```env
PORT=5000
NODE_ENV=development

# JWT security key for user sessions
JWT_SECRET=supersecretjwtkeyforonlinefoodorderingsystemapp123

# MongoDB Connection (leave blank for automatic In-Memory DB Sandbox)
MONGO_URI=

# Stripe Secret Key (leave blank for Mock Credit Card payments)
STRIPE_SECRET_KEY=
```

### 2. Client Environment (`/client/.env`)
Create a `.env` file in the `/client` folder:
```env
VITE_API_URL=http://localhost:5000/api

# Stripe Publishable key (only required if STRIPE_SECRET_KEY is configured)
VITE_STRIPE_PUBLISHABLE_KEY=
```

---

## 🚀 Setup & Launching Locally

Ensure you have **Node.js (v18+)** installed.

### Step 1: Run the Backend Server
1. Navigate to the `/server` folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The server will start on `http://localhost:5000` and automatically spin up the database sandbox.*

### Step 2: Run the React Frontend
1. Open a new terminal window and navigate to the `/client` folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite client:
   ```bash
   npm run dev
   ```
   *Open `http://localhost:5173` in your browser.*

---

## 🔑 Default Test Accounts

To speed up verification, the database is pre-populated with:

* **Customer Account**:
  - Email: `customer@example.com`
  - Password: `password123`
* **Administrator Account**:
  - Email: `admin@example.com`
  - Password: `password123`
* **Test Cards**: Any card details will work in Mock mode (you can input `4242 4242 4242 4242` for sandbox consistency).
