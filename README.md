# Restaurant Management System

A full-stack restaurant management system built with React, Node.js, Express, MongoDB, and Socket.IO.

## Project Structure

```
restaurent/
├── client/     # React frontend (Vite + Tailwind CSS)
└── server/     # Node.js + Express backend
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Setup & Run

### 1. Configure environment

Edit `server/.env` with your MongoDB URI and secrets:
```
MONGO_URI=mongodb://localhost:27017/restaurant_db
JWT_SECRET=your_secret_here
```

### 2. Start the backend
```bash
cd server
npm run dev
```
Server runs on http://localhost:5000

### 3. Start the frontend
```bash
cd client
npm run dev
```
Client runs on http://localhost:5173

## Deploy on Render (Frontend + Backend Together)

This repository is configured to deploy both the React frontend (`client/`) and Express/Socket.IO backend (`server/`) together as a single Render Web Service (`server/` serves the built `client/dist` bundle).

### Option A: Blueprint (Recommended)
1. In the Render dashboard, click **New +** -> **Blueprint** and select this GitHub repository.
2. Render detects `render.yaml` automatically.
3. Paste your MongoDB Atlas connection string for `MONGO_URI` when prompted and deploy.

### Option B: Manual Web Service
- **Root Directory:** *(leave blank)*
- **Build Command:** `npm run build`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=<your MongoDB Atlas URI>`
  - `JWT_SECRET=<random secret>`
  - `JWT_REFRESH_SECRET=<random secret>`
  - `JWT_EXPIRE=15m`
  - `JWT_REFRESH_EXPIRE=7d`

> **Note:** Render's free tier uses an ephemeral filesystem, so files uploaded to `server/uploads/` are cleared on redeploy or spin-down. Use a persistent disk or cloud storage (e.g., Cloudinary/S3) if you need permanent image uploads.

## Default Admin Account

Create the first admin by calling the API directly (or seed script):
```
POST /api/auth/register
{ "name": "Admin", "email": "admin@restaurant.com", "password": "admin123" }
```
Then manually update the role to `admin` in MongoDB.

## Features

### Customer Website
- Browse food menu with category filtering and search
- Shopping cart and online checkout
- Table reservations
- Order tracking with real-time status updates
- Customer account with order & reservation history
- Reviews and ratings

### Admin Dashboard
- Dashboard overview with live stats
- Menu & category management with image uploads
- Order management with real-time updates
- Kitchen display system (KDS)
- Table management with visual status
- Reservation management
- Inventory tracking with low-stock alerts
- Employee management with role-based access
- Payment processing & receipts
- Expense tracking
- Financial reports (daily/weekly/monthly)
- Restaurant settings

## Roles

| Role | Access |
|------|--------|
| `admin` | Full access |
| `manager` | Operations + reports, no settings |
| `cashier` | Orders + payments |
| `waiter` | Tables + orders |
| `chef` | Kitchen display only |
| `inventory_manager` | Inventory only |
| `customer` | Public website + customer portal |

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v6, Axios, Socket.IO-client, React Query, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT, bcryptjs, Socket.IO, Multer
- **Database:** MongoDB
