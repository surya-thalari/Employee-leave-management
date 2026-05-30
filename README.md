# Employee Leave Management System

A full-stack monolithic web application for managing employee leave requests with role-based access control.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.2.5, Spring Security |
| Auth | JWT (Access Token 15min + Refresh Token 7 days) |
| Database | MySQL 8 |
| ORM | Spring Data JPA / Hibernate |
| Service Communication | OpenFeign |
| Frontend | React 18, React Router v6 |
| HTTP Client | Axios (with JWT interceptor + auto-refresh) |

---

## Project Structure

```
C:\Application\
├── backend/          ← Spring Boot application
├── frontend/         ← React application
└── README.md
```

---

## Prerequisites

Before running this project, make sure you have:

- **Java 17+** — [Download](https://adoptium.net/)
- **Maven 3.8+** — [Download](https://maven.apache.org/download.cgi)
- **MySQL 8.0+** — [Download](https://dev.mysql.com/downloads/mysql/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **npm 9+** — comes with Node.js

---

## Database Setup

MySQL database is auto-created on first run. Just make sure MySQL is running with these credentials:

```
Host: localhost:3306
Username: root
Password: root
Database: leave_management_db  ← auto-created
```

If your MySQL credentials are different, update:
```
backend/src/main/resources/application.properties
```

---

## Running the Backend

```bash
cd backend

# Build the project
mvn clean install -DskipTests

# Run the application
mvn spring-boot:run
```

Backend starts on: **http://localhost:8080**

On first run, the database tables are auto-created and seeded with:

| User | Email | Password | Role |
|---|---|---|---|
| Admin User | admin@company.com | Admin@123 | ADMIN |
| Manager User | manager@company.com | Manager@123 | MANAGER |
| Employee User | employee@company.com | Employee@123 | EMPLOYEE |

---

## Running the Frontend

Open a new terminal:

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

Frontend starts on: **http://localhost:3000**

---

## Features

### Employee
- Apply for leave (Annual, Sick, Casual)
- View own leave history with status
- Cancel pending leave requests
- Check leave balance with visual progress bars
- Receive notifications on approval/rejection

### Manager
- View team's leave requests
- Approve or reject requests with comments
- Access team calendar view

### Admin
- Manage all employees (roles, departments, activate/deactivate)
- Manage departments
- Configure leave types (max days, carry-forward)
- View all leave requests with filters
- Reports by month, department, status

---

## API Endpoints

### Auth
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
```

### Users
```
GET  /api/users          (Admin)
GET  /api/users/me
GET  /api/users/{id}
PUT  /api/users/{id}
```

### Leave Requests
```
POST   /api/leave-requests
GET    /api/leave-requests/me
GET    /api/leave-requests/team     (Manager)
GET    /api/leave-requests/all      (Admin)
PUT    /api/leave-requests/{id}/approve
PUT    /api/leave-requests/{id}/reject
DELETE /api/leave-requests/{id}
```

### Leave Balance
```
GET /api/leave-balance/me
GET /api/leave-balance/user/{userId}
```

### Departments, Leave Types, Notifications
```
GET/POST/PUT/DELETE /api/departments
GET/POST/PUT        /api/leave-types
GET/PUT             /api/notifications/me
```

---

## JWT Authentication Flow

```
1. POST /api/auth/login → returns accessToken + refreshToken
2. Axios interceptor attaches: Authorization: Bearer <accessToken>
3. On 401 → POST /api/auth/refresh → new accessToken → retry request
4. On refresh fail → logout → redirect to /login
```

---

## Environment Configuration

### Backend (`backend/src/main/resources/application.properties`)
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/leave_management_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=root
jwt.secret=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970
jwt.access-expiration=900000
jwt.refresh-expiration=604800000
```

---

## Pushing to GitHub

After running and verifying the project locally:

```bash
# Initialize git in the root folder
cd C:\Application
git init
git add .
git commit -m "Initial commit: Employee Leave Management System"

# Create a new repo on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/employee-leave-management.git
git branch -M main
git push -u origin main
```

---

## Folder Details

```
backend/src/main/java/com/leavemanagement/
├── auth/           Login, Register, JWT refresh
├── config/         Security, JWT filter, Feign config
├── user/           User entity, CRUD, roles
├── department/     Department management
├── leavetype/      Leave type configuration
├── leavebalance/   Balance tracking per user/year
├── leaverequest/   Apply, approve, reject leave
├── notification/   In-app notifications
├── feign/          EmailServiceClient (OpenFeign)
└── util/           JwtUtil
```

---

## Notes

- The email Feign client points to `http://localhost:8081` — if no email service is running, it silently logs and continues (no crash).
- Weekend days are automatically excluded when calculating leave duration.
- Leave balances are auto-created for all users upon registration.
