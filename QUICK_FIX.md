# Quick Fix - Admin Login Network Error

## ✅ Current Status
- ✅ Backend server running on port 8070
- ✅ Frontend .env file configured correctly
- ✅ API URL: http://localhost:8070/api

## 🔧 Fix Steps

### Step 1: Frontend Dev Server Restart කරන්න

**Important**: Vite dev server restart කළ යුතුය .env file changes pick up කරන්නට.

1. Frontend dev server stop කරන්න (Ctrl+C)
2. Restart කරන්න:
   ```bash
   cd frontend
   npm run dev
   ```

### Step 2: Browser Cache Clear කරන්න

1. **Hard Refresh**: `Ctrl + Shift + R` හෝ `Ctrl + F5`
2. **Clear Cache**: 
   - Chrome: `Ctrl + Shift + Delete` → Clear browsing data
   - Firefox: `Ctrl + Shift + Delete` → Clear recent history

### Step 3: Browser Console Check කරන්න

1. `F12` press කරන්න
2. **Console** tab එකේ errors check කරන්න
3. **Network** tab එකේ:
   - `/api/auth/login` request check කරන්න
   - Status code බලන්න
   - Response බලන්න

### Step 4: Test Backend Directly

Browser එකේ යන්න:
```
http://localhost:8070/api/health
```

"Jayakody Property API is running" message එකක් පෙනිය යුතුය.

## 🔍 Common Issues

### Issue: Frontend dev server not running
**Solution**: 
```bash
cd frontend
npm run dev
```

### Issue: CORS Error in Console
**Solution**: Backend `.env` file check කරන්න:
```
CLIENT_URL=http://localhost:5173
```

Backend server restart කරන්න:
```bash
cd backend
npm start
```

### Issue: Still showing network error
**Solution**: 
1. Both servers stop කරන්න
2. Backend start කරන්න: `cd backend && npm start`
3. Frontend start කරන්න: `cd frontend && npm run dev`
4. Browser hard refresh: `Ctrl + Shift + R`

## ✅ Verification

Login successful වීමට පෙර verify කරන්න:
- ✅ Backend: http://localhost:8070/api/health
- ✅ Frontend: http://localhost:5173
- ✅ Both servers running
- ✅ Browser cache cleared




