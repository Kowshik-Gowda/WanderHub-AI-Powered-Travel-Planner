# Port Configuration Guide

## Issue
If your backend server starts on a different port (e.g., 5002 instead of 5000), the frontend won't be able to connect to it because it's configured to use port 5000 by default.

## Solution

### Step 1: Check which port your backend is using
When you start the backend server, check the console output. It will show:
```
✅ Server running on http://localhost:5002
⚠️  Note: Port 5000 was in use, using port 5002 instead.
```

### Step 2: Configure the frontend to use the correct port

#### Option A: Using Environment Variable (Recommended)
1. Create a `.env` file in the `frontend` directory:
   ```bash
   cd frontend
   ```

2. Add the following line to `.env`:
   ```
   REACT_APP_API_URL=http://localhost:5002
   ```
   (Replace `5002` with the actual port your backend is using)

3. Restart your frontend development server:
   ```bash
   npm start
   ```

#### Option B: Update package.json proxy (Alternative)
If you prefer using the proxy feature, update the `proxy` field in `frontend/package.json`:
```json
"proxy": "http://localhost:5002"
```
(Replace `5002` with the actual port your backend is using)

### Step 3: Free up ports (Optional)
If you want to use the default ports:

1. **For backend (port 5000):**
   - Check what's using port 5000:
     ```bash
     # Windows PowerShell
     netstat -ano | findstr :5000
     ```
   - Kill the process if needed

2. **For frontend (port 3000):**
   - Check what's using port 3000:
     ```bash
     # Windows PowerShell
     netstat -ano | findstr :3000
     ```
   - Kill the process if needed

## Quick Fix Script

You can also create a `.env` file automatically by checking the backend port. The backend server will display a warning message with the correct port to use.

## Troubleshooting

- **Frontend can't connect to backend:** Make sure `REACT_APP_API_URL` in `.env` matches the port shown in backend console
- **Port already in use:** Either free up the port or use the environment variable to point to the alternative port
- **Changes not taking effect:** Restart both frontend and backend servers after making changes

