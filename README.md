# Employee Onboarding Management System

## Overview
This workspace contains a complete Employee Onboarding Management System with:
- React frontend for admin and employee portals
- Express backend with JWT authentication and role-based access
- MySQL database schema, seed data, and onboarding workflow

## Backend

### Install
```bash
cd backend
npm install
```

### Run
```bash
npm start
```

### Demo credentials
- Admin: admin@onboarding.dev / admin1234

## Frontend

### Install
```bash
cd frontend
npm install
```

### Run
```bash
npm start
```

## Database
Create a MySQL database named `ums_db` and import the SQL schema from `backend/database/schema.sql`.

## API Highlights
- POST /api/auth/login
- GET /api/employees
- POST /api/employees
- GET /api/departments
- POST /api/onboarding/tasks/complete
- POST /api/documents/upload
