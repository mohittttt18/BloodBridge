# 🩸 BloodBridge – Intelligent Blood Donation & Management System

> A full-stack, real-time platform connecting blood donors, hospitals, blood banks, and patients to eliminate delays in medical emergencies through live inventory meshes, automated donor compatibility matching, and explainable AI triage prioritization.

---

## 🚀 Quick Start (Run Locally in 2 Minutes)

### Prerequisites
- **Node.js**: v18+ (tested on Node.js v24)
- **NPM**: v9+

### 1. Start the Backend API Server
```bash
# Navigate to backend directory
cd backend

# Install dependencies (if not already installed)
npm install

# (Optional) Seed the database with comprehensive test data
npm run seed

# Start backend server (runs on http://localhost:5000)
npm start
```

### 2. Start the Frontend Application
```bash
# In a new terminal window, navigate to frontend directory
cd frontend

# Install dependencies (if not already installed)
npm install

# Start Vite development server (runs on http://localhost:3000)
npm run dev
```

Open **`http://localhost:3000`** in your browser to interact with the application.

---

## 🔑 Pre-Seeded Demo Accounts (1-Click Test Login)

BloodBridge includes a built-in **1-Click Demo Switcher Toolbar** at the top of the interface, or you can log in manually using the following credentials (Password for all accounts is: `password123`):

| Role | Name | Email | Password | Features Accessible |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Dr. Evelyn Vance | `admin@bloodbridge.org` | `password123` | Platform Metrics, User Role Manager, Account Suspend/Delete, Audit Stream |
| **Hospital** | Metropolitan General Hospital | `hospital@bloodbridge.org` | `password123` | Live Stock Management, AI Triage Queue, Request Allocation & Courier Dispatch |
| **Donor (O-)** | Sarah Jenkins (Universal Hero) | `donor@bloodbridge.org` | `password123` | Availability Toggle, Cooldown Recovery Tracker, Urgent Local Matches, Honor Certificate |
| **Patient** | David Miller | `patient@bloodbridge.org` | `password123` | Raise Emergency Requests, 4-Stage Live Request Stepper, Compatible Donor Finder |

---

## 🛠 Tech Stack Architecture

### Frontend
- **Framework**: React 18 / 19 with Vite
- **Styling**: Tailwind CSS with custom glassmorphism and heartbeat animations
- **Icons**: Lucide React
- **Data Visualization**: Chart.js & React-Chartjs-2
- **State Management**: React Context API (`AuthContext`, `NotificationContext`)

### Backend
- **Framework**: Node.js & Express.js (MVC Pattern)
- **Authentication**: JWT (JSON Web Tokens) with `bcryptjs` password hashing
- **Database**: Zero-dependency embedded JSON-SQL storage engine with transactional file persistence in `backend/data/bloodbridge.json`
- **Triage & Matching Engines**: Pure JavaScript clinical AI triage & immuno-hematology algorithms

---

## 🌟 Core System Features

### 1️⃣ Real-Time Blood Inventory Mesh
- Hospitals and blood banks update and track inventory in real-time across all 8 blood groups (`A+`, `A-`, `B+`, `B-`, `AB+`, `AB-`, `O+`, `O-`) and blood components (`Whole Blood`, `Red Blood Cells`, `Platelets`, `Plasma`).
- Instant search by blood type, component, and city.
- Automated threshold alerts when stock drops to Critical ($\le 2$ units) or Low levels.
- Interactive Radar Map visualization of medical centers.

### 2️⃣ Explainable AI-Based Request Prioritization
- Evaluates emergency blood requests and calculates an explainable **AI Triage Score (0–100)**:
  - **Clinical Urgency**: Critical (+40 pts), Urgent (+25 pts), Medium (+15 pts), Low (+5 pts)
  - **Delivery Window**: $<2\text{h}$ (+25 pts), $<6\text{h}$ (+18 pts), $<12\text{h}$ (+12 pts), $<24\text{h}$ (+6 pts)
  - **Blood Scarcity Index**: `AB-` (+20 pts), `B-` (+17 pts), `O-` (+16 pts), `A-` (+13 pts), etc.
  - **Volume & MTP Protocol**: $\ge 4$ units (+10 pts), $2-3$ units (+5 pts)
  - **Clinical Condition Keywords**: Trauma, Hemorrhage, ICU, Surgery (+5 to +10 pts)
- **Live AI Simulator Preview**: Patients see real-time calculated triage scores and score factor breakdowns before submitting their request.

### 3️⃣ Intelligent Donor Matching Engine
- Implements strict immuno-hematological compatibility rules (e.g. `O-` universal donor, `AB+` universal recipient).
- Calculates geographic proximity rankings and medical cooldown eligibility (56-day whole blood cooldown).
- 1-click **Direct Emergency Alert** transmission to notify nearest compatible donors.

### 4️⃣ Multi-Stage Emergency Request Workflow
- Full tracking lifecycle: **Pending** $\rightarrow$ **Approved** $\rightarrow$ **Dispatched** $\rightarrow$ **Completed** (or **Declined**).
- Real-time in-app notification alerts for patients, hospitals, and matched donors.

### 5️⃣ Predictive Analytics Dashboard
- 6-month longitudinal trends for donation volume vs. emergency demand.
- Real-time blood group stock vs. demand comparison charts.
- **Predictive Stock Depletion Forecast**: Projects estimated days of supply remaining for every blood group based on 14-day average burn rates.

### 6️⃣ Role-Based Dashboards
- **Donor Dashboard**: Toggle ready/resting status, view medical cooldown timer, download honor certificates, view nearby emergencies.
- **Hospital Dashboard**: Manage live inventory with $+/-$ unit adjusters, triage incoming emergency requests sorted by AI score.
- **Patient Dashboard**: Track requests via a 4-stage visual stepper, view assigned hospital details, and contact local donors.
- **Admin Panel**: User governance table (activate, suspend, delete), platform activity audit logs, and global health metrics.

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new user (`donor`, `hospital`, `patient`, `admin`) | Public |
| `POST` | `/api/auth/login` | Log in and receive JWT token | Public |
| `GET` | `/api/auth/me` | Fetch authenticated profile | Bearer Token |
| `PUT` | `/api/auth/profile` | Update profile information & availability | Bearer Token |
| `GET` | `/api/auth/notifications` | Fetch user & broadcast notifications | Bearer Token |
| `PUT` | `/api/auth/notifications/:id/read`| Mark single notification as read | Bearer Token |
| `PUT` | `/api/auth/notifications/read-all` | Mark all notifications as read | Bearer Token |

### Blood Inventory (`/api/inventory`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/inventory` | Search live inventory with filters (`bloodGroup`, `city`, `componentType`) | Public |
| `GET` | `/api/inventory/my-stock` | Get hospital's own stock units | Hospital / Admin |
| `POST` | `/api/inventory/update` | Set exact stock units and alert threshold | Hospital / Admin |
| `PATCH`| `/api/inventory/:id/adjust` | Quick increment / decrement stock units | Hospital / Admin |

### Emergency Requests (`/api/requests`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/requests/ai-preview` | Calculate real-time AI priority score preview | Public |
| `POST` | `/api/requests` | Submit an emergency blood request | Optional Auth |
| `GET` | `/api/requests` | Get all requests sorted by AI Priority or date | Public |
| `GET` | `/api/requests/my-requests` | Get patient's own requests | Patient / Admin |
| `GET` | `/api/requests/:id` | Get single request details | Public |
| `PUT` | `/api/requests/:id/status` | Update status (`Approved`, `Dispatched`, `Completed`, `Declined`) | Hospital / Admin |

### Donor Matching (`/api/donors`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/donors` | Get all registered donors | Public |
| `GET` | `/api/donors/match` | Match compatible donors by blood group & city | Public |
| `PUT` | `/api/donors/availability` | Toggle donor availability (Active / Resting) | Donor |
| `POST` | `/api/donors/record-donation`| Record completed donation & start cooldown | Private |
| `POST` | `/api/donors/:id/alert` | Transmit emergency alert to donor | Hospital / Patient / Admin |

### Analytics & Admin (`/api/analytics`, `/api/admin`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/overview` | Predictive analytics, trends & depletion forecasts | Public |
| `GET` | `/api/admin/summary` | Global stats & recent audit logs | Admin |
| `GET` | `/api/admin/users` | List all platform users with filters | Admin |
| `PUT` | `/api/admin/users/:id/status`| Activate or suspend user account | Admin |
| `DELETE`| `/api/admin/users/:id` | Delete user account | Admin |

---

## 📁 Project Folder Structure

```
bloodbridge/
├── backend/
│   ├── data/
│   │   └── bloodbridge.json           # Embedded JSON-SQL database storage
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js            # Database abstraction layer & query engine
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   ├── donorController.js
│   │   │   ├── inventoryController.js
│   │   │   └── requestController.js
│   │   ├── middleware/
│   │   │   ├── auth.js                # JWT verification
│   │   │   └── roleCheck.js           # Role authorization guard
│   │   ├── models/
│   │   │   ├── ActivityLog.js
│   │   │   ├── BloodInventory.js
│   │   │   ├── Notification.js
│   │   │   ├── Request.js
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── analyticsRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── donorRoutes.js
│   │   │   ├── inventoryRoutes.js
│   │   │   └── requestRoutes.js
│   │   ├── services/
│   │   │   ├── aiPrioritizationService.js  # 0-100 Clinical Triage Scoring
│   │   │   ├── donorMatchingService.js     # ABO/Rh compatibility & distance scoring
│   │   │   └── notificationService.js      # In-app real-time alert dispatcher
│   │   ├── utils/
│   │   │   └── seeder.js                   # Comprehensive database seeder
│   │   └── server.js                       # Express app & route mounting
│   ├── test_api.js                         # Automated verification test suite
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BloodCompatibilityCard.jsx  # Interactive ABO matrix
│   │   │   ├── Footer.jsx
│   │   │   ├── LiveRequestBadge.jsx        # Explainable AI score badge
│   │   │   ├── MapView.jsx                 # Radar map component
│   │   │   ├── Navbar.jsx
│   │   │   ├── NotificationCenter.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── QuickRoleSwitcher.jsx       # 1-Click Demo Bar
│   │   │   └── StatCard.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── NotificationContext.jsx
│   │   ├── pages/
│   │   │   ├── dashboards/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── DonorDashboard.jsx
│   │   │   │   ├── HospitalDashboard.jsx
│   │   │   │   └── PatientDashboard.jsx
│   │   │   ├── AnalyticsPage.jsx           # Predictive charts
│   │   │   ├── DonorMatchingPage.jsx
│   │   │   ├── EmergencyRequestPage.jsx    # Live AI Simulator
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── SearchBloodPage.jsx
│   │   ├── services/
│   │   │   └── api.js                      # Centralized API client
│   │   ├── App.jsx
│   │   ├── index.css                       # Tailwind + animations
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

---

## 📜 License
BloodBridge is open-source software licensed under the MIT License.
