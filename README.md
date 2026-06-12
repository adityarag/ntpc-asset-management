# NTPC Digital IT Asset Management System

An enterprise-grade, locally-hosted Full-Stack Web Application designed specifically for the National Thermal Power Corporation (NTPC) to manage IT assets, track inventory lifecycles, and generate comprehensive reports.

## 🌟 Key Features

*   **Complete Asset Lifecycle Tracking:** Track computers, printers, network devices, UPS, CCTV, and other components from purchase to disposal.
*   **Master Data Management:** Add and manage Locations, Sub-locations, Employees, Vendors, and individual Assets.
*   **Issue & Return Management:** Assign assets to employees, log returns, and track asset transfer history in real-time.
*   **Stock & Sundry Registers:** Dedicated modules to log bulk stock purchases and track sundry (consumable) expenses.
*   **Automated Warranty Tracking:** Visual alerts for expiring warranties and AMCs across all hardware.
*   **Comprehensive Reporting:** Generate, filter, and export detailed Excel reports for all assets and inventory categories.
*   **Enterprise Security & Auditing:** Role-based access control, JWT authentication, and a complete, tamper-proof Audit Log of every system action.
*   **System Backup & Restore:** Built-in 1-click database SQL backups via the frontend UI.

## 💻 Tech Stack

**Frontend:**
*   **Framework:** React 18 with TypeScript (Bootstrapped via Vite)
*   **Styling & UI:** Material UI (MUI) v5, custom enterprise dark/light aesthetics
*   **State Management:** Redux Toolkit
*   **Routing:** React Router v6
*   **Forms & Validation:** React Hook Form + Zod
*   **Components:** MUI X-Data-Grid (for tables), React-Slick (for carousels)

**Backend:**
*   **Runtime:** Node.js with Express.js
*   **Database:** PostgreSQL 16
*   **ORM:** Prisma Client
*   **Authentication:** JWT (JSON Web Tokens) & bcryptjs
*   **Security:** Helmet, Express-Rate-Limit, CORS
*   **File Processing:** ExcelJS (for export), Multer

---

## 🚀 Installation & Setup Guide

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher)
*   [PostgreSQL](https://www.postgresql.org/download/) (v14 or higher)

### 2. Database Setup
1. Open **pgAdmin 4** (installed alongside PostgreSQL).
2. Login with your master database password.
3. Right-click on **Databases** -> **Create** -> **Database...**
4. Name the database `ntpc_assets` and save.

### 3. Clone & Configure
Clone this repository to your local machine:
```bash
git clone https://github.com/YOUR_USERNAME/ntpc-asset-management.git
cd ntpc-asset-management
```

**Backend Configuration:**
Navigate to the `backend` folder, duplicate the `.env.example` (or create a `.env` file), and configure your database URL:
```env
DATABASE_URL="postgresql://postgres:YOUR_DB_PASSWORD@localhost:5432/ntpc_assets"
JWT_SECRET="your_secure_random_string"
JWT_EXPIRES_IN="8h"
PORT=5000
CORS_ORIGIN="http://localhost:3000"
```

### 4. Install Dependencies & Initialize Database
Open a terminal in the **root** folder and run the initialization script (or run manually):

```bash
# Setup Backend
cd backend
npm install
npx prisma db push
npx prisma db seed

# Setup Frontend
cd ../frontend
npm install
```

### 5. Start the Application
To run both the frontend and backend servers simultaneously:
*   **Windows:** Double click the provided `START_SYSTEM.bat` file in the root folder.
*   **Manual Start:**
    *   Terminal 1: `cd backend && npm run dev`
    *   Terminal 2: `cd frontend && npm run dev`

The application will be available at **`http://localhost:3000`**.

---

## 🔐 Default Credentials

Upon successful database seeding, the following default admin account is generated:
*   **Username:** `ntpc`
*   **Password:** `NTPC@2024`

*(It is highly recommended to change these credentials via the database or implement a password reset flow before production deployment).*

---

## 📄 License
This project is proprietary and intended for internal use.
