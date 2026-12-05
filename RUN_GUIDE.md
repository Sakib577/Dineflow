# DineFlow — How to Run Guide

This document explains how to run every component of **DineFlow** locally.

---

## 0. Prerequisites
- **Node.js** (v20+ recommended; verified with v26.13.1)
- **PostgreSQL** (Neon cloud PostgreSQL or local instance)
- **Flutter SDK** (verified with 3.47.7)

---

## 1. Backend API & Real-Time Engine (`backend/`) — [READY]

```bash
cd backend
npx prisma migrate dev --name init   # first time only
npx prisma db seed                   # first time only
npm run start:dev
```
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

## 2. Web Platform (`web/`) — [LIVE ON VERCEL]

- **Live Landing:** `https://dineflow-bay-psi.vercel.app`
- **Public QR Menu Demo:** `https://dineflow-bay-psi.vercel.app/spice-crust/menu`
- **Login:** `https://dineflow-bay-psi.vercel.app/login`
- **Local dev:** `cd web && npm run dev`

---

## 3. Desktop POS & KDS (`desktop_app/`) — [READY]

```bash
cd desktop_app
flutter pub get
flutter run -d linux   # or -d windows
```
- Connects by default to live Render server (`https://dineflow-i16d.onrender.com/api`). Override for local backend with `--dart-define=API_BASE_URL=http://localhost:4000/api --dart-define=SOCKET_URL=http://localhost:4000/realtime`.
- Log in as `cashier@spicecrust.com` (POS), `chef@spicecrust.com` (KDS), or `owner@spicecrust.com` (POS + KDS switcher) with password `Demo@123`.

---

## 4. Mobile Waiter & Rider App (`mobile_app/`) — [READY]

```bash
cd mobile_app
flutter pub get
flutter run
```
- Connects by default to live Render server (`https://dineflow-i16d.onrender.com/api`).
- Release APK path: `mobile_app/build/app/outputs/flutter-apk/app-release.apk` (built via `flutter build apk --release`).
- Log in as `waiter@spicecrust.com` or `rider@spicecrust.com` with password `Demo@123`.
