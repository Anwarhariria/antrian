# System Architecture & Data Flow

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                          │
│                    http://localhost:5173                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │            React Components                              │   │
│  │  - DaftarAntrian.tsx                                    │   │
│  │  - LoketPanggilan.tsx                                   │   │
│  │  - ManajemenLayanan.tsx                                 │   │
│  │  - ManajemenLoket.tsx                                   │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│  ┌──────────────────▼──────────────────────────────────────┐   │
│  │          Custom Hooks (src/hooks/)                       │   │
│  │  ┌──────────────┐  ┌──────────────┐                     │   │
│  │  │ useQueues()  │  │ useServices()│                     │   │
│  │  │ useCounters()│  │ useTenants() │                     │   │
│  │  └──────────────┘  └──────────────┘                     │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│  ┌──────────────────▼──────────────────────────────────────┐   │
│  │      API Client (src/lib/api.ts)                         │   │
│  │      Axios Instance + Token Injection                    │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│                     │ HTTP/CORS                                   │
│                     │ Authorization: Bearer TOKEN                 │
│                     ▼                                             │
└─────────────────────────────────────────────────────────────────┘
                      │
         ┌────────────┴────────────┐
         │                         │
         ▼                         ▼
┌─────────────────────────────────────────────────────────────────┐
│                       BACKEND (Laravel)                          │
│                  http://localhost:8000/api                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                  API Routes                              │   │
│  │  routes/api.php                                         │   │
│  │  - POST /login        - POST /logout                   │   │
│  │  - GET /me            - GET /services                   │   │
│  │  - POST /services     - PUT /services/{id}              │   │
│  │  - DELETE /services/{id}                                │   │
│  │  - GET /queues        - POST /queues                    │   │
│  │  - GET /queues/next   - GET /queues/current             │   │
│  │  - POST /queues/{id}/call      - POST /queues/{id}...   │   │
│  │  - GET /counters      - POST /counters                  │   │
│  │  - PUT /counters/{id} - DELETE /counters/{id}           │   │
│  │  - GET /tenants       - POST /tenants                   │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│  ┌──────────────────▼──────────────────────────────────────┐   │
│  │              Controllers                                 │   │
│  │  ┌────────────────────────────────────────────────────┐ │   │
│  │  │ AuthController                                      │ │   │
│  │  │ - login(email, password) → token + user            │ │   │
│  │  │ - logout() → destroy token                         │ │   │
│  │  │ - me() → current user data                         │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────────┐ │   │
│  │  │ QueueController                                     │ │   │
│  │  │ - index() → list queues                            │ │   │
│  │  │ - store() → create queue (generate number)         │ │   │
│  │  │ - update() → update queue status                   │ │   │
│  │  │ - call() → change status to called                 │ │   │
│  │  │ - complete() → change status to completed          │ │   │
│  │  │ - skip() → change status to skipped                │ │   │
│  │  │ - getNext() → get first waiting queue              │ │   │
│  │  │ - getCurrent() → get all called queues             │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────────┐ │   │
│  │  │ ServiceController                                   │ │   │
│  │  │ - index() → list services                          │ │   │
│  │  │ - store() → create service                         │ │   │
│  │  │ - show() → get service detail                      │ │   │
│  │  │ - update() → update service                        │ │   │
│  │  │ - destroy() → delete service                       │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────────┐ │   │
│  │  │ CounterController                                   │ │   │
│  │  │ - index() → list counters                          │ │   │
│  │  │ - store() → create counter                         │ │   │
│  │  │ - update() → update counter (open/close)           │ │   │
│  │  │ - destroy() → delete counter                       │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  │                                                          │   │
│  │  ┌────────────────────────────────────────────────────┐ │   │
│  │  │ TenantController                                    │ │   │
│  │  │ - index() → list tenants                           │ │   │
│  │  │ - store() → create tenant                          │ │   │
│  │  │ - update() → update tenant                         │ │   │
│  │  │ - destroy() → delete tenant                        │ │   │
│  │  └────────────────────────────────────────────────────┘ │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│  ┌──────────────────▼──────────────────────────────────────┐   │
│  │              Models & Eloquent                           │   │
│  │  - User (authentication)                                │   │
│  │  - Tenant (organization)                                │   │
│  │  - Service (layanan)                                    │   │
│  │  - Counter (loket)                                      │   │
│  │  - Queue (antrian)                                      │   │
│  └──────────────────┬──────────────────────────────────────┘   │
│                     │                                             │
│  ┌──────────────────▼──────────────────────────────────────┐   │
│  │              Database (MySQL)                            │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ users                                            │   │   │
│  │  │ - id, name, email, password, role, tenant_id    │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ tenants                                          │   │   │
│  │  │ - id, name, address, phone                      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ services                                         │   │   │
│  │  │ - id, tenant_id, name, prefix, digit_count      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ counters                                         │   │   │
│  │  │ - id, tenant_id, service_id, name, is_open      │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │ queues                                           │   │   │
│  │  │ - id, tenant_id, service_id, counter_id, number │   │   │
│  │  │   status, called_at                             │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Examples

### 1. Queue Creation Flow

```
USER (Frontend)
    │
    ├─ Select Service
    │
    └─ Click "Ambil Nomor Antrian"
            │
            ▼
    useQueues Hook
    (createQueue)
            │
            ▼
    axios POST /api/queues
    {
      service_id: 1,
      tenant_id: "123"
    }
            │
            ▼
    Backend (Laravel)
    QueueController::store()
            │
            ├─ Validate input
            ├─ Get Service data
            ├─ Count queues today
            ├─ Generate number (A001, A002, etc)
            │
            ▼
    Queue::create()
    {
      tenant_id: "123",
      service_id: 1,
      number: "A001",
      status: "waiting"
    }
            │
            ▼
    MySQL Database
    INSERT INTO queues (...)
            │
            ▼
    Response to Frontend
    {
      id: 1,
      number: "A001",
      status: "waiting",
      service: {...},
      created_at: "2024-02-09..."
    }
            │
            ▼
    Frontend
    ├─ Update state (setQueues)
    ├─ Show success message
    └─ Display queue number
```

### 2. Queue Calling Flow

```
OPERATOR (Frontend - Loket)
    │
    └─ Click "Panggil" button
            │
            ▼
    useQueues Hook
    (callQueue)
            │
            ▼
    axios POST /api/queues/{id}/call
    {
      counter_id: 2
    }
            │
            ▼
    Backend Authentication
    Check token & verify user
            │
            ▼
    QueueController::call()
            │
            ├─ Find Queue by ID
            ├─ Verify tenant ownership
            ├─ Update queue status
            │   - status: "called"
            │   - counter_id: 2
            │   - called_at: now()
            │
            ▼
    MySQL Database
    UPDATE queues SET ...
            │
            ▼
    Response to Frontend
    {
      id: 1,
      number: "A001",
      status: "called",
      counter_id: 2,
      counter: { id: 2, name: "Loket 1" },
      called_at: "2024-02-09..."
    }
            │
            ▼
    Frontend
    ├─ Update state
    ├─ Refresh current queues
    ├─ Show queue on display
    └─ Show notification
```

### 3. Authentication Flow

```
USER (Login Page)
    │
    └─ Enter email & password
            │
            ▼
    Click Login button
            │
            ▼
    useAuth Context
    (login function)
            │
            ▼
    axios POST /api/login
    {
      email: "admin@example.com",
      password: "password123"
    }
            │
            ▼
    Backend
    AuthController::login()
            │
            ├─ Find user by email
            ├─ Verify password (bcrypt)
            ├─ Create token (Sanctum)
            │
            ▼
    Response
    {
      token: "xxxxxxxxxxxxx",
      user: {
        id: 1,
        name: "Admin",
        email: "admin@example.com",
        role: "super_admin"
      }
    }
            │
            ▼
    Frontend
    ├─ Save token to localStorage
    ├─ Set user in context
    ├─ Redirect to dashboard
    │
    └─ Token auto-injected to all requests:
       Authorization: Bearer xxxxxxxxxxxxx
```

---

## 🔐 Security Layers

```
┌─────────────────────────────────────────┐
│         Frontend (React)                 │
│  - Store token securely                  │
│  - Auto inject token to headers          │
│  - Route protection (AuthProvider)       │
└──────────────┬──────────────────────────┘
               │
        HTTPS/CORS
               │
┌──────────────▼──────────────────────────┐
│      Backend (Laravel)                   │
│                                           │
│  1. CORS Middleware                      │
│     - Check origin                       │
│     - Allow credentials                  │
│                                           │
│  2. Sanctum Authentication                │
│     - Verify token                       │
│     - Validate token lifetime            │
│                                           │
│  3. Authorization                        │
│     - Check user role                    │
│     - Verify resource ownership          │
│                                           │
│  4. Validation                           │
│     - Check input data                   │
│     - Sanitize input                     │
│                                           │
│  5. Rate Limiting (Optional)              │
│     - Prevent abuse                      │
│                                           │
└──────────────┬──────────────────────────┘
               │
        Database
               │
┌──────────────▼──────────────────────────┐
│         MySQL Database                   │
│  - Encrypted passwords (bcrypt)          │
│  - User isolation by tenant              │
│  - Audit logs (optional)                 │
└──────────────────────────────────────────┘
```

---

## 📊 Database Schema

```
users
├── id (PK)
├── name
├── email (UNIQUE)
├── password (HASHED)
├── role (super_admin, admin, operator)
├── tenant_id (FK)
├── created_at
└── updated_at

tenants
├── id (PK)
├── name
├── address
├── phone
├── created_at
└── updated_at

services
├── id (PK)
├── tenant_id (FK) ──────┐
├── name                 │
├── prefix               │
├── digit_count          ├─ (Multi-tenant)
├── is_active            │
├── created_at           │
└── updated_at           │
                         │
counters                 │
├── id (PK)              │
├── tenant_id (FK) ──────┤
├── service_id (FK)      │
├── name                 │
├── is_active            │
├── is_open              │
├── created_at           │
└── updated_at           │
                         │
queues                   │
├── id (PK)              │
├── tenant_id (FK) ──────┘
├── service_id (FK)
├── counter_id (FK)
├── number
├── status (waiting, called, completed, skipped)
├── called_at
├── created_at
└── updated_at
```

---

## 🔌 API Response Format

### Success Response (200 OK)
```json
{
  "id": 1,
  "name": "Service A",
  "prefix": "A",
  "digit_count": 3,
  "is_active": true,
  "created_at": "2024-02-09T10:00:00.000000Z",
  "updated_at": "2024-02-09T10:00:00.000000Z"
}
```

### List Response (200 OK)
```json
[
  {
    "id": 1,
    "name": "Service A",
    ...
  },
  {
    "id": 2,
    "name": "Service B",
    ...
  }
]
```

### Paginated Response (200 OK)
```json
{
  "data": [
    {...},
    {...}
  ],
  "links": {
    "first": "...",
    "last": "...",
    "prev": null,
    "next": "..."
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 5,
    "path": "...",
    "per_page": 15,
    "to": 15,
    "total": 100
  }
}
```

### Error Response (4xx, 5xx)
```json
{
  "message": "Validation error",
  "errors": {
    "email": ["Email is required"],
    "password": ["Password must be at least 6 characters"]
  }
}
```

---

## 🔄 Request/Response Cycle

```
CLIENT REQUEST
     │
     ├─ Method: POST
     ├─ URL: http://localhost:8000/api/queues
     ├─ Headers:
     │  ├─ Content-Type: application/json
     │  ├─ Accept: application/json
     │  ├─ Authorization: Bearer TOKEN
     │  └─ X-Requested-With: XMLHttpRequest
     │
     └─ Body:
        {
          "service_id": 1,
          "tenant_id": "123"
        }
            │
            ▼
SERVER PROCESSING
     │
     ├─ Parse request
     ├─ Verify token (Sanctum)
     ├─ Validate data
     ├─ Check authorization
     ├─ Process business logic
     ├─ Save to database
     │
     └─ Generate response
            │
            ▼
SERVER RESPONSE
     │
     ├─ Status: 201 Created
     ├─ Headers:
     │  ├─ Content-Type: application/json
     │  └─ X-Content-Type-Options: nosniff
     │
     └─ Body:
        {
          "id": 1,
          "service_id": 1,
          "tenant_id": "123",
          "number": "A001",
          "status": "waiting",
          "created_at": "2024-02-09...",
          "service": {...}
        }
            │
            ▼
CLIENT HANDLING
     │
     ├─ Parse response
     ├─ Update state
     ├─ Call UI callback
     └─ Show result to user
```

---

**Created: February 9, 2026**
