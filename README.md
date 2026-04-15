# User Management System (MERN Stack)

A full-stack User Management System built with MongoDB, Express, React, and Node.js.

---

## 🚀 Quick Setup Guide (Windows)

### Prerequisites
Install these before starting:
1. **Node.js** (v18+) → https://nodejs.org/
2. **MongoDB Community Server** → https://www.mongodb.com/try/download/community
3. **Git** (optional) → https://git-scm.com/

---

## Step-by-Step Setup

### Step 1 — Start MongoDB

Open a new Command Prompt and run:
```
mongod
```
Leave this window open. MongoDB must be running at all times.

---

### Step 2 — Setup the Backend

Open a **new** Command Prompt:

```bash
cd user-management-system\backend

# Install dependencies
npm install

# Seed initial users (admin, manager, user)
npm run seed

# Start the backend server
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on port 5000
```

---

### Step 3 — Setup the Frontend

Open **another** Command Prompt (keep backend running):

```bash
cd user-management-system\frontend

# Install dependencies
npm install

# Start the React app
npm start
```

Your browser will open at **http://localhost:3000**

---

## 🔑 Default Login Credentials

| Role    | Email               | Password     |
|---------|---------------------|--------------|
| Admin   | admin@ums.com       | Admin@123    |
| Manager | manager@ums.com     | Manager@123  |
| User    | user@ums.com        | User@123     |

---

## 📁 Project Structure

```
user-management-system/
├── backend/
│   ├── config/         # DB connection
│   ├── controllers/    # Route handlers
│   ├── middleware/     # Auth, validation, error handling
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express routers
│   ├── utils/          # JWT helpers, seed script
│   ├── .env            # Environment variables
│   └── server.js       # Entry point
│
└── frontend/
    ├── public/         # Static HTML
    └── src/
        ├── components/ # Reusable UI components
        ├── contexts/   # React Context (auth state)
        ├── pages/      # Page components
        ├── services/   # API calls
        └── App.js      # Routes
```

---

## 🔐 Role Capabilities

| Feature                     | Admin | Manager | User |
|-----------------------------|-------|---------|------|
| View all users              | ✅    | ✅      | ❌   |
| Create new user             | ✅    | ❌      | ❌   |
| Edit any user               | ✅    | ✅*     | ❌   |
| Change user roles           | ✅    | ❌      | ❌   |
| Deactivate user             | ✅    | ❌      | ❌   |
| View own profile            | ✅    | ✅      | ✅   |
| Edit own profile            | ✅    | ✅      | ✅   |

*Managers cannot edit admin users or change roles

---

## 🛠 API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `POST /api/auth/refresh` — Refresh access token
- `POST /api/auth/logout` — Logout
- `GET  /api/auth/me` — Get current user

### Users
- `GET    /api/users` — List all users (Admin/Manager)
- `POST   /api/users` — Create user (Admin)
- `GET    /api/users/profile/me` — Own profile
- `PUT    /api/users/profile/me` — Update own profile
- `GET    /api/users/:id` — Get user by ID
- `PUT    /api/users/:id` — Update user
- `DELETE /api/users/:id` — Deactivate user (Admin)

---

## ⚙️ Environment Variables (backend/.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/user-management-system
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

---

## Troubleshooting

**MongoDB not connecting?**
- Make sure `mongod` is running in a separate terminal
- On Windows, MongoDB may run as a service automatically

**Port already in use?**
- Change `PORT=5000` in `backend/.env`
- Change `"proxy": "http://localhost:5000"` in `frontend/package.json`

**npm install fails?**
- Try: `npm install --legacy-peer-deps`
