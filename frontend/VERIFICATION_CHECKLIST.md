# ✅ Integration Verification Checklist

## Pre-Start Checklist

### Environment Setup
- [ ] PHP 8.0+ installed
- [ ] Node.js 18+ installed
- [ ] MySQL/MariaDB running
- [ ] Composer installed
- [ ] npm or bun installed

### Project Setup
- [ ] Clone/setup project in `c:\xampp\htdocs\sistemantrian`
- [ ] Backend dependencies installed (`composer install`)
- [ ] Frontend dependencies installed (`npm install` or `bun install`)
- [ ] `.env` file created in backend with DB config
- [ ] Database created (`systemantrian` or your choice)

---

## Backend Setup Verification

### Configuration
- [ ] `backend/.env` has correct DB settings
- [ ] `DB_HOST=127.0.0.1` or `localhost`
- [ ] `DB_PORT=3306`
- [ ] `DB_DATABASE=sistemantrian`
- [ ] `DB_USERNAME=root`
- [ ] `DB_PASSWORD` (or empty if none)

### Database
- [ ] Run `php artisan migrate` - all migrations pass
- [ ] Check tables in MySQL:
  - [ ] users table exists
  - [ ] tenants table exists
  - [ ] services table exists
  - [ ] counters table exists
  - [ ] queues table exists

### Files Created/Modified
- [ ] ✅ `backend/config/cors.php` exists
- [ ] ✅ `backend/routes/api.php` updated with all routes
- [ ] ✅ `backend/bootstrap/app.php` has CORS middleware
- [ ] ✅ `backend/app/Http/Controllers/QueueController.php` updated
- [ ] ✅ `backend/app/Http/Controllers/ServiceController.php` updated
- [ ] ✅ `backend/app/Http/Controllers/CounterController.php` updated
- [ ] ✅ `backend/app/Http/Controllers/TenantController.php` updated

### Server Start
- [ ] Run `php artisan serve` in `backend` folder
- [ ] Server runs on `http://127.0.0.1:8000`
- [ ] No errors in console output

---

## Frontend Setup Verification

### Files Created/Modified
- [ ] ✅ `src/hooks/use-queues.ts` exists
- [ ] ✅ `src/hooks/use-services.ts` exists
- [ ] ✅ `src/hooks/use-counters.ts` exists
- [ ] ✅ `src/hooks/use-tenants.ts` exists
- [ ] ✅ `src/lib/api-testing-utils.ts` exists
- [ ] ✅ `src/main.tsx` imports testing utils
- [ ] ✅ `src/pages/LoketPanggilanAPI.tsx` exists (example)
- [ ] ✅ `src/pages/admin/AdminDashboardExample.tsx` exists (example)

### Server Start
- [ ] Run `npm run dev` in root folder
- [ ] Server runs on `http://localhost:5173`
- [ ] No build errors
- [ ] Frontend loads in browser

---

## API Connection Verification

### Test Login Endpoint
```bash
# In terminal or Postman
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password"}'
```
- [ ] Response contains `token` field
- [ ] Response contains `user` object
- [ ] HTTP status is 200

### Test Protected Route
```bash
# Replace TOKEN with actual token from login
curl -X GET http://localhost:8000/api/me \
  -H "Authorization: Bearer TOKEN"
```
- [ ] Response shows user data
- [ ] HTTP status is 200

### Test Services Endpoint
```bash
curl -X GET http://localhost:8000/api/services
```
- [ ] Response is JSON array
- [ ] Status 200 or 401 (if auth required)

---

## Frontend Browser Verification

### Browser Console Testing
1. Open `http://localhost:5173` in browser
2. Open DevTools (F12)
3. Go to Console tab
4. Test each command:

```javascript
// Test 1: Login
await window.api.login('admin@example.com', 'password')
// Expected: Should log token and user data
// [ ] ✅ Works

// Test 2: Get Current User
await window.api.getMe()
// Expected: Should return current user object
// [ ] ✅ Works

// Test 3: Get Services
await window.api.getServices()
// Expected: Should return array of services
// [ ] ✅ Works

// Test 4: Get Counters
await window.api.getCounters()
// Expected: Should return array of counters
// [ ] ✅ Works

// Test 5: Get Queues
await window.api.getQueues()
// Expected: Should return array of queues
// [ ] ✅ Works

// Test 6: Get Token
window.api.getToken()
// Expected: Should show token in console
// [ ] ✅ Works

// Test 7: Check localStorage
window.api.logStorageInfo()
// Expected: Should show token exists
// [ ] ✅ Works
```

### Network Tab Verification
1. Open DevTools Network tab
2. Perform login action
3. Check request to `/api/login`:
   - [ ] Request method is POST
   - [ ] Request has correct headers
   - [ ] Response status is 200
   - [ ] Response body contains token
4. Check request to `/api/me`:
   - [ ] Request has Authorization header
   - [ ] Header format: `Bearer TOKEN`
   - [ ] Response status is 200

### LocalStorage Verification
1. Open DevTools → Application → LocalStorage
2. Click `http://localhost:5173`
3. Check for `token` key:
   - [ ] Key exists
   - [ ] Value is a long string (JWT token)
   - [ ] Value persists across page reloads

---

## CORS Verification

### CORS Headers Check
1. Open DevTools Network tab
2. Make request to backend
3. Check Response Headers:
   - [ ] `Access-Control-Allow-Origin: http://localhost:5173` (or your frontend URL)
   - [ ] `Access-Control-Allow-Credentials: true`
   - [ ] No CORS error in console

### No CORS Errors
1. Open DevTools Console
2. Look for errors containing "CORS"
3. Should see no errors like:
   - [ ] ❌ "No 'Access-Control-Allow-Origin' header"
   - [ ] ❌ "The value of the 'Access-Control-Allow-Credentials' header"

---

## Data Flow Verification

### Create Queue Flow
1. Test in console:
```javascript
await window.api.createQueue(1, 'your-tenant-id')
```
2. Expected behavior:
   - [ ] API returns queue object
   - [ ] Queue has `number` property (e.g., "A001")
   - [ ] Queue has `status: "waiting"`
   - [ ] Queue is visible in MySQL queues table

### Call Queue Flow
1. Get a queue ID from previous test
2. Test in console:
```javascript
await window.api.callQueue(1, 1)  // queue_id, counter_id
```
3. Expected behavior:
   - [ ] API returns updated queue
   - [ ] Status changed to "called"
   - [ ] Database reflects the change

### Complete Queue Flow
1. Get the called queue ID
2. Test in console:
```javascript
await window.api.completeQueue(1)
```
3. Expected behavior:
   - [ ] API returns updated queue
   - [ ] Status changed to "completed"
   - [ ] Database reflects the change

---

## Hook Usage Verification

### Test useQueues Hook
```typescript
import { useQueues } from '@/hooks/use-queues';

const { queues, createQueue, isLoading } = useQueues();

useEffect(() => {
  // Should work without errors
  fetchQueues();
}, []);
```
- [ ] Hook imports without error
- [ ] Hook methods accessible
- [ ] State management works

### Test useServices Hook
```typescript
import { useServices } from '@/hooks/use-services';

const { services, fetchServices } = useServices();
```
- [ ] Hook imports without error
- [ ] Can fetch services
- [ ] State updates correctly

### Test useCounters Hook
```typescript
import { useCounters } from '@/hooks/use-counters';

const { counters, fetchCounters } = useCounters();
```
- [ ] Hook imports without error
- [ ] Can fetch counters
- [ ] Can update counter status

### Test useTenants Hook
```typescript
import { useTenants } from '@/hooks/use-tenants';

const { tenants, fetchTenants } = useTenants();
```
- [ ] Hook imports without error
- [ ] Can fetch tenants
- [ ] Can create tenant

---

## Error Handling Verification

### Network Error Handling
- [ ] When backend is down, hooks show error state
- [ ] Error messages are user-friendly
- [ ] App doesn't crash on network error

### Validation Error Handling
- [ ] Send invalid data to API
- [ ] Should get validation error response
- [ ] Hook captures error in error state

### Authentication Error Handling
- [ ] Send request with expired token
- [ ] Should get 401 error
- [ ] Consider auto-logout flow

---

## Documentation Verification

- [ ] ✅ `QUICK_SUMMARY.md` exists and readable
- [ ] ✅ `INTEGRATION_GUIDE.md` exists and complete
- [ ] ✅ `SETUP_AND_TEST.md` exists with instructions
- [ ] ✅ `ARCHITECTURE.md` exists with diagrams
- [ ] ✅ `README_INTEGRATION.md` exists
- [ ] ✅ `FILES_MODIFIED.md` exists with list
- [ ] All examples are clear and runnable

---

## Final Checks

### Code Quality
- [ ] No TypeScript errors in console
- [ ] No lint warnings in frontend
- [ ] No PHP errors in backend
- [ ] All imports resolved correctly

### Performance
- [ ] API calls complete in <1 second (normal)
- [ ] No console warnings about performance
- [ ] No memory leaks visible

### Security
- [ ] Tokens are not visible in console logs
- [ ] Tokens are only stored in localStorage
- [ ] Passwords never logged
- [ ] Authorization checks working

### Functionality
- [ ] Create operations work
- [ ] Read operations work
- [ ] Update operations work
- [ ] Delete operations work
- [ ] Special methods work (call, complete, skip)

---

## Sign-Off

When all checkboxes are marked ✅:

1. **Date Verified**: ________________
2. **Verified By**: ________________
3. **Status**: ✅ **READY FOR PRODUCTION DEVELOPMENT**

---

## Troubleshooting Quick Reference

| Issue | Check |
|-------|-------|
| CORS Error | `backend/config/cors.php` - frontend URL included? |
| 401 Unauthorized | Token in localStorage? Token valid? |
| API 404 | Routes in `backend/routes/api.php`? Controller exists? |
| Connection Refused | Backend running on 8000? Frontend on 5173? |
| Hook Not Working | Import correct? Hook called inside component? |
| Token Not Injecting | Check `src/lib/api.ts` interceptor |
| Database Error | Migrations run? DB name correct? |
| JS Errors | Check browser console and backend logs |

---

**Integration Status: COMPLETE ✅**
**Ready for: Development & Testing**
**Date: February 9, 2026**
