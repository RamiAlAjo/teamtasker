# Laravel 12 + React Integration Instructions

Complete guide to set up Laravel 12 backend with React frontend, including authentication, CORS, and API integration.

## Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- MySQL database server
- Laravel 12

## Backend Setup (Laravel 12)

### Step 1: Create Laravel Project
```bash
composer create-project laravel/laravel backend
cd backend
```

### Step 2: Environment Configuration
```bash
cp .env.example .env
php artisan key:generate
```

Edit `.env` file with your database settings:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=back
DB_USERNAME=root
DB_PASSWORD=
```

### Step 3: Install Laravel Sanctum
Laravel Sanctum provides token-based authentication for SPA and API clients. It lets you issue secure bearer tokens from Laravel so the React frontend can authenticate API requests.
```bash
composer require laravel/sanctum
```

### Step 4: Run Database Migrations
```bash
php artisan migrate
```

### Step 5: Update User Model
The user model needs API token support and secure password handling. `HasApiTokens` allows Sanctum to create tokens; the `password` cast automatically hashes passwords when the model is created or updated.

Edit `app/Models/User.php`:
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
}
```

### Step 6: Create Auth Controller
The auth controller handles registering a new user, logging in, and issuing the Sanctum token that React will store and send with subsequent requests.

Create `app/Http/Controllers/AuthController.php`:
```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => $request->password,
        ]);

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user
        ]);
    }

    public function login(Request $request)
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Invalid credentials'], 401);
        }

        $token = $user->createToken('api-token')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => $user
        ]);
    }
}
```

### Step 7: Set Up API Routes
These routes expose the API for React to call. The `POST /register` and `POST /login` routes create/authenticate users, while the `auth:sanctum` middleware protects `/user` and `/profile`.

Edit `routes/api.php`:
```php
<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;

Route::get('/test', function () {
    return response()->json([
        'message' => 'API is working'
    ]);
});

Route::get('/register', function () {
    return response()->json([
        'error' => 'Method not allowed. Use POST to register.',
        'usage' => 'POST /api/register with JSON body: {"name": "string", "email": "string", "password": "string"}'
    ], 405);
});

Route::post('/register', [AuthController::class, 'register']);

Route::get('/login', function () {
    return response()->json([
        'error' => 'Method not allowed. Use POST to login.',
        'usage' => 'POST /api/login with JSON body: {"email": "string", "password": "string"}'
    ], 405);
});

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profile', function (Request $request) {
        return $request->user();
    });
});
```

### Step 8: Set Up CORS Middleware
React and Laravel run on different origins during development. CORS headers are required so the browser allows `http://localhost:5175` to call `http://127.0.0.1:8000`.

Create `app/Http/Middleware/CorsMiddleware.php`:
```php
<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CorsMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('Access-Control-Allow-Origin', '*');
        $response->headers->set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
        $response->headers->set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

        if ($request->getMethod() === 'OPTIONS') {
            $response->setStatusCode(200);
        }

        return $response;
    }
}
```

### Step 9: Update Bootstrap App
This registers the custom CORS middleware for API requests so every API response includes the headers React needs.

Edit `bootstrap/app.php`:
```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            \App\Http\Middleware\CorsMiddleware::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
```

### Step 10: Start Laravel Server
```bash
php artisan serve
```
Backend will be available at `http://127.0.0.1:8000`

## Frontend Setup (React + TypeScript + Vite)

### Step 1: Create React Project
```bash
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
```

### Step 2: Install Axios
```bash
npm install axios
```

### Step 3: Create API Service
Create `src/api.ts`:
```typescript
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/login', data),

  getUser: () => api.get('/user'),

  getProfile: () => api.get('/profile'),
};

export default api;
```

### Step 4: Create Auth Component
Create `src/Auth.tsx`:
```tsx
import { useState } from 'react';
import { authAPI } from './api';

interface User {
  id: number;
  name: string;
  email: string;
}

function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('Submitting form:', isLogin ? 'login' : 'register', formData);
      const response = await (isLogin ? authAPI.login : authAPI.register)(formData);
      console.log('API response:', response);
      const { token, user: userData } = response.data;

      localStorage.setItem('token', token);
      setUser(userData);
      console.log('User logged in:', userData);
    } catch (err: any) {
      console.error('API error:', err);
      setError(err.response?.data?.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (user) {
    return (
      <div>
        <h2>Welcome, {user.name}!</h2>
        <p>Email: {user.email}</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  return (
    <div>
      <h2>{isLogin ? 'Login' : 'Register'}</h2>
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <div>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
          </div>
        )}
        <div>
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleInputChange}
            required
          />
        </div>
        <button type="submit" disabled={loading}>
          {loading ? 'Loading...' : (isLogin ? 'Login' : 'Register')}
        </button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <button onClick={() => setIsLogin(!isLogin)}>
        Switch to {isLogin ? 'Register' : 'Login'}
      </button>
    </div>
  );
}

export default Auth;
```

### Step 5: Update App Component
Edit `src/App.tsx`:
```tsx
import Auth from './Auth';
import './App.css';

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>TeamTasker</h1>
        <Auth />
      </header>
    </div>
  );
}

export default App;
```

### Step 6: Start React Development Server
```bash
npm run dev
```
Frontend will be available at `http://localhost:5175`

## Vue Setup (Vue 3 + TypeScript + Vite)
If you prefer Vue instead of React, use the same backend API and just build a Vue frontend.

### Step 1: Create Vue Project
```bash
npm create vite@latest frontend-vue -- --template vue-ts
cd frontend-vue
npm install
```

### Step 2: Install Axios
```bash
npm install axios
```

### Step 3: Create API Service
Create `src/api.ts`:
```typescript
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/login', data),

  getUser: () => api.get('/user'),
  getProfile: () => api.get('/profile'),
};

export default api;
```

### Step 4: Create Auth Component
Create `src/components/Auth.vue`:
```vue
<template>
  <div>
    <h2>{{ isLogin ? 'Login' : 'Register' }}</h2>
    <form @submit.prevent="handleSubmit">
      <div v-if="!isLogin">
        <input v-model="formData.name" type="text" placeholder="Name" required />
      </div>
      <div>
        <input v-model="formData.email" type="email" placeholder="Email" required />
      </div>
      <div>
        <input v-model="formData.password" type="password" placeholder="Password" required />
      </div>
      <button type="submit" :disabled="loading">
        {{ loading ? 'Loading...' : isLogin ? 'Login' : 'Register' }}
      </button>
    </form>
    <p v-if="error" style="color:red">{{ error }}</p>
    <button @click="toggleMode">
      Switch to {{ isLogin ? 'Register' : 'Login' }}
    </button>

    <div v-if="user">
      <h2>Welcome, {{ user.name }}!</h2>
      <p>Email: {{ user.email }}</p>
      <button @click="logout">Logout</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { authAPI } from '../api';

interface User {
  id: number;
  name: string;
  email: string;
}

const isLogin = ref(true);
const formData = reactive({
  name: '',
  email: '',
  password: '',
});
const user = ref<User | null>(null);
const loading = ref(false);
const error = ref('');

const handleSubmit = async () => {
  loading.value = true;
  error.value = '';

  try {
    const response = await (isLogin.value ? authAPI.login : authAPI.register)(formData as any);
    const { token, user: userData } = response.data;
    localStorage.setItem('token', token);
    user.value = userData;
  } catch (err: any) {
    error.value = err.response?.data?.message || 'An error occurred';
  } finally {
    loading.value = false;
  }
};

const toggleMode = () => {
  isLogin.value = !isLogin.value;
};

const logout = () => {
  localStorage.removeItem('token');
  user.value = null;
};
</script>
```

### Step 5: Update App Component
Edit `src/App.vue`:
```vue
<template>
  <div id="app">
    <h1>TeamTasker</h1>
    <Auth />
  </div>
</template>

<script setup lang="ts">
import Auth from './components/Auth.vue';
</script>
```

### Step 6: Start Vue Development Server
```bash
npm run dev
```
Frontend will be available at `http://localhost:5173`

## Testing the Integration

### Test Backend API
```bash
# Test API
curl http://127.0.0.1:8000/api/test

# Register user
curl -X POST http://127.0.0.1:8000/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login user
curl -X POST http://127.0.0.1:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Access protected route (replace TOKEN with actual token)
curl -H "Authorization: Bearer TOKEN" http://127.0.0.1:8000/api/user
```

### Test Frontend
1. Open your frontend URL in the browser (`http://localhost:5175` for React, `http://localhost:5173` for Vue)
2. Click "Switch to Register"
3. Fill in name, email, password
4. Click "Register"
5. You should see welcome message
6. Click "Logout" and test login

## API Endpoints

- `GET /api/test` - Test endpoint
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/user` - Get authenticated user (requires token)
- `GET /api/profile` - Get user profile (requires token)

## Current Status

✅ Laravel 12 backend with MySQL database  
✅ Laravel Sanctum authentication  
✅ CORS configured for React integration  
✅ React + TypeScript + Vite frontend  
✅ Axios for API communication  
✅ Complete authentication flow  
✅ Token-based API access  

The integration is fully functional and ready for development!

## Adding Dynamic Data Fetching from Database

This section documents the steps taken to make the React dashboard fetch task data dynamically from the Laravel database instead of using static mock data.

### Step 1: Create Task Model
Create `app/Models/Task.php` in the Laravel backend:
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'assignees',
        'due_date',
        'tags',
        'subtasks',
        'attachments',
        'comments',
        'time_entries',
        'total_time_spent',
        'is_starred',
        'is_recurring',
        'recurring_pattern',
        'dependencies',
    ];

    protected $casts = [
        'assignees' => 'array',
        'tags' => 'array',
        'subtasks' => 'array',
        'attachments' => 'array',
        'comments' => 'array',
        'time_entries' => 'array',
        'dependencies' => 'array',
        'is_starred' => 'boolean',
        'is_recurring' => 'boolean',
        'due_date' => 'date:Y-m-d',
    ];
}
```

### Step 2: Create Task Controller
Create `app/Http/Controllers/TaskController.php` with full CRUD operations:
```php
<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index()
    {
        return Task::orderBy('created_at', 'desc')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'status' => 'required|in:todo,in-progress,review,done',
            'priority' => 'required|in:low,medium,high,urgent',
            'assignees' => 'nullable|array',
            'due_date' => 'nullable|date_format:Y-m-d',
            'tags' => 'nullable|array',
            'subtasks' => 'nullable|array',
            'attachments' => 'nullable|array',
            'comments' => 'nullable|array',
            'time_entries' => 'nullable|array',
            'total_time_spent' => 'nullable|integer',
            'is_starred' => 'nullable|boolean',
            'is_recurring' => 'nullable|boolean',
            'recurring_pattern' => 'nullable|string',
            'dependencies' => 'nullable|array',
        ]);

        $task = Task::create(array_merge([
            'total_time_spent' => 0,
            'is_starred' => false,
            'is_recurring' => false,
        ], $data));

        return response()->json($task, 201);
    }

    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'sometimes|nullable|string',
            'status' => 'sometimes|required|in:todo,in-progress,review,done',
            'priority' => 'sometimes|required|in:low,medium,high,urgent',
            'assignees' => 'sometimes|nullable|array',
            'due_date' => 'sometimes|nullable|date_format:Y-m-d',
            'tags' => 'sometimes|nullable|array',
            'subtasks' => 'sometimes|nullable|array',
            'attachments' => 'sometimes|nullable|array',
            'comments' => 'sometimes|nullable|array',
            'time_entries' => 'sometimes|nullable|array',
            'total_time_spent' => 'sometimes|nullable|integer',
            'is_starred' => 'sometimes|nullable|boolean',
            'is_recurring' => 'sometimes|nullable|boolean',
            'recurring_pattern' => 'sometimes|nullable|string',
            'dependencies' => 'sometimes|nullable|array',
        ]);

        $task->update($data);

        return response()->json($task);
    }

    public function destroy(Task $task)
    {
        $task->delete();

        return response()->json(null, 204);
    }
}
```

### Step 3: Create Tasks Migration
Create `database/migrations/2026_04_29_000001_create_tasks_table.php`:
```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description')->nullable();
            $table->enum('status', ['todo', 'in-progress', 'review', 'done'])->default('todo');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->json('assignees')->nullable();
            $table->date('due_date')->nullable();
            $table->json('tags')->nullable();
            $table->json('subtasks')->nullable();
            $table->json('attachments')->nullable();
            $table->json('comments')->nullable();
            $table->json('time_entries')->nullable();
            $table->integer('total_time_spent')->default(0);
            $table->boolean('is_starred')->default(false);
            $table->boolean('is_recurring')->default(false);
            $table->string('recurring_pattern')->nullable();
            $table->json('dependencies')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasks');
    }
};
```

### Step 4: Create Task Seeder
Create `database/seeders/TaskSeeder.php` with sample data:
```php
<?php

namespace Database\Seeders;

use App\Models\Task;
use Illuminate\Database\Seeder;

class TaskSeeder extends Seeder
{
    public function run(): void
    {
        Task::create([
            'title' => 'Design new landing page',
            'description' => 'Create a modern landing page with hero, features, pricing, and testimonials.',
            'status' => 'in-progress',
            'priority' => 'high',
            'assignees' => [
                [
                    'id' => 'user-2',
                    'name' => 'Sarah Chen',
                    'email' => 'sarah@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
                    'role' => 'leader',
                    'status' => 'online',
                    'joinedAt' => '2024-01-20',
                ],
                [
                    'id' => 'user-4',
                    'name' => 'Emma Wilson',
                    'email' => 'emma@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
                    'role' => 'member',
                    'status' => 'online',
                    'joinedAt' => '2024-02-10',
                ],
            ],
            'due_date' => '2024-12-20',
            'tags' => ['design', 'ui/ux', 'priority'],
            'subtasks' => [
                ['id' => 'st-1', 'title' => 'Create wireframes', 'completed' => true],
                ['id' => 'st-2', 'title' => 'Design hero section', 'completed' => true],
                ['id' => 'st-3', 'title' => 'Design features section', 'completed' => false],
            ],
            'attachments' => [],
            'comments' => [],
            'time_entries' => [],
            'total_time_spent' => 0,
            'is_starred' => true,
            'is_recurring' => false,
            'dependencies' => [],
        ]);

        Task::create([
            'title' => 'Implement user authentication',
            'description' => 'Set up Laravel Sanctum login and register flows, and protect the dashboard routes.',
            'status' => 'review',
            'priority' => 'urgent',
            'assignees' => [
                [
                    'id' => 'user-3',
                    'name' => 'Mike Peters',
                    'email' => 'mike@teamtasker.com',
                    'avatar' => 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
                    'role' => 'member',
                    'status' => 'away',
                    'joinedAt' => '2024-02-01',
                ],
            ],
            'due_date' => '2024-12-18',
            'tags' => ['backend', 'security', 'api'],
            'subtasks' => [
                ['id' => 'st-5', 'title' => 'Setup Sanctum', 'completed' => true],
                ['id' => 'st-6', 'title' => 'Create auth endpoints', 'completed' => true],
                ['id' => 'st-7', 'title' => 'Implement React auth context', 'completed' => true],
            ],
            'attachments' => [],
            'comments' => [],
            'time_entries' => [],
            'total_time_spent' => 0,
            'is_starred' => true,
            'is_recurring' => false,
            'dependencies' => [],
        ]);
    }
}
```

### Step 5: Update API Routes
Add task routes to `routes/api.php`:
```php
use App\Http\Controllers\TaskController;

// ... existing routes ...

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profile', function (Request $request) {
        return $request->user();
    });

    Route::get('/tasks', [TaskController::class, 'index']);
    Route::post('/tasks', [TaskController::class, 'store']);
    Route::patch('/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/tasks/{task}', [TaskController::class, 'destroy']);
});
```

### Step 6: Update Database Seeder
Modify `database/seeders/DatabaseSeeder.php` to seed tasks:
```php
public function run(): void
{
    User::firstOrCreate([
        'email' => 'test@example.com',
    ], [
        'name' => 'Test User',
        'password' => 'password',
    ]);

    $this->call(TaskSeeder::class);
}
```

### Step 7: Add Tasks API to Frontend
Update `src/api.ts` to include task operations:
```typescript
export const tasksAPI = {
  getTasks: () => api.get('/tasks'),
  createTask: (data: Record<string, any>) => api.post('/tasks', data),
  updateTask: (taskId: string, data: Record<string, any>) => api.patch(`/tasks/${taskId}`, data),
  deleteTask: (taskId: string) => api.delete(`/tasks/${taskId}`),
};
```

### Step 8: Update App Context for Dynamic Data
Modify `src/context/AppContext.tsx` to fetch tasks from API:

1. Import tasksAPI
2. Initialize tasks state as empty array instead of mock data
3. Add data normalization function for snake_case to camelCase conversion
4. Load tasks on authentication and after login/register
5. Update addTask to use API instead of local state

### Step 9: Run Migrations and Seeders
```bash
cd back
php artisan migrate
php artisan db:seed
```

### Step 10: Test the Integration
1. Start Laravel server: `php artisan serve`
2. Start React dev server: `npm run dev`
3. Login/register in the React app
4. Tasks should now load from the database instead of static data

## Updated API Endpoints

- `GET /api/tasks` - Get all tasks (requires token)
- `POST /api/tasks` - Create new task (requires token)
- `PATCH /api/tasks/{id}` - Update task (requires token)
- `DELETE /api/tasks/{id}` - Delete task (requires token)

## Final Status

✅ Laravel backend with tasks database table  
✅ Task CRUD API endpoints  
✅ Sample task data seeded  
✅ React frontend fetches tasks from database  
✅ Data normalization between Laravel (snake_case) and React (camelCase)  
✅ Authentication-protected task operations  

The React dashboard now displays dynamic task data from the Laravel database!
