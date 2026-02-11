# Setup dan Testing Guide

## Prerequisites Checklist

- [x] PHP 8.0+ dan Laravel 11+
- [x] Node.js 18+ dan npm/bun
- [x] XAMPP atau sejenisnya (MySQL running)
- [x] Git

## Step-by-Step Setup

### 1. Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Setup .env
cp .env.example .env
php artisan key:generate

# Database setup
php artisan migrate
# Jika ada seeding
php artisan db:seed
```

**Important**: Pastikan database diatur di `.env`:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=sistemantrian
DB_USERNAME=root
DB_PASSWORD=
```

### 2. Frontend Setup

```bash
# Install dependencies
npm install
# atau jika menggunakan bun
bun install

# Pastikan vite.config.ts sudah benar
# Server berjalan di port 5173
```

### 3. Start Development

**Terminal 1 - Backend (Laravel)**:
```bash
cd backend
php artisan serve
# Output: Laravel development server started: http://127.0.0.1:8000
```

**Terminal 2 - Frontend (React)**:
```bash
npm run dev
# atau
bun run dev
# Output: VITE v5.0.0  ready in XXX ms
#         Local:   http://localhost:5173/
```

---

## Testing API Connection

### Test 1: Login API
```bash
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password"
  }'

# Expected Response:
# {
#   "token": "xxxxxxxxxxxxx",
#   "user": {
#     "id": 1,
#     "name": "Admin",
#     "email": "admin@example.com",
#     "role": "super_admin"
#   }
# }
```

### Test 2: Get Current User
```bash
curl -X GET http://localhost:8000/api/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test 3: Get Services
```bash
curl -X GET http://localhost:8000/api/services \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Test 4: Create Queue (Public)
```bash
curl -X POST http://localhost:8000/api/queues \
  -H "Content-Type: application/json" \
  -d '{
    "service_id": 1,
    "tenant_id": "1"
  }'

# Expected Response:
# {
#   "id": 1,
#   "tenant_id": "1",
#   "service_id": 1,
#   "number": "A001",
#   "status": "waiting",
#   "created_at": "2024-02-09T10:00:00.000000Z",
#   "updated_at": "2024-02-09T10:00:00.000000Z"
# }
```

---

## Testing di Frontend (Browser)

### 1. Check Network Requests

1. Buka DevTools (F12)
2. Pergi ke tab "Network"
3. Login di aplikasi
4. Lihat request ke `http://localhost:8000/api/login`
5. Pastikan response status adalah 200 OK
6. Cek localStorage - token harus tersimpan

### 2. Check Console Errors

1. Buka DevTools
2. Pergi ke tab "Console"
3. Tidak ada error yang berwarna merah
4. Lihat log dari aplikasi

### 3. Test Each Feature

#### Feature 1: Login
- [ ] Buka halaman login
- [ ] Masukkan email dan password
- [ ] Klik login
- [ ] Lihat token di localStorage
- [ ] Redirect ke dashboard

#### Feature 2: View Services
- [ ] Di dashboard, load services
- [ ] Services dari database muncul di dropdown
- [ ] Dapat memilih service

#### Feature 3: Create Queue
- [ ] Pilih service
- [ ] Klik "Ambil Nomor"
- [ ] Nomor antrian muncul (A001, A002, dst)
- [ ] Nomor tersimpan di database

#### Feature 4: Call Queue (Operator)
- [ ] Login sebagai operator
- [ ] Lihat antrian yang waiting
- [ ] Klik "Panggil" untuk queue tertentu
- [ ] Status berubah menjadi "called"
- [ ] Nomor muncul di display

---

## Troubleshooting

### Issue 1: CORS Error
```
Access to XMLHttpRequest at 'http://localhost:8000/api/...' 
from origin 'http://localhost:5173' has been blocked by CORS policy
```

**Solution**:
- Check `backend/config/cors.php`
- Pastikan `http://localhost:5173` ada di `allowed_origins`
- Restart backend server

### Issue 2: 401 Unauthorized
```json
{
  "message": "Unauthenticated"
}
```

**Solution**:
- Pastikan token ada di localStorage
- Token valid dan belum expired
- Headers include: `Authorization: Bearer TOKEN`
- Check API endpoint memerlukan auth atau tidak

### Issue 3: 422 Validation Error
```json
{
  "message": "The given data was invalid.",
  "errors": {
    "service_id": ["The service_id field is required."]
  }
}
```

**Solution**:
- Pastikan semua required fields ada
- Format data sesuai dengan apa yang API harapkan
- Cek validation rules di Controller

### Issue 4: Database Error
```
SQLSTATE[HY000]: General error: 1030
```

**Solution**:
- Pastikan MySQL running
- Check `.env` DB_* settings
- Run `php artisan migrate`
- Check folder `storage/logs` untuk error logs

### Issue 5: Token Not Auto-Injecting
**Solution**:
- Check `src/lib/api.ts` interceptor
- Pastikan token key di localStorage adalah `token`
- Verify token ada saat request dikirim (DevTools Network)

---

## Next Steps untuk Development

1. **Setup Database Seeding**
   - Create seed untuk test data (users, services, counters)
   - `php artisan make:seeder UserSeeder`

2. **Add Real-time Updates**
   - Setup Laravel Reverb atau Pusher
   - WebSocket untuk live queue updates

3. **Setup Testing**
   - Unit tests untuk hooks
   - Integration tests untuk API
   - E2E tests dengan Playwright/Cypress

4. **Improve Error Handling**
   - Global error boundary di React
   - Better error messages
   - Retry mechanism

5. **Add Role-Based Access Control (RBAC)**
   - Middleware di backend untuk check roles
   - Route protection di frontend

6. **Setup Logging**
   - Error tracking (Sentry)
   - API request logging
   - Performance monitoring

---

## Database Schema Quick Reference

### Users
```
id, name, email, password, role, tenant_id, created_at, updated_at
```

### Tenants
```
id, name, address, phone, created_at, updated_at
```

### Services
```
id, tenant_id, name, prefix, digit_count, is_active, created_at, updated_at
```

### Counters
```
id, tenant_id, service_id, name, is_active, is_open, created_at, updated_at
```

### Queues
```
id, tenant_id, service_id, counter_id, number, status, called_at, created_at, updated_at
```

---

## Important URLs

- **Frontend**: `http://localhost:5173`
- **Backend**: `http://localhost:8000`
- **API Base**: `http://localhost:8000/api`
- **MySQL**: `localhost:3306`
- **Laravel Logs**: `backend/storage/logs/laravel.log`

---

Jika ada error atau pertanyaan, check logs dan share error message-nya! 🚀
