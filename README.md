# 🌾 FarmBid: Premium Farm-to-Marketplace Auction Platform

> **"From Farm to Market. Let the Best Bid Win."**  
> *Fair prices, direct from farms.*

---

## 📌 1. Project Overview

**FarmBid** is a modern, premium, cinematic, and responsive agricultural auction marketplace that connects farmers, livestock producers, and agricultural collectives directly with commercial wholesale buyers and customers through a transparent online auction engine.

The platform eliminates predatory middleman markups, establishes direct market accessibility, and ensures that independent farmers receive true competitive value for their high-quality livestock and farm harvests.

### Core Categories:
- **Livestock:**
  - Cows & Buffaloes (Kangayam, Umblachery, Bargur, Pulikulam, and Murrah)
  - Goats and Sheep (Kanni, Kodi, Salem Black, Mecheri, and other Indian native breeds)
  - Poultry (Naatu Kozhi, Tamil Nadu Aseel, and other Indian country fowl)
- **Fresh Farm Produce:**
  - Orchard Fruits (Salem mangoes, Sirumalai bananas, Panruti jackfruit, and Nilgiri produce)
  - Staples & Produce (Cauvery Delta paddy and Seeraga Samba rice, millets, pulses, vegetables, and spices)

---

## 🏗️ 2. Architecture & Technology Stack

| Layer | Technology | Details |
|---|---|---|
| **Frontend** | React 18 + Vite | Modular component architecture, hooks, and responsive design |
| **Styling** | Tailwind CSS | Custom agricultural palette (`#123D2A`, `#4F8A48`, `#F5F1E8`, `#8B6545`, `#E2583E`) |
| **Icons & Effects** | Lucide React + Canvas Confetti | Crisp icons, celebratory bidding animations |
| **Backend** | Node.js + Express | RESTful architecture, modular controllers, JWT authentication |
| **Database** | PostgreSQL | Relational schema with embedded PGlite persistence + standard `pg` pool switcher |
| **Real-Time Engine** | Socket.IO | Real-time bid broadcasts, live countdown timers, anti-sniping protection |
| **Authentication** | JWT + BCrypt | Role-based access control (Buyer, Seller, Administrator) |

---

## 🔑 3. Pre-Configured Demo Accounts

For instant evaluation, the platform includes pre-seeded accounts across all roles:

| Role | Email | Password | Details |
|---|---|---|---|
| **Administrator** | `vishnu.farmbid@local.test` | Set during local account setup | Sole local administrator; platform moderation and seller verification |
| **Seller (Livestock)** | `john@greenpastures.com` | `seller123` | Kongu Heritage Farms, Kangeyam, Tamil Nadu |
| **Seller (Poultry)**| `elena@sunvalleypoultry.com`| `seller123` | Native poultry producer, Tamil Nadu |
| **Seller (Produce)**| `rajesh@organicfarms.com` | `seller123` | Organic orchard producer, Tamil Nadu |
| **Seller (Pending)**| `samuel@oakcreek.com` | `seller123` | Tamil Nadu farm (Pending verification demo) |
| **Buyer** | `buyer@farmbid.com` | `buyer123` | Tamil Nadu wholesale buyer |
| **Buyer** | `sarah@artisanfoods.com`| `buyer123` | Tamil Nadu grocery buyer |

> 💡 **Quick 1-Click Login:** The `/login` page includes buyer and farmer demo shortcuts. Administrator access is restricted to the locally configured administrator account.

---

## ⚡ 4. Real-Time Auction Engine Features

1. **Live Bidding via WebSockets:**
   - Every bid placed is atomically validated on the server.
   - Pushed immediately to all connected clients viewing that auction room via Socket.IO.
   - Global ticker updates the marketplace live banner.
2. **Anti-Sniping (Soft-Close) Protection:**
   - If a bid is submitted within the final 120 seconds of an auction, the countdown timer automatically extends by 2 minutes, preventing bot-sniping.
3. **Role & Seller Validation:**
   - Sellers are strictly prohibited from bidding on their own listings.
   - Bids below the current high bid + minimum increment are rejected.
4. **Automated Status Transition Scheduler:**
   - Runs in the background every 15 seconds.
   - Activates `upcoming` auctions when their start time is reached.
   - Concludes `live` auctions when their timer expires, declares the highest bidder as the winner, and creates the escrow order record automatically.

---

## 🚀 5. Quick Start Instructions

### Prerequisites:
- Node.js v18+ (tested on Node v24.21.0)
- npm or pnpm

### Starting the Application:

1. **Start the Unified Server (Backend + Production React Frontend):**
   ```bash
   cd "server"
   npm start
   ```
   *The server initializes the embedded PostgreSQL database, seeds realistic listings and users, starts the auction scheduler, and serves the complete application at:*
   **👉 `http://localhost:5050`**

2. **Or Run Frontend in Vite Development Mode (Hot Reload):**
   ```bash
   cd "client"
   npm run dev
   ```
   *Vite development server will launch at:*
   **👉 `http://localhost:3000`** *(proxies API & WebSocket calls to port 5050)*

---

## 🛡️ 6. Security & Animal Welfare Compliance

- **Password Hashing:** BCrypt with 10 salt rounds.
- **Role-Based Access Control:** Dedicated middleware preventing buyers from accessing seller tools and non-admins from admin consoles.
- **Escrow Settlement:** Auction payments are safeguarded until buyer confirms health and delivery inspection.
- **Livestock Welfare Charter:** Mandatory health disclosures (BVD, Johne's, CAE test records, vaccination history).
