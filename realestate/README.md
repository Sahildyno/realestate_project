# 🏠 LuxEstate — Full-Stack Real Estate Management System

A modern, luxury real estate web application built with **React**, **Node.js (Express)**, and **MongoDB**.

---

## 📁 Project Structure

```
realestate/
├── backend/               # Express + MongoDB REST API
│   ├── models/
│   │   ├── User.js        # User schema (buyer/agent/admin)
│   │   ├── Property.js    # Property schema with full details
│   │   └── Inquiry.js     # Property inquiry schema
│   ├── routes/
│   │   ├── auth.js        # Register, Login, Profile
│   │   ├── properties.js  # CRUD + search + save
│   │   ├── users.js       # Agents listing
│   │   └── inquiries.js   # Contact agent
│   ├── middleware/
│   │   └── auth.js        # JWT protect + role authorize
│   ├── server.js          # Express app entry
│   ├── seed.js            # Demo data seeder
│   ├── .env               # Environment config
│   └── package.json
│
└── frontend/              # React SPA
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.js / .css
    │   │   ├── PropertyCard.js / .css
    │   │   └── Footer.js / .css
    │   ├── pages/
    │   │   ├── Home.js / .css         # Landing page
    │   │   ├── Properties.js / .css   # Listings + filters
    │   │   ├── PropertyDetail.js / .css # Single property
    │   │   ├── Login.js               # Authentication
    │   │   ├── Register.js            # Registration
    │   │   ├── Dashboard.js / .css    # User/Agent dashboard
    │   │   ├── AddProperty.js / .css  # Multi-step form
    │   │   └── Agents.js / .css       # Agent directory
    │   ├── context/
    │   │   └── AuthContext.js         # Global auth state
    │   ├── utils/
    │   │   └── api.js                 # Axios API client
    │   ├── styles/
    │   │   └── global.css             # Design system
    │   ├── App.js                     # Routes
    │   └── index.js
    └── package.json
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ → https://nodejs.org
- **MongoDB** (local or Atlas) → https://www.mongodb.com
- **npm** v9+

---

## 🚀 Quick Start

### 1. Start MongoDB

**Local:**
```bash
mongod --dbpath /data/db
```

**Or use MongoDB Atlas** (free cloud):
1. Go to https://cloud.mongodb.com → Create free cluster
2. Get connection string → paste into `backend/.env`

---

### 2. Setup Backend

```bash
cd realestate/backend

# Install dependencies
npm install

# Configure environment
# Edit .env and set your MONGODB_URI if using Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/realestate_db

# Seed sample data (8 properties + 4 users)
node seed.js

# Start development server
npm run dev
# → API running at http://localhost:5000
```

---

### 3. Setup Frontend

```bash
cd realestate/frontend

# Install dependencies
npm install

# Start React dev server
npm start
# → App running at http://localhost:3000
```

---

## 🔐 Demo Login Accounts

| Role  | Email                    | Password    |
|-------|--------------------------|-------------|
| Admin | admin@luxestate.com      | password123 |
| Agent | priya@luxestate.com      | password123 |
| Agent | rahul@luxestate.com      | password123 |
| User  | user@luxestate.com       | password123 |

> These are pre-loaded via `node seed.js`

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint                  | Description        | Auth      |
|--------|---------------------------|--------------------|-----------|
| POST   | /api/auth/register        | Register user      | Public    |
| POST   | /api/auth/login           | Login              | Public    |
| GET    | /api/auth/me              | Get profile        | Protected |
| PUT    | /api/auth/updateprofile   | Update profile     | Protected |

### Properties
| Method | Endpoint                      | Description            | Auth              |
|--------|-------------------------------|------------------------|-------------------|
| GET    | /api/properties               | List (w/ filters)      | Public            |
| GET    | /api/properties/featured      | Featured listings      | Public            |
| GET    | /api/properties/stats         | Platform stats         | Public            |
| GET    | /api/properties/:id           | Single property        | Public            |
| POST   | /api/properties               | Create listing         | Agent/Admin       |
| PUT    | /api/properties/:id           | Update listing         | Owner/Admin       |
| DELETE | /api/properties/:id           | Delete listing         | Owner/Admin       |
| PUT    | /api/properties/:id/save      | Save/Unsave            | Protected         |
| GET    | /api/properties/agent/my      | My listings            | Agent/Admin       |

### Users & Inquiries
| Method | Endpoint               | Description         | Auth       |
|--------|------------------------|---------------------|------------|
| GET    | /api/users/agents      | All agents          | Public     |
| POST   | /api/inquiries         | Send inquiry        | Public     |
| GET    | /api/inquiries/agent   | My inquiries        | Agent      |

---

## ✨ Features

### For Buyers / Renters
- 🔍 **Advanced Search** — filter by type, listing type, city, price range, bedrooms
- 💾 **Save Properties** — bookmark favorites to your account
- 📩 **Contact Agents** — send inquiries directly from property page
- 👤 **User Dashboard** — manage saved listings and profile

### For Agents
- ➕ **Multi-Step Listing Form** — create properties with images, amenities, details
- ✏️ **Edit & Manage** — update or delete your listings
- 📊 **Agent Dashboard** — view all listings, inquiries, and performance stats
- 📬 **Inquiries Management** — track all incoming messages per property

### Platform
- 🌟 **Featured Properties** — highlighted premium listings on homepage
- 🏅 **Agent Directory** — dedicated page for all verified agents
- 📈 **Property Stats** — real-time platform-wide statistics
- 🔐 **JWT Authentication** — secure role-based access (user/agent/admin)
- 📱 **Fully Responsive** — mobile, tablet, and desktop optimized

---

## 🎨 Design Highlights

- **Dark luxury theme** with gold accents
- **Cormorant Garamond** display font (elegant serif)
- **Outfit** body font (clean sans-serif)
- Smooth transitions, hover effects, and micro-animations
- Glass morphism navbar with scroll detection
- Custom scrollbars and form elements

---

## 🗄️ MongoDB Data Models

### User
```js
{ name, email, password(hashed), phone, avatar, role(user|agent|admin),
  bio, savedProperties[], isActive, timestamps }
```

### Property
```js
{ title, description, type, listingType, price, priceUnit,
  address{street,city,state,zipCode,country,coordinates},
  features{bedrooms,bathrooms,area,areaUnit,parking,floors,yearBuilt},
  amenities[], images[], status, featured, agent(ref), views,
  tags[], timestamps }
```

### Inquiry
```js
{ property(ref), sender(ref), name, email, phone, message, status, timestamps }
```

---

## 🔧 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6           |
| Styling   | Pure CSS with custom design system  |
| HTTP      | Axios with interceptors             |
| Backend   | Node.js, Express.js                 |
| Database  | MongoDB + Mongoose ODM              |
| Auth      | JWT (jsonwebtoken) + bcryptjs       |
| Validation| express-validator                   |
| Toasts    | react-toastify                      |

---

## 📦 Production Deployment

### Build Frontend
```bash
cd frontend && npm run build
```

### Serve with Express (add to server.js)
```js
app.use(express.static(path.join(__dirname, '../frontend/build')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../frontend/build/index.html')));
```

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=<strong-random-secret>
PORT=5000
```

---

## 📝 College Project Notes

This project demonstrates:
1. **REST API design** with Express and proper HTTP methods
2. **MongoDB schema design** with relationships (ref/populate)
3. **JWT authentication** with role-based authorization middleware  
4. **React SPA** with Context API for global state
5. **React Router v6** for client-side navigation
6. **Responsive UI/UX** with modern CSS techniques
7. **Full CRUD operations** with validation and error handling
8. **Axios interceptors** for token injection and auto-logout

---

*Built with ❤️ for college project — LuxEstate Real Estate Platform*
