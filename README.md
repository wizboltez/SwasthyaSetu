# 🩺 SwasthyaSetu — Smart Maternal Health Belt

> **Bridging the gap between expectant mothers and smart healthcare.**

SwasthyaSetu (स्वास्थ्यसेतु) is an IoT-powered smart maternal belt system that combines real-time health monitoring with personalized pregnancy guidance. The platform connects wearable Bluetooth-enabled sensors to a mobile app, providing continuous vitals tracking, weekly wellness recommendations, and timely medical alerts.

---

## 🌟 Key Features

| Feature | Description |
|---------|-------------|
| 📡 **Bluetooth Vital Monitoring** | Real-time heart rate, SpO₂, temperature, and contraction tracking via BLE-connected smart belt |
| 📊 **Live Dashboard** | Visualize maternal and fetal vitals with dynamic charts and gauges |
| 📋 **Weekly Pregnancy Guidance** | Rule-based, medically researched recommendations by pregnancy week |
| 🔔 **Smart Alerts** | Automated notifications for abnormal vitals or upcoming checkups |
| 👩‍⚕️ **Doctor Visit Scheduler** | Trimester-aware appointment and test reminders |
| 🔐 **Secure Authentication** | JWT-based login with encrypted data transmission |

---

## 🏗️ Architecture

```
┌─────────────────────┐     BLE      ┌──────────────────┐
│   Smart Maternal     │◄────────────►│   Mobile App     │
│   Belt (Sensors)     │              │   (React Native) │
└─────────────────────┘              └────────┬─────────┘
                                              │ REST API
                                              ▼
                                     ┌──────────────────┐
                                     │   Express.js     │
                                     │   Backend        │
                                     └────────┬─────────┘
                                              │
                                              ▼
                                     ┌──────────────────┐
                                     │   MongoDB Atlas  │
                                     │   Database       │
                                     └──────────────────┘
```

---

## 📂 Project Structure

```
SwasthyaSetu/
├── backend/              # Express.js REST API server
│   ├── src/
│   │   ├── config/       # Database & environment configuration
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/    # Auth & validation middleware
│   │   ├── models/       # Mongoose schemas (User, Profile, Rules)
│   │   ├── routes/       # API route definitions
│   │   └── seeds/        # Database seeding scripts
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/             # React Native (Expo) mobile app
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── core/         # Config, API, navigation
│   │   ├── screens/      # App screens (Splash, Auth, Dashboard, etc.)
│   │   └── services/     # Bluetooth & API service layers
│   ├── android/          # Native Android configuration
│   ├── ios/              # Native iOS configuration
│   ├── App.tsx           # App entry point
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- **MongoDB Atlas** account (or local MongoDB instance)
- **Expo Go** app on your Android/iOS device
- **Android Studio** (for emulator testing, optional)

### 1. Clone the Repository

```bash
git clone https://github.com/wizboltez/SwasthyaSetu.git
cd SwasthyaSetu
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/swasthyasetu
JWT_SECRET=your_jwt_secret_key_here
NODE_ENV=development
```

Seed the guidance rules database:

```bash
npm run seed
```

Start the development server:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Configure your local network IP in `src/core/config/api.ts`:

```typescript
export const API_HOST = 'http://<YOUR_PC_IP>:5000';
```

> 💡 Run `ip addr` (Linux) / `ipconfig` (Windows) to find your IP. Both devices must be on the same network.

Start Metro Bundler:

```bash
npx expo start --clear
```

Scan the QR code with **Expo Go** on your phone.

---

## 🔗 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate & get JWT token |
| `POST` | `/api/profile` | Create pregnancy profile |
| `PUT` | `/api/profile/:id` | Update pregnancy metrics |
| `GET` | `/api/guidance/:userId` | Get week-specific guidance rules |

---

## 🧪 Testing

```bash
cd backend
npm run test
```

Runs the Jest test suite covering trimester calculations, profile generation, and rule-matching queries.

---

## 🔧 Troubleshooting

### Network Error — "Unable to sign in"
- Ensure both phone and PC are on the **same Wi-Fi network**
- Try connecting your PC to your phone's **mobile hotspot**
- Allow inbound TCP on port `5000` in your firewall

### Android USB Debugging
```bash
adb reverse tcp:5000 tcp:5000
```
Then set `API_HOST` to `http://localhost:5000` in `api.ts`.

---

## 🌿 Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Stable release — README & project documentation |
| `feature/bluetooth-working` | Active development — Bluetooth BLE integration & vitals monitoring |

---

## 👥 Team

**SwasthyaSetu** is developed as part of a maternal healthcare innovation initiative.

---

## 📄 License

This project is for educational and research purposes.

---

<p align="center">
  <b>SwasthyaSetu</b> — स्वास्थ्यसेतु — <i>A bridge to healthier pregnancies</i> 🌸
</p>
