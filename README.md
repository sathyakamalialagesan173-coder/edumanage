# EduManage — College ERP Dashboard

A production-quality **Student Management Dashboard** built for Indian colleges. It looks and behaves like a real-world College ERP/Admin SaaS — with authentication, analytics, full CRUD across students, teachers, attendance, fees and departments, and a polished, responsive UI.

> Built with React + Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Recharts and React Hot Toast.

---

## Project Overview

EduManage is a complete frontend for a college administration system. It ships with a realistic in-memory mock backend (with simulated latency) so it runs with zero setup, and is architected so a real REST API can be dropped in by editing only the service files.

Designed for:

- Frontend developer assessments
- Internship evaluations
- Placement portfolios
- GitHub showcase projects
- Real-world SaaS dashboard demonstrations

---

## Features

### Authentication
- Professional split-screen login page
- Email + password validation with React Hook Form + Zod
- Loading state, error handling, toast notifications
- Protected routes with session persistence (localStorage)

### Dashboard Analytics
- Stat cards: Total Students, Total Teachers, Present Today, Absent Today, Total Fee Collection, Pending Fees
- **Overall Monthly Attendance** chart (Area chart)
- **Department-wise Monthly Attendance** comparison (multi-line chart with department toggle filters)
- Department-wise fee collection bar chart + summary list

### Student Management
- Search, department filter, pagination
- Add / Edit / Delete / View details
- Reusable table with avatars, attendance bars and fee badges
- Full student details page with editable Personal, Academic and Fee sections + attendance history

### Teacher Management
- Search, pagination
- Add / Edit / Delete
- Fields: Name, Email, Subject, Experience, Contact, Department

### Attendance Management
- Mark present / absent, toggle inline, update, delete
- Filters: search, department, year, date
- Summary cards: present, absent, attendance percentage (auto-recalculated)

### Fee Management
- Full CRUD with student linkage
- Filters: department, academic year, status, due date (overdue / upcoming)
- **Editable due dates** via date-picker modal (add / edit / remove)
- Indian currency (₹) formatting throughout
- Department-wise fee summary table (Collected | Pending)
- Status: Paid, Partially Paid, Pending, Overdue

### Department Management
- Default departments seeded (ECE, EEE, Mechanical, Civil, Biomedical, CSE, IT, AIDS, CSBS) — **not hardcoded**, fully CRUD-managed
- Add / Edit / Delete / Enable-Disable / Search
- Card-based layout with HOD, student/teacher counts and description

### Localization (India)
- Indian Rupees (₹) with Indian numbering system: ₹50,000 · ₹1,25,000 · ₹12,50,000
- Indian mobile number validation (10 digits, starts with 6/7/8/9)
- Realistic Indian names, departments and fee structures in mock data

---

## Tech Stack

| Concern | Library |
| --- | --- |
| UI framework | React 19 |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router DOM |
| Data fetching / cache | TanStack Query |
| Forms | React Hook Form |
| Validation | Zod + @hookform/resolvers |
| HTTP client | Axios (centralized instance with interceptors) |
| Notifications | React Hot Toast |
| Charts | Recharts |
| Icons | lucide-react + react-icons |

---

## Installation

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

The app runs entirely on a mock backend — no environment variables or database required.

### Demo Login

```
Email:    admin@edumanage.in
Password: admin123
```

(Any well-formed email + 6+ character password is also accepted for evaluation convenience.)

---

## Folder Structure

```
src/
├── assets/
│   ├── images/
│   ├── icons/
│   └── styles/
│
├── components/
│   ├── common/
│   │   ├── Button.jsx
│   │   ├── Loader.jsx
│   │   ├── Modal.jsx
│   │   ├── InputField.jsx
│   │   ├── EmptyState.jsx
│   │   ├── ErrorState.jsx
│   │   └── StatusBadge.jsx
│   │
│   ├── layout/
│   │   ├── Sidebar.jsx
│   │   └── Navbar.jsx
│   │
│   ├── forms/
│   │   ├── StudentForm.jsx
│   │   ├── TeacherForm.jsx
│   │   ├── FeeForm.jsx
│   │   └── DepartmentForm.jsx
│   │
│   └── table/
│       └── Table.jsx
│
├── pages/
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Students.jsx
│   ├── StudentDetails.jsx
│   ├── Teachers.jsx
│   ├── Attendance.jsx
│   ├── Fees.jsx
│   └── Departments.jsx
│
├── services/
│   ├── api.js              # centralized Axios instance + interceptors
│   ├── mockApi.js          # in-memory mock backend with latency
│   ├── studentService.js
│   ├── teacherService.js
│   ├── attendanceService.js
│   ├── feeService.js
│   └── departmentService.js
│
├── hooks/
│   ├── useFetch.js          # TanStack Query wrapper
│   └── usePagination.js
│
├── routes/
│   ├── AppRoutes.jsx
│   └── ProtectedRoute.jsx
│
├── context/
│   └── AuthContext.jsx
│
├── layouts/
│   └── DashboardLayout.jsx
│
├── utils/
│   ├── validation.js        # Zod schemas
│   ├── formatDate.js        # INR + date formatting
│   ├── constants.js
│   └── mockData.js          # seeded Indian college data
│
├── App.jsx
└── main.jsx
```

---

## Architecture Notes

- **Service layer pattern:** Each resource has a service file (`studentService.js`, etc.) that the UI calls. Today these call the in-memory `mockApi.js`; to go live, replace each helper body with an `api.get/post/put/delete` call — no component changes needed.
- **Centralized Axios instance** (`services/api.js`) with request interceptor (auth token) and response interceptor (error normalization) — ready for a real backend.
- **TanStack Query** handles loading, error, caching and refetch states across all reads; mutations invalidate the relevant query keys.
- **Reusable components:** `Table` (dynamic columns, pagination, loading/empty/error states), `Modal`, `InputField` (text/select/textarea/date), `Button`, `Loader`, `EmptyState`, `ErrorState`, `StatusBadge`.
- **Validation:** Zod schemas in `utils/validation.js` are shared between forms via `@hookform/resolvers`.

---

## Screenshots

> Add screenshots here after running the app. Suggested captures:
>
> - Login page
> - Dashboard analytics with charts
> - Students table with filters
> - Student details page
> - Attendance management
> - Fee management with department summary
> - Departments cards
> - Mobile responsive drawer

---

## Connecting a Real Backend

1. Set `VITE_API_BASE_URL` in a `.env` file (e.g. `VITE_API_BASE_URL=https://api.yourcollege.in`).
2. In each service file, replace the `mockApi.*` call with the matching `api` call, e.g.:

```js
// services/studentService.js
import api from './api';

export const studentService = {
  getAll: () => api.get('/students'),
  getById: (id) => api.get(`/students/${id}`),
  create: (payload) => api.post('/students', payload),
  update: (id, payload) => api.put(`/students/${id}`, payload),
  remove: (id) => api.delete(`/students/${id}`),
};
```

The Axios interceptors already attach the auth token and normalize errors.

---

## Future Improvements

- Real backend integration (Express/NestJS + PostgreSQL)
- Supabase auth + database persistence
- Role-based access control (Admin / HOD / Faculty)
- Bulk attendance import via CSV
- Fee receipts and PDF export
- Student and fee report downloads
- Dark mode
- Unit and integration tests (Vitest + Testing Library)
- Code-splitting / lazy-loaded routes for smaller bundles

---

## Git Commit Suggestions

```bash
# Initial scaffold
git commit -m "chore: scaffold Vite + React project with Tailwind"

# Foundation
git commit -m "feat(core): add axios instance, mock backend, services and TanStack Query setup"

# Auth
git commit -m "feat(auth): add login page with RHF+Zod validation and protected routes"

# Layout
git commit -m "feat(layout): add responsive sidebar, navbar and dashboard shell"

# Reusable components
git commit -m "feat(ui): add Button, Modal, InputField, Table, Loader, Empty/Error states"

# Modules
git commit -m "feat(students): add student CRUD, search, pagination and details page"
git commit -m "feat(teachers): add teacher management with CRUD"
git commit -m "feat(attendance): add attendance marking, filters and summary cards"
git commit -m "feat(fees): add fee management with editable due dates and dept summary"
git commit -m "feat(departments): add department CRUD with enable/disable"

# Analytics
git commit -m "feat(dashboard): add stat cards, monthly and department-wise attendance charts"

# Docs
git commit -m "docs: add README with setup, structure and architecture notes"
```

---

## License

MIT — free to use for evaluation, learning and portfolio purposes.
#live demo
https://edumanage-beryl.vercel.app/
