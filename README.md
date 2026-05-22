# Brighter Hope Academy - Result Management System (RMS) Backend

A complete, production-ready Node.js backend for managing student results at Brighter Hope Academy, Nasarawa.

## Features

- **Authentication:** JWT-based auth with access and refresh tokens.
- **RBAC:** Four roles: Admin, Teacher, Student, Parent.
- **Result Processing:** Automated computation of class results, positions, and grades.
- **PDF Generation:** Professional report cards using Puppeteer.
- **Analytics:** Overview and performance metrics for admins.
- **Security:** Helmet, CORS, Rate Limiting, and Input Validation.
- **Automated Backups:** Daily database backups using node-cron.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL with Sequelize ORM
- **Validation:** express-validator
- **Logging:** Winston
- **Task Scheduling:** node-cron

## Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repo-url>
   cd rms-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   - Copy `.env.example` to `.env`
   - Update database and email configurations.

4. **Database Initialization:**
   - Create the database in MySQL: `CREATE DATABASE brighter_hope_rms;`
   - The models will automatically sync on development start, or use:
   ```bash
   npm run start
   ```

## API Endpoints

### Auth
- `POST /api/auth/login`
- `POST /api/auth/refresh-token`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password/:token`
- `GET /api/auth/me`

### Admin
- `GET /api/admin/users`
- `POST /api/admin/students` - Create student + user
- `GET /api/admin/students` - List students
- `POST /api/admin/students/promote` - Bulk promotion
- `POST /api/admin/sessions` - Create session
- `POST /api/admin/sessions/:id/set-current`
- `GET /api/admin/audit-logs`

### Scores
- `POST /api/scores` - Enter/Update score
- `GET /api/scores` - Fetch scores

### Results
- `POST /api/results/compute` - Calculate positions and grades
- `POST /api/results/publish` - Make results visible to students/parents
- `GET /api/results/student/:studentId` - Fetch student result

### Report Cards
- `GET /api/report-cards/student/:studentId` - Download PDF report card

### Analytics
- `GET /api/analytics/overview`
- `GET /api/analytics/class-performance`

### Student
- `GET /api/students/profile`
- `GET /api/students/results`

## License

ISC
