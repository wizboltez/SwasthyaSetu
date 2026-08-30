# Maternalink - Complete Setup & Run Guide

Follow these instructions to set up and run the **Maternalink** application (both backend and frontend) on any machine.

## 1. Prerequisites

Before you begin, ensure you have the following installed on your system:
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **Git**
- **Expo Go** application installed on your mobile device (iOS/Android) for testing.

---

## 2. Clone the Repository

First, clone the source code to your local machine:
```bash
git clone <your-repository-url>
cd Maternalink
```
*(If you already have the code extracted from a zip file, simply open the `Maternalink` folder in your terminal).*

---

## 3. Backend Setup

The backend is built with Node.js, Express, TypeScript, and MongoDB. It features a built-in **in-memory MongoDB fallback**, so you don't even need to install MongoDB locally to test the app!

1. **Navigate to the backend directory**:
   ```bash
   cd backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables** (Optional but recommended):
   Create a `.env` file in the `backend/` directory:
   ```env
   PORT=5000
   SOCKET_PORT=5001
   JWT_SECRET=supersecretjwtkey_12345
   # If you want to use a real database, uncomment and set the line below:
   # MONGO_URI=mongodb://127.0.0.1:27017/maternalink
   ```

4. **Start the backend server**:
   ```bash
   npm run dev
   ```
   *You should see logs indicating the server is running on port 5000 and the Socket.IO server is initialized. If local MongoDB fails, it will automatically launch the in-memory fallback database.*

---

## 4. Frontend Setup

The frontend is a React Native application built with **Expo (SDK 54)**.

1. **Open a new terminal window** (keep the backend running in the first one).

2. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Configure Environment Variables**:
   Create a `.env` file in the `frontend/` directory. **You MUST replace `<YOUR_IP_ADDRESS>` with your computer's actual local IPv4 address** (e.g., `192.168.1.100` or `10.x.x.x`). Do not use `localhost` if you are testing on a physical phone.
   ```env
   EXPO_PUBLIC_API_URL=http://<YOUR_IP_ADDRESS>:5000/api
   EXPO_PUBLIC_SOCKET_URL=http://<YOUR_IP_ADDRESS>:5001
   ```
   *To find your IP address: Run `ipconfig` (Windows) or `ifconfig` / `ip a` (Mac/Linux).*

5. **Start the Expo Development Server**:
   To test with **Expo Go**, run:
   ```bash
   REACT_NATIVE_PACKAGER_HOSTNAME=10.129.230.84 npx expo start --lan -c
   ```
   To test with the **Custom Development Build (APK)** for Bluetooth features, run:
   ```bash
   REACT_NATIVE_PACKAGER_HOSTNAME=10.129.230.84 npx expo start --lan -c --scheme maternalink
   ```

---

## 5. Running the App on Your Phone

### Option A: Using Expo Go (No Bluetooth)
1. Ensure your mobile phone and your computer are connected to the **same Wi-Fi network**.
2. Run the Expo Go start command (Step 5 above).
3. Open the **Expo Go** app on your phone.
4. Scan the QR code displayed in the terminal.

### Option B: Using the Custom Development Build (For Bluetooth compatibility)
1. Install the built APK on your phone (`releases/apk/maternalink-bluetooth-test.apk`).
2. Run the Custom Development Build start command (Step 5 above).
3. Open the installed **Maternalink Development Build** app on your phone.
4. Tap the **"Scan QR Code"** button inside the Maternalink app.
5. Scan the QR code displayed in your terminal.

---

## 6. Troubleshooting

- **Network Errors (Axios/API)**: Double-check that the IP address in `frontend/.env` and `frontend/src/core/config/api.ts` is correct and matches your computer's IP. Ensure your firewall is not blocking ports 5000, 5001, or 8081.
- **Android SDK Path / adb Error (`spawn adb ENOENT`)**:
  If Expo complains about not finding the Android SDK or `adb`, set your environment variables before running start:
  ```bash
  export ANDROID_HOME=/home/pranav/Android/Sdk
  export PATH=$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools:$PATH
  ```
- **Clear Expo Cache**: If the app fails to start or shows weird caching errors, stop the frontend server (`Ctrl+C`) and run:
  ```bash
  REACT_NATIVE_PACKAGER_HOSTNAME=10.129.230.84 npx expo start --lan -c --scheme maternalink
  ```
- **Port In Use (EADDRINUSE)**: If port 5000 or 8081 is already in use, find and kill the process:
  - Mac/Linux: `fuser -k 5000/tcp 8081/tcp`
  - Windows: Find the PID using `netstat -ano | findstr :5000` and kill it using `taskkill /PID <PID> /F`.
