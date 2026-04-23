# 🎓 InternTrack — Internship Tracking Management System

A full-stack web application for tracking student internships with real-time data, file uploads, analytics, and admin approval workflows.

---

## 🚀 Quick Setup

### 1. Prerequisites
- [Node.js](https://nodejs.org/) v16 or higher
- [MongoDB](https://www.mongodb.com/try/download/community) (local) or a [MongoDB Atlas](https://www.mongodb.com/atlas) connection string

### 2. Install Dependencies
```bash
cd internship-tracker
npm install
```

### 3. Configure Environment
Edit the `.env` file:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/internship_tracker
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000

# Optional: for email-based password reset
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
```

### 4. Start the Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### 5. Open in Browser
```
http://localhost:3000
```

---

## 📁 Project Structure
```
internship-tracker/
├── server.js              # Main Express app
├── .env                   # Environment variables
├── package.json
├── models/
│   ├── User.js            # User schema (student/admin)
│   ├── Task.js            # Daily task entries
│   ├── Upload.js          # Certificate/report uploads
│   └── Remark.js          # Admin feedback
├── routes/
│   ├── auth.js            # Register, login, forgot-password
│   ├── tasks.js           # CRUD + analytics
│   ├── uploads.js         # File upload handling
│   ├── admin.js           # Admin-only endpoints
│   └── remarks.js         # Feedback system
├── middleware/
│   └── auth.js            # JWT protect + adminOnly
├── uploads/
│   ├── certificates/      # Uploaded cert files
│   └── reports/           # Uploaded report files
└── public/
    ├── css/style.css       # Global design system
    └── pages/
        ├── login.html
        ├── register.html
        ├── forgot-password.html
        ├── reset-password.html
        ├── student-dashboard.html
        └── admin-dashboard.html
```

---

## 🔑 Features

### Authentication
- JWT-based secure login
- Bcrypt password hashing
- Forgot/reset password with token system
- Role-based access (student / admin)

### Student Dashboard
- **Overview** — live stats + recent tasks + weekly chart
- **Task Manager** — Excel-like table with checkbox, date filter, priority
- **Uploads** — drag & drop certificates/reports, version tracking
- **Notifications** — admin feedback with read/unread system
- **Analytics** — Chart.js bar, doughnut, and upload status charts
- **Profile** — internship details, password change, dark mode toggle

### Admin Dashboard
- **Overview** — global stats across all students
- **All Students** — searchable, paginated list with progress bars
- **Student Detail** — full view: tasks, uploads, remarks history
- **Review System** — approve/reject uploads with feedback (auto-notifies student)
- **Send Feedback** — write remarks to any student

---

## 🛠 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Request reset link |
| POST | `/api/auth/reset-password` | Reset with token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/update-profile` | Update profile/theme |
| PUT | `/api/auth/change-password` | Change password |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get tasks (with optional date filter) |
| POST | `/api/tasks` | Add task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/analytics/weekly` | Last 7-day chart data |

### Uploads
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/uploads` | Upload file (multipart) |
| GET | `/api/uploads` | Get uploads |
| DELETE | `/api/uploads/:id` | Delete upload |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/students` | List students (search, paginate) |
| GET | `/api/admin/student/:id` | Student full detail |
| PUT | `/api/admin/approve/:uploadId` | Approve/reject upload |
| GET | `/api/admin/stats` | Global stats |

### Remarks
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/remarks` | Send remark (admin) |
| GET | `/api/remarks` | Get remarks |
| PUT | `/api/remarks/read-all` | Mark all read |
| GET | `/api/remarks/unread-count` | Unread count |

---

## 🎨 Design System
- **Fonts:** Syne (headings) + DM Sans (body)
- **Colors:** Purple (#6c63ff) + Pink accent (#ff6584)
- **Dark/Light mode** toggle per user (saved in DB)
- **Fully responsive** with mobile sidebar toggle

---

## 📦 Dependencies
- `express` — web framework
- `mongoose` — MongoDB ODM
- `bcryptjs` — password hashing
- `jsonwebtoken` — JWT auth
- `multer` — file uploads
- `dotenv` — env variables
- `cors` — cross-origin support
- `nodemailer` — email (optional)
