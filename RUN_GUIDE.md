# DineFlow SaaS — How to Run Guide

This document explains how to run each component of **DineFlow SaaS** locally.

---

## 0. Prerequisites
- **Node.js** (v20+ recommended; verified with v26.13.1)
- **PostgreSQL** (running locally on port `5432`, or update `DATABASE_URL` in `backend/.env`)
- **Flutter SDK** (for Phase 3 Desktop & Phase 4 Mobile)

---

## 1. Backend API & Real-Time Engine (`backend/`) — [READY]

1. **Navigate to the backend folder:**
   ```bash
   cd backend
   ```

2. **Check `.env` configuration:**
   Ensure `DATABASE_URL` in `backend/.env` points to your running PostgreSQL instance:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dineflow?schema=public"
   ```

3. **Run database migrations & seed demo data:**
   ```bash
   npx prisma migrate dev --name init
   npx prisma db seed
   ```

4. **Start the backend server (development mode):**
   ```bash
   npm run start:dev
   ```
   *(Or production build & start: `npm run build && npm run start:prod`)*

5. **Verify:**
   - **API Base URL:** `http://localhost:4000/api`
   - **Swagger Docs:** `http://localhost:4000/api/docs`
   - **Socket.io Namespace:** `http://localhost:4000/realtime`

### Seeded Demo Credentials
- **Super Admin:** `admin@dineflow.com` / `Admin@123`
- **Demo Restaurant:** `Spice & Crust` (slug: `spice-crust`)
  - **Owner:** `owner@spicecrust.com` / `Demo@123`
  - **Manager:** `manager@spicecrust.com` / `Demo@123`
  - **Cashier:** `cashier@spicecrust.com` / `Demo@123`
  - **Chef:** `chef@spicecrust.com` / `Demo@123`
  - **Waiter:** `waiter@spicecrust.com` / `Demo@123`
  - **Rider:** `rider@spicecrust.com` / `Demo@123`

---

## 2. Web Platform (`web/`) — [Phase 2: Not Built Yet]
Once Phase 2 is completed:
```bash
cd web
npm install
npm run dev
```
- **URL:** `http://localhost:3000`

---

## 3. Desktop POS & KDS (`desktop_app/`) — [Phase 3: Not Built Yet]
Once Phase 3 is completed:
```bash
cd desktop_app
flutter pub get
flutter run -d linux   # or -d windows
```

---

## 4. Mobile Waiter & Rider App (`mobile_app/`) — [Phase 4: Not Built Yet]
Once Phase 4 is completed:
```bash
cd mobile_app
flutter pub get
flutter run
```
