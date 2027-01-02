# HasuMitra (ಹಸುಮಿತ್ರ) – Admin Dashboard

**Tagline:** Your trusted dairy farming companion.

Modern, responsive React + Vite Admin Frontend for managing **HasuMitra**, a bilingual (English & Kannada) dairy farming knowledge and management platform for Karnataka, India.

## Tech Stack
- **React 19 + Vite**
- **Tailwind CSS v4** (HasuMitra Forest Green `#155B35`, Fresh Green `#68A832`, Cream `#FFF8E8`, Golden Yellow `#F2C45B`)
- **React Router DOM** with protected routes
- **Axios** central API client with JWT bearer interceptor & 401 handler
- **React Hook Form** for form validation
- **Recharts** for dashboard & analytics charts
- **Lucide React** icons

## Folder Structure
```text
admin-frontend/
├── public/assets/           # HasuMitra SVG logo
├── src/
│   ├── components/
│   │   ├── common/          # Badge, Button, Modal, ConfirmDialog, EmptyState, PageHeader
│   │   ├── layout/          # AdminLayout, Collapsible Sidebar, Topbar
│   │   ├── forms/           # FormField, ImageUploadField
│   │   └── tables/          # Reusable DataTable & Pagination
│   ├── pages/
│   │   ├── auth/            # LoginPage & ForgotPasswordModal
│   │   ├── dashboard/       # 8 KPI cards, charts, pending queue, activity
│   │   ├── guides/          # Beginner Dairy Farming Guide CMS
│   │   ├── breeds/          # Cattle Breeds (Dairy, Dual-purpose, Draught)
│   │   ├── feeding/         # Feeding & Nutrition Guides
│   │   ├── healthcare/      # Healthcare + Veterinary Disclaimer
│   │   ├── shed-planner/    # Cow Shed Layout Templates
│   │   ├── calculator/      # Editable Calculator Default Assumptions
│   │   ├── schemes/         # Verified Government Schemes
│   │   ├── farmer-stories/  # Videos with Consent-Locked Approval
│   │   ├── surveys/         # Survey Records + CSV Export
│   │   ├── community/       # Q&A Moderation & Verified Answers
│   │   ├── users/           # User Management (Activate/Deactivate)
│   │   ├── admins/          # Admin RBAC (Super Admin, Content Manager, Moderator)
│   │   ├── settings/        # Website Settings & Maintenance Mode
│   │   └── reports/         # Reports & Analytics with Date Filters
│   ├── services/            # api.js, authService.js, crudService.js, mockApi.js, mockData.js
│   ├── hooks/               # useResource.js
│   ├── context/             # AuthContext, ToastContext, LanguageContext
│   ├── routes/              # ProtectedRoute, AppRoutes
│   ├── utils/               # csv.js, formatters.js, permissions.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── package.json
```

## Quick Start

```bash
cd admin-frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5174`.

## Backend API Integration
Configure `.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_API=false
VITE_USER_SITE_URL=http://localhost:5173
```

- When `VITE_USE_MOCK_API=true` (development preview), isolated sample data in `src/services/mockApi.js` is used so every screen works without a running backend.
- When `VITE_USE_MOCK_API=false` (production), all reads/writes go directly through the shared Node.js/Express REST API to PostgreSQL:
  - `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/forgot-password`
  - `GET /api/admin/dashboard`, `GET /api/admin/reports`
  - CRUD: `/api/guides`, `/api/breeds`, `/api/feeding`, `/api/healthcare`, `/api/sheds`, `/api/schemes`, `/api/farmer-stories`, `/api/surveys`, `/api/community`, `/api/users`, `/api/admins`
  - Singletons: `GET/PUT /api/calculator-defaults`, `GET/PUT /api/settings`

## Security Notes
- Do **not** store production admin credentials in frontend code.
- Enforce **RBAC permissions** (`Super Admin`, `Content Manager`, `Moderator`) on the Express backend—UI hiding is for convenience only.
- Obtain explicit farmer consent before publishing any video or identifiable survey.
