# Flood Rescue System — Node.js + MongoDB

A real-time emergency operations and disaster resource coordination platform.

## Project Structure

```
FloodRescueSystem/
├── backend/               # Express.js API server
│   ├── src/
│   │   ├── config/        # MongoDB connection
│   │   ├── middleware/    # JWT auth middleware
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # Route handlers (auth, admin, victim, donor, ngo)
│   │   ├── utils/         # JWT utils, email service
│   │   └── server.js      # App entry point
│   ├── .env.example
│   └── package.json
└── frontend/              # React + Vite (unchanged)
    ├── src/
    │   ├── context/       # AuthContext
    │   ├── pages/         # admin, auth, donor, ngo, victim
    │   ├── components/
    │   └── services/api.js
    └── package.json
```

## Tech Stack

| Layer    | Technologies |
|----------|--------------|
| Backend  | Node.js + Express |
| Database | MongoDB (Mongoose) |
| Auth     | JWT (jsonwebtoken) |
| Password | BCrypt (bcryptjs) |
| Email    | Nodemailer |
| Frontend | React + Vite + Leaflet |

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

## Backend Setup

```bash
cd backend
npm install

# Copy and fill in your environment variables
cp .env.example .env
# Edit .env with your MongoDB URI, mail credentials, etc.

npm run dev     # development (nodemon)
# or
npm start       # production
```

### Environment Variables (`.env`)

```env
MONGO_URI=mongodb://localhost:27017/flood_rescue
JWT_SECRET=yourSuperSecretKey32charsMin
JWT_EXPIRES_IN=86400000

MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your_app_password
MAIL_FROM=your@gmail.com

PORT=8080
```

> **Gmail tip**: Use an App Password (not your main password). Go to Google Account → Security → 2-Step Verification → App Passwords.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and calls the backend at `http://localhost:8080/api`.

## API Endpoints

### Auth (`/api/auth`)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/register` | Register a new user |
| POST | `/login` | Login, returns JWT |
| POST | `/send-otp?username=` | Send email verification OTP |
| POST | `/verify-otp?username=&otp=` | Verify email OTP |
| POST | `/send-reset-otp?username=` | Send password reset OTP |
| POST | `/reset-password` | Reset password with OTP |

### Admin (`/api/admin`) — Role: ADMIN
| Method | Path | Description |
|--------|------|-------------|
| GET | `/reports` | All flood reports |
| GET | `/heatmap` | Region severity heatmap |
| GET | `/ngo-requests` | All NGO requests |
| GET | `/donations` | All donations |

### Victim (`/api/victim`) — Role: VICTIM
| Method | Path | Description |
|--------|------|-------------|
| GET | `/heatmap` | Heatmap data |
| POST | `/create?victimId=` | Submit a flood report |
| GET | `/my-reports?victimId=` | My flood reports |

### Donor (`/api/donor`) — Role: DONOR
| Method | Path | Description |
|--------|------|-------------|
| GET | `/heatmap` | Heatmap data |
| GET | `/requests` | Open NGO requests |
| POST | `/donate/:ngoRequestId?donorId=` | Make a donation |
| GET | `/my-donations?donorId=` | My donations |

### NGO (`/api/ngo`) — Role: NGO
| Method | Path | Description |
|--------|------|-------------|
| GET | `/heatmap` | Heatmap data |
| POST | `/request?ngoId=` | Create resource request |
| GET | `/my-requests?ngoId=` | My requests |
| GET | `/available-donations?ngoId=` | Pending donations for my requests |
| POST | `/accept/:id?ngoId=` | Accept a donation |
| POST | `/delivered/:id?ngoId=` | Mark donation as delivered |

## MongoDB Collections

- `Users` — user accounts with roles (ADMIN, VICTIM, DONOR, NGO)
- `FloodReports` — flood reports with GeoJSON location
- `ResourceRequest` — NGO resource requests
- `Donations` — donation records
- `RegionSeverity` — aggregated severity per region (for heatmap)


