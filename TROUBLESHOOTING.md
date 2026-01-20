# Troubleshooting Guide - Admin Login Network Error

## Quick Fix Steps

### 1. Backend Server Start කරන්න
```bash
cd backend
npm start
```

Backend server running බව verify කරන්න:
- Browser එකේ යන්න: http://localhost:8070/api/health
- "Jayakody Property API is running" message එකක් පෙනිය යුතුය

### 2. Frontend Dev Server Start කරන්න
```bash
cd frontend
npm run dev
```

Frontend dev server usually port 5173 වල run වේ.

### 3. Browser Cache Clear කරන්න
- **Chrome/Edge**: Ctrl + Shift + Delete
- **Firefox**: Ctrl + Shift + Delete
- Hard refresh: Ctrl + F5

### 4. .env Files Check කරන්න

**Backend `.env` file** (`backend/.env`):
```
PORT=8070
CLIENT_URL=http://localhost:5173
```

**Frontend `.env` file** (`frontend/.env`):
```
VITE_API_URL=http://localhost:8070/api
```

### 5. Ports Check කරන්න

**Port 8070 (Backend)**:
```bash
netstat -ano | findstr :8070
```

**Port 5173 (Frontend)**:
```bash
netstat -ano | findstr :5173
```

### 6. MongoDB Running බව Check කරන්න
```bash
# MongoDB service check
sc query MongoDB
```

හෝ MongoDB Compass use කරන්න.

## Common Issues

### Issue 1: "Cannot connect to server"
**Solution**: Backend server start කරන්න
```bash
cd backend
npm start
```

### Issue 2: CORS Error
**Solution**: Backend `.env` file එකේ `CLIENT_URL` check කරන්න
```
CLIENT_URL=http://localhost:5173
```

### Issue 3: Port Already in Use
**Solution**: Port use කරන process kill කරන්න
```bash
# Find process
netstat -ano | findstr :8070

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Issue 4: Frontend .env File Missing
**Solution**: `.env` file create කරන්න
```bash
cd frontend
copy env.example .env
```

## Testing Steps

1. **Backend Health Check**:
   ```
   http://localhost:8070/api/health
   ```

2. **Test Login API**:
   ```bash
   curl -X POST http://localhost:8070/api/auth/login \
     -H "Content-Type: application/json" \
     -d "{\"email\":\"admin@jayakody.lk\",\"password\":\"Admin@123\"}"
   ```

3. **Browser Console Check**:
   - F12 press කරන්න
   - Console tab එක check කරන්න
   - Network tab එකේ requests check කරන්න

## Still Not Working?

1. **Both servers restart කරන්න**:
   - Backend: Stop and start again
   - Frontend: Stop and start again

2. **Node modules reinstall**:
   ```bash
   cd backend
   npm install
   
   cd ../frontend
   npm install
   ```

3. **Check firewall/antivirus**: Ports block කර ඇතිදැයි check කරන්න

4. **Different browser try කරන්න**: Chrome, Firefox, Edge




