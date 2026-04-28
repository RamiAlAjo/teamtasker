# TeamTasker

A full-stack task management application with Laravel backend and React frontend, featuring team collaboration, kanban boards, and real-time updates.

## Prerequisites

Before running this project, ensure you have the following installed:

- **PHP 8.2 or higher** - [Download PHP](https://www.php.net/downloads)
- **Composer** - [Download Composer](https://getcomposer.org/download/)
- **Node.js 18+ and npm** - [Download Node.js](https://nodejs.org/)
- **MySQL database server** - [Download MySQL](https://dev.mysql.com/downloads/mysql/)

## Project Structure

```
TeamTasker/
├── back/                 # Laravel 12 backend
│   ├── app/
│   ├── routes/
│   ├── database/
│   └── ...
├── frontend/             # React + TypeScript frontend
│   ├── src/
│   ├── public/
│   └── ...
└── README.md            # This file
```

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd TeamTasker
```

### 2. Backend Setup (Laravel)

```bash
# Navigate to backend directory
cd back

# Install PHP dependencies
composer install

# Copy environment file
cp .env.example .env

# Generate application key
php artisan key:generate

# Configure database in .env file
# Update these settings:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=teamtasker
DB_USERNAME=your_username
DB_PASSWORD=your_password

# Run database migrations
php artisan migrate

# Start Laravel development server
php artisan serve
```

The backend will be available at: `http://127.0.0.1:8000`

### 3. Frontend Setup (React)

```bash
# Navigate to frontend directory (in a new terminal)
cd frontend

# Install Node.js dependencies
npm install

# Start React development server
npm run dev
```

The frontend will be available at: `http://localhost:5175`

## Features

### Authentication
- User registration and login
- Laravel Sanctum token-based authentication
- Secure API endpoints

### Task Management
- Kanban board view (Todo, In Progress, Review, Done)
- Drag-and-drop task management
- Task creation, editing, and deletion
- Priority levels and assignees

### Team Collaboration
- Multi-user workspaces
- Team member management
- Role-based permissions (Owner, Leader, Member)
- Activity feeds and notifications

### UI/UX
- Modern, responsive design
- Dark/light mode support
- Multiple theme colors
- Real-time updates

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - Login user
- `GET /api/user` - Get authenticated user (requires token)
- `GET /api/profile` - Get user profile (requires token)

### Tasks (Coming Soon)
- `GET /api/tasks` - List tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/{id}` - Update task
- `DELETE /api/tasks/{id}` - Delete task

## Development

### Running Tests

```bash
# Backend tests
cd back
php artisan test

# Frontend tests (when implemented)
cd frontend
npm test
```

### Building for Production

```bash
# Build frontend
cd frontend
npm run build

# The built files will be in frontend/dist/
```

## Technologies Used

### Backend
- **Laravel 12** - PHP framework
- **Laravel Sanctum** - API authentication
- **MySQL** - Database
- **Composer** - PHP dependency management

### Frontend
- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Router** - Client-side routing
- **@dnd-kit** - Drag and drop functionality

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

If you encounter any issues or have questions:

1. Check the [Laravel Documentation](https://laravel.com/docs)
2. Check the [React Documentation](https://react.dev)
3. Open an issue in this repository

---

**Happy coding! 🚀**