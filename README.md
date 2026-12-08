# FindIt – Smart Lost & Found Management Platform

FindIt is a full-stack lost-and-found recovery platform designed to help communities report, discover, verify, and safely return misplaced belongings. Built with a modern dark SaaS interface, strict privacy-preserving claim verification, role-based moderation, and real-time Socket.IO alerts.

---

## Key Features

- **Public Discovery & Live Statistics**: Real-time recovery metrics, recently reported items, multi-attribute search, category/location/date/status filters, sorting, and pagination.
- **JWT + HTTP-Only Cookie Authentication**: Registration with password strength validation, login with Remember Me, token refresh rotation, forgot/reset password flow, and rate-limited auth endpoints.
- **Privacy-First Lost & Found Reporting**: Dedicated Lost and Found submission forms with image uploads (Cloudinary with automatic local dev fallback), unique reference IDs (`LST-YYYY-XXXXXX`, `FND-YYYY-XXXXXX`), and confidential distinguishing clues that remain hidden from public API payloads.
- **Claim Verification & Dual-Handover Workflow**: Non-owners can submit ownership claims with optional supporting evidence; reporters/admins can review (`Under Review`, `Approved`, `Rejected`), coordinate inside a secure claim message thread, and complete recovery via dual-party handover confirmation.
- **Real-Time & Persistent Notifications**: MongoDB-persisted notifications paired with live Socket.IO updates, unread badge counter, dropdown preview, and dedicated Notifications page.
- **Administrator Console (RBAC)**: Analytics overview, user suspension/activation, report moderation, claim oversight, and immutable audit logs.

---

## Technology Stack

- **Frontend**: React 19, Vite, JavaScript, Tailwind CSS, Framer Motion, Lucide React, React Router DOM, Axios, Socket.IO Client
- **Backend**: Node.js, Express.js, Mongoose ODM, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS, Express Rate Limit, Multer, Cloudinary, Nodemailer, Socket.IO
- **Database**: MongoDB

---

## Project Structure

```text
├── backend/
│   ├── config/            # MongoDB & Cloudinary configuration
│   ├── controllers/       # Auth, Items, Claims, Notifications, Admin handlers
│   ├── middleware/        # JWT auth, RBAC, Multer upload, sanitizer, error handler
│   ├── models/            # User, Item, Claim, Notification, AuditLog schemas
│   ├── routes/            # REST API routers
│   ├── scripts/           # seedAdmin.js & seedDemo.js
│   ├── services/          # Audit, Email, Notification, Socket.IO, Upload services
│   ├── tests/             # End-to-end API integration tests (node:test)
│   ├── utils/             # ApiError, ApiResponse, ID generator, validators
│   ├── .env.example
│   ├── app.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/    # Layout, Dashboard, Items, Forms, Notifications, Common
│   │   ├── context/       # AuthContext & NotificationContext (Socket.IO)
│   │   ├── pages/         # Landing, Auth, Dashboard, Explore, Reports, Claims, Admin
│   │   ├── routes/        # ProtectedRoute, AdminRoute, PublicOnlyRoute
│   │   ├── services/      # Axios client & API services
│   │   └── utils/         # Constants & formatters
│   ├── .env.example
│   └── vite.config.js
└── README.md
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js v18+ (tested on v26.8.2)
- MongoDB (local Community Server `mongodb://127.0.0.1:27017` or MongoDB Atlas)

### 2. Install Dependencies
```bash
cd backend
npm install

cd ../frontend
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` in both folders:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend (optional in dev; Vite proxies /api, /uploads, /socket.io to localhost:5001)
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:
- `MONGO_URI`: Your MongoDB connection string (e.g., `mongodb://127.0.0.1:27017/findit_platform`)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`: Strong unique random secrets
- `CLIENT_URL`: `http://localhost:5174`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: Optional for local dev (uploads fall back safely to `backend/uploads/` if omitted); required in production for cloud image storage.
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`: Optional for email delivery (logs safe dev fallback if omitted).

### 4. Seed Initial Administrator (and Optional Demo Items)
Never hardcode admin credentials in the frontend. Create the initial admin account using the secure setup script:

```bash
cd backend
npm run seed:admin
```

*(Optional)* Seed sample lost/found items and claims for demonstration:
```bash
npm run seed:demo
```

### 5. Start the Application
**Terminal 1 — Backend (Port 5001):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (Port 5174):**
```bash
cd frontend
npm run dev
```

Open [http://localhost:5174](http://localhost:5174) in your browser.

---

## API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/register` | Public | Register a new user account |
| POST | `/login` | Public | Authenticate & issue JWT + HTTP-only cookies |
| POST | `/refresh` | Cookie | Rotate refresh & access tokens |
| POST | `/logout` | Optional Auth | Clear cookies and revoke refresh token |
| GET | `/me` | Auth | Fetch current authenticated profile |
| PATCH | `/profile` | Auth | Update name or phone |
| POST | `/forgot-password` | Public | Request password reset token |
| POST | `/reset-password` | Public | Reset password using valid token |

### Items (`/api/items`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/public/stats` | Public | Aggregate live platform statistics |
| GET | `/` | Public/Opt | Search, filter, sort, and paginate items |
| GET | `/my` | Auth | List items reported by current user |
| GET | `/dashboard/summary` | Auth | User dashboard KPIs, 6-month chart, recent activity |
| GET | `/:id` | Public/Opt | Item details (shields private clues on Found items) |
| POST | `/` | Auth | Create Lost or Found report (`multipart/form-data`) |
| PATCH | `/:id` | Owner/Admin | Edit report details or image |
| PATCH | `/:id/recover` | Owner/Admin | Mark report as Recovered |
| DELETE | `/:id` | Owner/Admin | Delete report |

### Claims (`/api/claims`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/` | Auth | Submit ownership claim (blocks self-claiming) |
| GET | `/my` | Auth | Fetch submitted and received claims |
| GET | `/item/:itemId` | Owner/Admin | List claims for a specific item |
| GET | `/:id` | Participant/Admin | Inspect single claim |
| PATCH | `/:id/review` | Owner/Admin | Set `Under Review`, `Approved`, or `Rejected` |
| POST | `/:id/messages` | Participant/Admin | Post message in claim workflow thread |
| POST | `/:id/handover` | Owner/Claimant | Dual-party handover confirmation |

### Notifications (`/api/notifications`)
| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | `/` | Auth | List user notifications & unread count |
| PATCH | `/read-all` | Auth | Mark all notifications as read |
| PATCH | `/:id/read` | Auth | Mark single notification as read |

### Admin (`/api/admin`) — Requires `role === 'admin'`
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/overview` | Platform metrics, category stats, recent audit logs |
| GET | `/users` | Search/paginate users |
| PATCH | `/users/:id/status` | Activate or suspend user account |
| GET | `/items` | Inspect all items including Pending/Rejected |
| PATCH | `/items/:id/moderate` | Approve, reject, or update item status |
| DELETE | `/items/:id` | Permanently delete item |
| GET | `/claims` | Inspect all platform claims |
| GET | `/audit-logs` | Filterable audit trail |

---

## Testing

### Backend Integration Tests
Ensure MongoDB is running locally on `127.0.0.1:27017` (or set `TEST_MONGO_URI`), then run:
```bash
cd backend
npm test
```

### Frontend Production Build
```bash
cd frontend
npm run build
```
