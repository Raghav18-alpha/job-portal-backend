# Job Portal Backend API

## Overview

A real-world Job Portal Backend API built using Node.js, Express.js,
MongoDB, Mongoose, JWT authentication, password hashing,
HTTP-only cookies, and role-based authorization.

The application supports three roles:

- Job Seeker
- Employer
- Admin

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcryptjs
- HTTP-only Cookies
- Postman

## Roles and Responsibilities

### Job Seeker

- Register and login
- View available jobs
- View individual job details
- Apply for jobs
- View own applications

### Employer

- Register and login
- Create jobs
- View jobs
- Update own jobs
- Delete own jobs
- View applications for their jobs
- Accept or reject applications

### Admin

- Login
- View all users
- View all jobs
- View all applications
- View dashboard statistics
- Delete users

## Authentication

The API uses:

- JWT authentication
- HTTP-only cookies
- bcrypt password hashing
- Role-based authorization middleware

Passwords are not returned in API responses.

## API Endpoints

### Authentication

POST /api/auth/register

POST /api/auth/login

### Jobs

POST /api/jobs

GET /api/jobs

GET /api/jobs/:id

PUT /api/jobs/:id

DELETE /api/jobs/:id

### Applications

POST /api/applications/:jobId

GET /api/applications/my

GET /api/applications/employer

PUT /api/applications/:id/status

### Admin

GET /api/admin/users

GET /api/admin/jobs

GET /api/admin/applications

GET /api/admin/stats

DELETE /api/admin/users/:id

## Project Structure

```text
job-portal-backend/
├── middleware/
├── models/
├── routes/
├── postman/
├── .env.example
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
└── server.js