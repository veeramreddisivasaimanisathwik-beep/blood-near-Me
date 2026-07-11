# Blood Near Me — Real-Time Blood Donor Matching Platform

"Right blood. Right place. Right time."

Blood Near Me is a real-time full-stack web application designed to connect patients and hospitals with compatible, available, and eligible blood donors nearby.

---

## Core MVP Features

1. **Real-Time Matching & Alerts**: Leverages WebSockets (Socket.io) to push instant emergency alerts to matching donors.
2. **Proximity Querying**: Uses the Haversine formula to search compatible donors inside an expanding radius (10km -> 25km -> 50km).
3. **Blood Compatibility Engine**: Implements the standard donor-recipient compatibility matrix (e.g. O- is the universal donor, AB+ is the universal recipient).
4. **Donor Eligibility Tracker**: Auto-calculates donor eligibility using gender-based donation frequency rules (90 days for men, 120 days for women).
5. **Interactive Proximity Maps**: Integrates Leaflet.js and OpenStreetMap (100% free, no API keys) to visually track responders on the map.
6. **Privacy Enforcement**: Donor coordinates and phone numbers are hidden until they explicitly accept an emergency request.
7. **Role-Based Portals**: Custom dashboards for patients/requesters, donors, and hospital administrators.

---

## Technology Stack

- **Frontend**: React (Vite) + Tailwind CSS + Leaflet.js
- **Backend**: Node.js + Express.js + Socket.io
- **Database**: SQLite (via Prisma ORM) — provides zero-setup local storage that can be easily scaled to PostgreSQL in production.

---

## Local Setup & Quickstart

Follow these steps to run the application locally:

### 1. Install Dependencies
Run the installation script in the root directory:
```bash
npm run install:all
```
*Alternatively, run `npm install` inside both the `backend/` and `frontend/` folders.*

### 2. Database Migration & Generating Client
Generate the SQLite database and generate the Prisma Client by running this inside the `backend/` directory:
```bash
cd backend
npx prisma migrate dev --name init
```

### 3. Seed Mock Donor Data
Populate the database with a hospital, a requester, and 13 donors scattered across different coordinates in New York City (for distance matching testing):
```bash
npm run seed
```

### 4. Start the Application
Open two terminal windows/tabs:

*   **Terminal 1 (Backend Server)**:
    ```bash
    npm run dev:backend
    ```
    *Starts the Express server on port `5000` with hot-reloading.*

*   **Terminal 2 (Frontend Client)**:
    ```bash
    npm run dev:frontend
    ```
    *Starts the Vite React dev server on port `5173`.*

Open your browser and navigate to `http://localhost:5173`.

---

## Demo Credentials & Presentation Walkthrough

Use these pre-configured accounts to demo the platform:

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Donor (O-)** | `sarah@donor.org` | `password123` | Eligible & available donor, 0.6km from Times Square |
| **Donor (A+)** | `michael@donor.org` | `password123` | Eligible & available donor, 1.1km from Times Square |
| **Donor (O-)** | `toby@donor.org` | `password123` | Eligible & available donor, 22.2km from Times Square |
| **Requester** | `john@example.com` | `password123` | Emergency requester |
| **Hospital** | `hospital@stjude.org` | `password123` | Hospital coordinator profile |

### Presentation Flow:
1. **Open two browser windows** (one in incognito):
   - Login to Window 1 as a **Donor**: `sarah@donor.org` (O- group, available).
   - Login to Window 2 as a **Requester**: `john@example.com`.
2. **File a Request**:
   - In the Requester window, click **Request Blood**.
   - Input patient details, choose blood group `O-`, set hospital location coordinates to Times Square (`40.7580`, `-73.9855`), select `CRITICAL` urgency, and submit.
3. **Observe WebSockets Alert**:
   - On submission, an instant alert sound will play and a red emergency modal will appear on the **Donor** (Sarah Connor's) dashboard in real-time.
4. **Coordinate the Response**:
   - Tapping **I Can Donate** on the Donor dashboard instantly notifies the Requester dashboard.
   - The Requester's live tracking map will display Sarah's green location pin, calculate her distance, and reveal her phone number for instant communication.
5. **Mark Fulfilled**:
   - Once coordinated, mark the request as **Fulfilled** from either the Requester panel or the Hospital portal to close the emergency tracker.
