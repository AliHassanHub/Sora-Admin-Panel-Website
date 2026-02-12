
# Sora Admin Panel

A professional, modern, and responsive admin dashboard for a high-performance video generation service. Designed with a dark SaaS aesthetic for system administrators.

This project provides a comprehensive admin panel for managing the Sora Admin Panel, a cutting-edge AI-powered video generation system. It includes features for user management, video asset oversight, payment processing, analytics, and system health monitoring.

## 🚀 Getting Started

### Prerequisites
- Node.js 18 or later
- npm or pnpm

### Installation
1. Clone or extract the project.
2. Run `npm install` to install dependencies.

### Development
Run `npm run dev` (or start via your development server) to view the project locally. 

### Building for Production
Run `npm run build` to create a production-ready bundle.

## 📂 Project Structure
- `app/`: Logical page organization (mimicked in SPA routes).
- `components/`: Reusable UI primitives and layout structures.
- `data/`: `sample-data.ts` contains all mock arrays for Videos, Users, and Payments.
- `pages/`: Actual view components used by the React router.
- `types.ts`: TypeScript interfaces for the data models.

## 🛠 Wiring up a Backend
To connect this frontend to a real API:
1. **Data Fetching:** Replace the static imports from `sample-data.ts` with `useEffect` hooks and `fetch` calls to your API endpoints (e.g., `GET /api/v1/videos`).
2. **Authentication:** Update `Login.tsx` to call your auth endpoint (e.g., `POST /api/auth/login`) and store a real JWT instead of a boolean flag.
3. **Actions:** Update `handleDelete`, `toggleStatus`, and the `Settings` form save logic to make `DELETE` and `PATCH/POST` requests respectively.
4. **State Management:** For larger production apps, consider adding TanStack Query (React Query) for efficient caching and synchronization with the server.

## ✅ Acceptance Checklist
- [x] Admin login (UI-only) with validation.
- [x] Dashboard with 4 stat cards and Recharts integration.
- [x] Videos page with status filters and search.
- [x] Video detail modal and deletion confirmation.
- [x] Users page with block/unblock toggles and sorting.
- [x] Payments page with date and status filters.
- [x] Settings page with persistence to `localStorage`.
- [x] Mobile-responsive sidebar and tables.
- [x] Accessible controls (aria-labels and roles).
- [x] No "AI" branding or mentions as per client requirement.

## 🎨 Visual Tone
- **Primary Color:** Cyan (#06c4f9)
- **Background:** Deep Navy (#0F172A)
- **Cards:** Dark Navy (#111827)
- **Typography:** Inter (Google Fonts)
