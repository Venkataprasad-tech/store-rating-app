# Store Rating App

A full-stack web application that allows users to submit ratings for registered stores.

## Tech Stack

- **Frontend:** ReactJs (Vite)
- **Backend:** ExpressJs
- **Database:** PostgreSQL

## User Roles

- **System Administrator** – Manages users and stores
- **Normal User** – Views and rates stores
- **Store Owner** – Views ratings for their store

## Features

### Admin
- Dashboard with total users, stores, and ratings
- Add new stores with owner assignment
- Add new users (admin, user, store owner)
- View and filter all users and stores
- View individual user details

### Normal User
- Register and login
- View all stores with overall and personal ratings
- Search stores by name and address
- Submit and update store ratings (1–5 stars)
- Update password

### Store Owner
- Login and view store dashboard
- See average store rating
- View list of users who rated their store
- Update password

## Form Validations

- Name: 20–60 characters
- Address: Max 400 characters
- Password: 8–16 characters, one uppercase, one special character
- Email: Standard email format

## Project Structure
store-rating-app/

├── backend/

│   ├── src/

│   │   ├── config/        # Database connection

│   │   ├── middlewares/   # JWT auth + role check

│   │   └── modules/       # auth, users, stores, ratings

│   ├── server.js

│   └── .env

└── frontend/

├── src/

│   ├── api/           # Axios instance

│   ├── components/    # Navbar, SortableTable, ProtectedRoute

│   ├── context/       # AuthContext

│   └── pages/         # admin, user, owner, auth pages

└── .env


## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/store-rating-app.git
cd store-rating-app
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend folder:



PORT=5000

DB_HOST=localhost

DB_PORT=5432

DB_NAME=your_database_name

DB_USER=postgres

DB_PASSWORD=your_password

JWT_SECRET=your_jwt_secret

```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `.env` file in frontend folder:
VITE_API_URL=http://localhost:5000/api

```bash
npm run dev
```

### 4. Create Admin User

Run this in pgAdmin or psql after generating a bcrypt hash:

```bash
node -e "const b = require('bcryptjs'); b.hash('Admin@123', 10).then(h => console.log(h))"
```

```sql
INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator User',
  'admin@store.com',
  'PASTE_HASH_HERE',
  'Admin Office Address',
  'admin'
);
```

Login with `admin@store.com` / `Admin@123`

## API Endpoints

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| PUT | /api/auth/update-password | All logged in |
| GET | /api/users/dashboard | Admin |
| POST | /api/users | Admin |
| GET | /api/users | Admin |
| GET | /api/users/:id | Admin |
| POST | /api/stores | Admin |
| GET | /api/stores | Admin |
| GET | /api/stores/user | User |
| GET | /api/stores/my-store | Owner |
| POST | /api/ratings | User |
| PUT | /api/ratings | User |
| GET | /api/ratings/my-store | Owner |