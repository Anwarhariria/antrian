# Frontend-Backend Integration Guide

## Setup Status ✅

Saya telah berhasil mengintegrasikan frontend dan backend Anda. Berikut adalah yang telah dilakukan:

### Backend (Laravel)

1. **CORS Configuration** ✅
   - File: `backend/config/cors.php`
   - Konfigurasi untuk mengizinkan request dari frontend
   - Support untuk localhost:5173, localhost:3000, localhost:8000

2. **API Routes** ✅
   - File: `backend/routes/api.php`
   - Endpoints untuk Authentication, Queues, Services, Counters, Tenants

3. **Controllers** ✅
   - `QueueController`: CRUD untuk queue + special methods (call, complete, skip, getNext, getCurrent)
   - `ServiceController`: CRUD untuk service
   - `CounterController`: CRUD untuk counter
   - `TenantController`: CRUD untuk tenant
   - `AuthController`: Login, Logout, Me

### Frontend (React + TypeScript)

1. **Custom Hooks** ✅
   - `use-queues.ts`: Hook untuk Queue operations
   - `use-services.ts`: Hook untuk Service operations
   - `use-counters.ts`: Hook untuk Counter operations
   - `use-tenants.ts`: Hook untuk Tenant operations

2. **API Configuration** ✅
   - File: `src/lib/api.ts`
   - Axios instance dengan auto-token injection
   - Base URL: `http://localhost:8000`

3. **Authentication** ✅
   - AuthContext sudah setup dengan API integration

---

## API Endpoints

### Authentication
```
POST   /api/login              - Login user
GET    /api/me                 - Get current user (protected)
POST   /api/logout             - Logout user (protected)
```

### Services (Protected Routes)
```
GET    /api/services           - Get all services
POST   /api/services           - Create new service
GET    /api/services/{id}      - Get service detail
PUT    /api/services/{id}      - Update service
DELETE /api/services/{id}      - Delete service
```

### Counters (Protected Routes)
```
GET    /api/counters           - Get all counters
POST   /api/counters           - Create new counter
GET    /api/counters/{id}      - Get counter detail
PUT    /api/counters/{id}      - Update counter
DELETE /api/counters/{id}      - Delete counter
```

### Queues
```
GET    /api/queues             - Get all queues (protected)
POST   /api/queues             - Create queue (public)
GET    /api/queues/{id}        - Get queue detail (protected)
PUT    /api/queues/{id}        - Update queue (protected)
DELETE /api/queues/{id}        - Delete queue (protected)

POST   /api/queues/{id}/call   - Call queue (protected)
POST   /api/queues/{id}/complete - Complete queue (protected)
POST   /api/queues/{id}/skip   - Skip queue (protected)
GET    /api/queues/next        - Get next queue (protected)
GET    /api/queues/current     - Get current called queues (protected)
```

### Tenants (Admin Routes)
```
GET    /api/tenants            - Get all tenants (protected + admin)
POST   /api/tenants            - Create tenant (protected + admin)
GET    /api/tenants/{id}       - Get tenant detail (public)
PUT    /api/tenants/{id}       - Update tenant (protected + admin)
DELETE /api/tenants/{id}       - Delete tenant (protected + admin)
```

---

## Cara Menggunakan Frontend Hooks

### 1. **useQueues** - Manage Queue Data

```typescript
import { useQueues } from '@/hooks/use-queues';

function QueueManagement() {
  const {
    queues,
    currentQueue,
    isLoading,
    error,
    fetchQueues,
    createQueue,
    getNextQueue,
    getCurrentQueues,
    callQueue,
    completeQueue,
    skipQueue,
  } = useQueues();

  // Fetch semua queues
  const handleFetch = async () => {
    await fetchQueues({ 
      tenant_id: '1', 
      status: 'waiting' 
    });
  };

  // Buat queue baru
  const handleCreateQueue = async () => {
    const newQueue = await createQueue({
      service_id: 1,
      tenant_id: '1'
    });
    console.log('Queue created:', newQueue);
  };

  // Panggil queue
  const handleCallQueue = async (queueId: number, counterId: number) => {
    const calledQueue = await callQueue(queueId, counterId);
    console.log('Queue called:', calledQueue);
  };

  // Selesaikan queue
  const handleCompleteQueue = async (queueId: number) => {
    await completeQueue(queueId);
  };

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p style={{color: 'red'}}>Error: {error}</p>}
      {/* Render queues */}
    </div>
  );
}
```

### 2. **useServices** - Manage Service Data

```typescript
import { useServices } from '@/hooks/use-services';

function ServiceManagement() {
  const {
    services,
    isLoading,
    error,
    fetchServices,
    createService,
    updateService,
    deleteService,
  } = useServices();

  useEffect(() => {
    fetchServices('tenant-id'); // Fetch services untuk tenant tertentu
  }, [fetchServices]);

  const handleCreate = async () => {
    const newService = await createService({
      tenant_id: '1',
      name: 'Pelayanan A',
      prefix: 'A',
      digit_count: 3,
      is_active: true,
    });
  };

  return (
    <div>
      {services.map(service => (
        <div key={service.id}>
          {service.name} ({service.prefix})
        </div>
      ))}
    </div>
  );
}
```

### 3. **useCounters** - Manage Counter Data

```typescript
import { useCounters } from '@/hooks/use-counters';

function CounterManagement() {
  const {
    counters,
    isLoading,
    fetchCounters,
    createCounter,
    updateCounter,
  } = useCounters();

  useEffect(() => {
    fetchCounters('tenant-id');
  }, [fetchCounters]);

  const handleCreateCounter = async () => {
    const newCounter = await createCounter({
      tenant_id: '1',
      name: 'Counter 1',
      service_id: 1,
      is_active: true,
      is_open: true,
    });
  };

  return (
    <div>
      {counters.map(counter => (
        <div key={counter.id}>
          {counter.name} - {counter.is_open ? 'Open' : 'Closed'}
        </div>
      ))}
    </div>
  );
}
```

### 4. **useTenants** - Manage Tenant Data

```typescript
import { useTenants } from '@/hooks/use-tenants';

function TenantManagement() {
  const {
    tenants,
    isLoading,
    fetchTenants,
    getTenant,
    createTenant,
  } = useTenants();

  useEffect(() => {
    fetchTenants(); // Get all tenants
  }, [fetchTenants]);

  const handleGetTenant = async (id: number) => {
    const tenant = await getTenant(id);
    console.log('Tenant:', tenant);
  };

  return (
    <div>
      {tenants.map(tenant => (
        <div key={tenant.id}>{tenant.name}</div>
      ))}
    </div>
  );
}
```

---

## Setup & Running

### Backend (Laravel)

```bash
cd backend

# Install dependencies
composer install

# Setup environment
cp .env.example .env
php artisan key:generate

# Run migrations
php artisan migrate

# Start development server
php artisan serve  # Runs on http://localhost:8000
```

### Frontend (React)

```bash
# Install dependencies
npm install
# atau
bun install

# Start development server
npm run dev
# atau
bun run dev
```

---

## Important Notes

1. **Token Storage**: Token disimpan di localStorage, auto-inject ke setiap request via interceptor
2. **CORS**: Sudah dikonfigurasi untuk allow cross-origin requests
3. **Error Handling**: Semua hooks memiliki error state yang bisa diakses
4. **Loading State**: Setiap hook memiliki isLoading state untuk UI feedback
5. **Authentication**: Protected routes memerlukan valid token di header

---

## Next Steps

1. ✅ Implementasi Login page dengan `useAuth`
2. ✅ Implementasi Queue display page
3. ✅ Implementasi Service management page
4. ✅ Implementasi Counter management page
5. ✅ Setup role-based access control (RBAC)
6. ✅ Implement real-time updates (websocket jika diperlukan)

---

## Troubleshooting

### CORS Error?
- Pastikan backend running di `http://localhost:8000`
- Check konfigurasi di `backend/config/cors.php`

### Token Not Working?
- Pastikan token disimpan dengan benar di localStorage
- Check browser DevTools > Application > LocalStorage

### API 404?
- Pastikan routes sudah register di `backend/routes/api.php`
- Check controller namespace

---

Semoga helpful! Hubungi jika ada pertanyaan lebih lanjut. 🚀
