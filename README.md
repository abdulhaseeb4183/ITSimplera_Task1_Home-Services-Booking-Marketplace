# 🛠️ Fixora - On-Demand Home Services Booking Marketplace

[![Full Stack React & Node.js](https://img.shields.io/badge/Stack-React%20%7C%20Node.js%20%7C%20Express%20%7C%20MongoDB%20Atlas-4f46e5.svg)](https://github.com/abdulhaseeb4183/ITSimplera_Task1_Home-Services-Booking-Marketplace)
[![GitHub License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**Fixora** is a production-ready, full-stack home services booking marketplace application built with **React, Node.js, Express, and MongoDB Atlas**. Inspired by modern platforms like Karsaaz, Fixora connects Customers needing home maintenance with verified local Service Providers (plumbers, electricians, deep cleaners, AC repair specialists, carpenters, painters).

It features real-time appointment slot availability calendars, multi-party status lifecycle workflows (`pending` $\rightarrow$ `confirmed` $\rightarrow$ `in-progress` $\rightarrow$ `completed` / `declined` / `cancelled`), provider performance analytics, device photo uploads, CSV booking history exports, and verified customer review systems.

---

## 🌟 Key Features

### 🔐 Authentication & Role Management
- **Secure JWT Authentication**: Expiration handling, bearer token storage, and password hashing using `bcryptjs`.
- **Role-Based Access Control (RBAC)**:
  - **Customer Role**: Browse & filter service listings, inspect provider profiles, pick open appointment slots from interactive calendars, manage booking requests, bookmark favorite providers, and leave verified 1-5 star reviews after job completion.
  - **Provider Role**: Create & edit service listings, upload service cover photos (from device or URL), publish availability slots, manage incoming booking requests, transition job progress (`in-progress` / `completed`), view earnings analytics, and export booking logs to CSV.

### 📅 Time-Slot Availability & Double-Booking Integrity
- **Interactive Calendar Widget**: Displays available vs booked appointment slots per service.
- **Server-Side Integrity Engine**: Prevents double-booking overlapping time ranges for the same service provider.

### 🖼️ Device Photo Uploads
- **Direct Device File Picker**: Providers can upload service photos directly from their local computer or mobile device via `FileReader` (with automatic high-resolution category image fallbacks).
- **Profile Picture Upload**: Users and providers can pick avatar images directly from their device.

### 📊 Advanced Marketplace Features
1. **Multi-Parameter Search & Filter**: Filter by keyword title, category, service area/location, price range, and sort by price (low to high / high to low) or date.
2. **In-App Notification Center**: Polled notification bell component delivering status updates (`Request Received`, `Confirmed`, `In-Progress`, `Completed`).
3. **Provider Performance Analytics Dashboard**: Tracks job completion rate percentage, response metrics, total earnings, and service counts.
4. **CSV Export**: One-click export of provider booking history to formatted `.csv` reports.
5. **Customer Wishlist**: Save favorite providers for instant re-booking.
6. **Cancellation Policy Enforcement**: Automatic late-cancellation flag when cancellations occur within 2 hours of appointment start time.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Axios, Lucide React Icons |
| **Styling** | Modern CSS Design System (Glassmorphism, Gradient Accents, Plus Jakarta Sans) |
| **Backend** | Node.js, Express.js, MongoDB (Mongoose ODM) |
| **Database** | MongoDB Atlas (Cloud Cluster) / MongoDB Local |
| **Security** | JWT (JSON Web Tokens), Bcryptjs, CORS Middleware |

---

## 📁 Repository Structure

```
ITSimplera_Task1_Home-Services-Booking-Marketplace/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection handler
│   ├── controllers/              # Auth, User, Service, Availability, Booking, Review, Notification
│   ├── middleware/               # JWT auth & error handling
│   ├── models/                   # Mongoose database schemas
│   ├── routes/                   # RESTful API endpoints
│   ├── seed.js                   # Automated database seeder script
│   ├── server.js                 # Express application entrypoint
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, ServiceCard, AvailabilityCalendar, NotificationCenter...
│   │   ├── context/              # AuthContext & JWT persistence
│   │   ├── pages/                # Home, ServiceDetail, CustomerBookings, ProviderDashboard, Profile, Favorites, Login, Register
│   │   ├── services/             # Axios API client with interceptors
│   │   └── index.css             # Design tokens & utility classes
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── Fixora_Postman_Collection.json # Postman API testing collection
├── ER_DIAGRAM.md                 # Entity-Relationship diagram documentation
└── README.md
```

---

## 🚀 Quick Start & Installation Guide

### Prerequisites
- Node.js (v18+ LTS)
- MongoDB Database (MongoDB Atlas URI or local MongoDB Server)

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Seed MongoDB Atlas database with sample services, providers, slots & reviews
npm run seed

# Start development server (Runs on http://localhost:5000)
npm run dev
```

#### Environment Variables (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://abdulhaseeb2-0:%40Haseeb12345@ac-xodld0o-shard-00-00.iclslx1.mongodb.net:27017,ac-xodld0o-shard-00-01.iclslx1.mongodb.net:27017,ac-xodld0o-shard-00-02.iclslx1.mongodb.net:27017/fixora_db?ssl=true&replicaSet=atlas-nz52e8-shard-0&authSource=admin&appName=Cluster0
JWT_SECRET=fixora_super_secret_jwt_key_2026_itsimplera
NODE_ENV=development
```

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite development server (Runs on http://localhost:5173)
npm run dev
```

---

## 📑 Complete REST API Documentation

### 🔐 Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new Customer or Provider account |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT token |
| `POST` | `/api/auth/logout` | Public | Logout session |

### 🛠️ Service Listings (`/api/services`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/services` | Public | Search & filter services by category, area, price, rating |
| `GET` | `/api/services/:id` | Public | Get detailed service info & provider details |
| `POST` | `/api/services` | Provider | Create new home service listing with cover photo |
| `PUT` | `/api/services/:id` | Provider | Update existing service listing |
| `DELETE`| `/api/services/:id` | Provider | Delete service listing |

### 📅 Availability Slots (`/api/availability`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/availability` | Provider | Publish time slot with server-side overlap check |
| `GET` | `/api/availability/:serviceId` | Public | Get open vs booked slots for a service |
| `DELETE`| `/api/availability/:id` | Provider | Delete an unbooked availability slot |

### 📋 Bookings Lifecycle (`/api/bookings`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/bookings` | Customer | Submit booking request for an open slot |
| `GET` | `/api/bookings/me` | Protected | Get user's active/past bookings (Customer/Provider) |
| `PUT` | `/api/bookings/:id/status`| Protected | Transition status (`confirmed`, `in-progress`, `completed`, `declined`, `cancelled`) |
| `GET` | `/api/bookings/export/csv`| Provider | Download formatted CSV report of provider bookings |

### ⭐ Reviews & Ratings (`/api/reviews`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/reviews` | Customer | Submit verified 1-5 star review for completed booking |
| `GET` | `/api/reviews/:providerId`| Public | Fetch provider reviews & calculated average rating |

---

## 📊 Database ER Diagram

Detailed schema specifications can be reviewed in [ER_DIAGRAM.md](file:///c:/Users/fa23-bcs-203cuis/Documents/ITSimplera%20Internship%20Tasks/ITSimplera%20Internship%20Task6/ER_DIAGRAM.md).

```mermaid
erDiagram
    USER ||--o{ SERVICE : "manages"
    USER ||--o{ BOOKING : "creates/receives"
    USER ||--o{ REVIEW : "submits/receives"
    SERVICE ||--o{ AVAILABILITY_SLOT : "has slots"
    AVAILABILITY_SLOT ||--o| BOOKING : "reserves"
    BOOKING ||--o| REVIEW : "gets rated by"
```

---

## Screenshots
<img width="1513" height="928" alt="Screenshot 2026-08-08 134230" src="https://github.com/user-attachments/assets/a841c3dc-8083-4fde-92c0-87a490b394a0" />
<img width="1894" height="941" alt="Screenshot 2026-08-08 134313" src="https://github.com/user-attachments/assets/6e309d4d-87ea-40bb-89a6-512d00b88f05" />
<img width="1894" height="842" alt="Screenshot 2026-08-08 134359" src="https://github.com/user-attachments/assets/4d850828-7eba-4913-958b-fd2e1b3affa8" />
<img width="1539" height="870" alt="Screenshot 2026-08-08 134459" src="https://github.com/user-attachments/assets/b0bd457a-d831-493b-9da9-44eadd722a50" />
<img width="1729" height="863" alt="Screenshot 2026-08-08 134548" src="https://github.com/user-attachments/assets/4dba925b-b501-426a-a538-3c6821cfc7dd" />
<img width="1816" height="601" alt="Screenshot 2026-08-08 134136" src="https://github.com/user-attachments/assets/7c24878b-c155-400e-bc79-d36405d16f1a" />
<img width="1815" height="601" alt="Screenshot 2026-08-08 134115" src="https://github.com/user-attachments/assets/e18751fb-8ce1-4e4a-8735-240fb8146791" />
<img width="1822" height="742" alt="Screenshot 2026-08-08 134052" src="https://github.com/user-attachments/assets/770fb3c2-c0d6-457e-b799-3ea1e67b78d5" />
<img width="1818" height="712" alt="Screenshot 2026-08-08 134023" src="https://github.com/user-attachments/assets/5a2b5d58-5421-4562-9e9b-22ef8e0bca82" />



