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

## 2. Web Platform (`web/`) — [READY]

```bash
cd web
npm run dev
```
- **Landing & Pricing:** `http://localhost:3000`
- **Public QR Menu Demo:** `http://localhost:3000/spice-crust/menu`
- **Owner Dashboard:** `http://localhost:3000/dashboard`
- **Super Admin Portal:** `http://localhost:3000/admin`

---

## 3. Desktop POS & KDS (`desktop_app/`) — [READY]

```bash
cd desktop_app
flutter pub get
flutter run -d linux   # or -d windows
```
- Log in as `cashier@spicecrust.com` (POS), `chef@spicecrust.com` (KDS), or `owner@spicecrust.com` (POS + KDS switcher) with password `Demo@123`.

---

## 4. Mobile Waiter & Rider App (`mobile_app/`) — [READY]

```bash
cd mobile_app
flutter pub get
flutter run
```
- On Android Emulator, it connects automatically to `http://10.0.2.2:4000/api`.
- On a physical phone over Wi-Fi, pass your PC's LAN IP:
  ```bash
  flutter run --dart-define=API_BASE_URL=http://<YOUR_PC_IP>:4000/api --dart-define=SOCKET_URL=http://<YOUR_PC_IP>:4000/realtime
  ```
- Log in as `waiter@spicecrust.com` or `rider@spicecrust.com` with password `Demo@123`.
