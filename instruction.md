You are a senior backend engineer. Build a complete, production-ready Node.js backend 
for a Result Management System (RMS) for Brighter Hope Academy, Nasarawa.

=== TECH STACK ===
- Runtime: Node.js
- Framework: Express.js
- Database: MySQL with Sequelize ORM
- Authentication: JWT (access token + refresh token)
- Password Hashing: bcrypt
- PDF Generation: Puppeteer
- Validation: express-validator
- File Uploads: Multer
- Email: Nodemailer
- Logging: Winston
- Environment Config: dotenv
- Security: helmet, cors, express-rate-limit
- Task Scheduling: node-cron (for automated backups)

=== PROJECT STRUCTURE ===
Generate the full folder structure:

rms-backend/
├── src/
│   ├── config/
│   │   ├── database.js
│   │   ├── email.js
│   │   └── logger.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Student.js
│   │   ├── Class.js
│   │   ├── ClassArm.js
│   │   ├── Subject.js
│   │   ├── AcademicSession.js
│   │   ├── Term.js
│   │   ├── Score.js
│   │   ├── Result.js
│   │   ├── AuditLog.js
│   │   └── index.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── adminController.js
│   │   ├── studentController.js
│   │   ├── teacherController.js
│   │   ├── scoreController.js
│   │   ├── resultController.js
│   │   ├── reportCardController.js
│   │   └── analyticsController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── adminRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── teacherRoutes.js
│   │   ├── scoreRoutes.js
│   │   ├── resultRoutes.js
│   │   ├── reportCardRoutes.js
│   │   ├── analyticsRoutes.js
│   │   └── index.js
│   ├── middlewares/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   ├── auditMiddleware.js
│   │   ├── errorHandler.js
│   │   └── validateRequest.js
│   ├── services/
│   │   ├── resultService.js
│   │   ├── pdfService.js
│   │   ├── emailService.js
│   │   └── backupService.js
│   ├── utils/
│   │   ├── gradeCalculator.js
│   │   ├── positionCalculator.js
│   │   ├── responseHelper.js
│   │   └── constants.js
│   ├── jobs/
│   │   └── backupJob.js
│   └── app.js
├── templates/
│   └── reportCard.html
├── logs/
├── backups/
├── .env.example
├── .gitignore
├── package.json
└── server.js

=== DATABASE MODELS ===

Build all Sequelize models with full associations:

1. User
   - id (UUID, PK)
   - firstName, lastName, email (unique), password (hashed)
   - role: ENUM('admin', 'teacher', 'student', 'parent')
   - phone, profilePhoto
   - isActive (boolean, default true)
   - lastLogin, passwordResetToken, passwordResetExpires
   - timestamps (createdAt, updatedAt)

2. Student
   - id (UUID, PK)
   - userId (FK → User)
   - admissionNumber (unique)
   - dateOfBirth, gender, address, stateOfOrigin
   - classId (FK → Class), classArmId (FK → ClassArm)
   - parentId (FK → User where role=parent)
   - admissionDate, isActive
   - timestamps

3. Class
   - id, name (e.g. JSS1, JSS2, SS1), level: ENUM('junior','senior')
   - timestamps

4. ClassArm
   - id, name (e.g. A, B, C), classId (FK → Class)
   - teacherId (FK → User, class teacher)
   - timestamps

5. Subject
   - id, name, code (unique), classId (FK → Class)
   - teacherId (FK → User)
   - isActive
   - timestamps

6. AcademicSession
   - id, name (e.g. 2024/2025), startDate, endDate
   - isCurrent (boolean)
   - timestamps

7. Term
   - id, name: ENUM('First Term','Second Term','Third Term')
   - sessionId (FK → AcademicSession)
   - startDate, endDate, isCurrent (boolean)
   - timestamps

8. Score
   - id (UUID, PK)
   - studentId (FK → Student)
   - subjectId (FK → Subject)
   - termId (FK → Term)
   - sessionId (FK → AcademicSession)
   - classId (FK → Class)
   - firstCA (max 10), secondCA (max 10), assignment (max 10)
   - exam (max 70)
   - total (computed: firstCA + secondCA + assignment + exam, max 100)
   - enteredBy (FK → User, teacher)
   - isPublished (boolean)
   - timestamps

9. Result
   - id (UUID, PK)
   - studentId, termId, sessionId, classId
   - totalScore, averageScore
   - position (integer)
   - outOf (total students in class)
   - principalRemark, teacherRemark
   - isPublished (boolean)
   - timestamps

10. AuditLog
    - id, userId (FK → User), action (string)
    - entity (e.g. 'Score', 'Result')
    - entityId, oldValues (JSON), newValues (JSON)
    - ipAddress, userAgent
    - timestamps

=== AUTHENTICATION MODULE ===

Implement these endpoints fully:

POST /api/auth/login
- Accept email + password
- Return accessToken (expires 1h) + refreshToken (expires 7d)
- Save lastLogin on User
- Return user object (no password)

POST /api/auth/refresh-token
- Validate refreshToken
- Return new accessToken

POST /api/auth/logout
- Invalidate refresh token

POST /api/auth/forgot-password
- Generate reset token, save hash to DB, send reset email

POST /api/auth/reset-password/:token
- Validate token, hash new password, save

GET /api/auth/me
- Return current authenticated user profile

=== ROLE-BASED ACCESS CONTROL (RBAC) ===

Four roles with strict permission guards:

ADMIN:
- Full system access
- Manage users, sessions, terms, classes, arms, subjects
- Publish/unpublish results
- View all analytics
- Access audit logs

TEACHER:
- Enter and edit scores ONLY for their assigned subjects and classes
- View results for their classes
- Cannot edit scores after admin locks the term

STUDENT:
- View only their own published results and report cards
- Cannot see other students' data

PARENT:
- View only their linked child's published results and report cards

Implement roleMiddleware.js that accepts array of allowed roles:
e.g. authorize('admin', 'teacher')

=== SCORE ENTRY MODULE ===

POST /api/scores
- Validate: teacher can only enter scores for assigned subject+class
- Validate score ranges: firstCA(0-10), secondCA(0-10), assignment(0-10), exam(0-70)
- Auto-calculate total
- Create AuditLog entry for every score creation/update
- Prevent entry if term is locked by admin

PUT /api/scores/:id
- Same validations
- Record old and new values in AuditLog

GET /api/scores?classId=&subjectId=&termId=
- Return all scores for a subject/class/term (teacher view)

=== RESULT PROCESSING ENGINE ===

This is the most critical module. Build resultService.js with:

function computeClassResults(classId, termId, sessionId):

1. Fetch all students in the class
2. For each student, fetch all their scores for the term
3. For each score compute:
   - total = firstCA + secondCA + assignment + exam
   - grade using this scale:
     A1: 75-100 (Excellent)
     B2: 70-74  (Very Good)
     B3: 65-69  (Good)
     C4: 60-64  (Credit)
     C5: 55-59  (Credit)
     C6: 50-54  (Credit)
     D7: 45-49  (Pass)
     E8: 40-44  (Pass)
     F9: 0-39   (Fail)
   - remark based on grade

4. For each student compute:
   - totalScore = sum of all subject totals
   - averageScore = totalScore / numberOfSubjects (2 decimal places)
   - teacherRemark based on average:
     85-100: "Excellent performance, keep it up"
     70-84:  "Very good performance"
     55-69:  "Good performance, room for improvement"
     40-54:  "Fair performance, needs to work harder"
     0-39:   "Poor performance, needs serious attention"
   - principalRemark based on same scale (different text)

5. Rank all students by averageScore descending:
   - Assign position (handle ties: same score = same position)
   - outOf = total number of students in class

6. Save all computed Results to DB
7. Return summary

POST /api/results/compute
- Body: { classId, termId, sessionId }
- Admin only
- Call resultService.computeClassResults()

POST /api/results/publish
- Body: { classId, termId, sessionId }
- Set isPublished=true on all Results and Scores
- Students/Parents can now view

GET /api/results/student/:studentId?termId=&sessionId=
- Return full result with all subject scores, grades, position, remarks

=== REPORT CARD MODULE ===

Build pdfService.js using Puppeteer:

function generateReportCard(studentId, termId, sessionId):
1. Fetch student details (name, class, admission number, photo)
2. Fetch all scores + grades for the term
3. Fetch result (position, average, remarks)
4. Inject into reportCard.html template
5. Use Puppeteer to render HTML → PDF
6. Return PDF buffer

Also build templates/reportCard.html:
- School header with name "Brighter Hope Academy, Nasarawa"
- Student info section (name, class, arm, session, term)
- Scores table: Subject | 1st CA | 2nd CA | Assgn | Exam | Total | Grade | Remark
- Summary section: Total Score | Average | Position | Out of
- Teacher Remark | Principal Remark
- Signature lines
- Professional styling with school colors

GET /api/report-cards/student/:studentId?termId=&sessionId=
- Generate and stream PDF to client
- Headers: Content-Type: application/pdf

GET /api/report-cards/class/:classId?termId=&sessionId=
- Admin only
- Generate one PDF with all students' report cards (merged)
- Use Puppeteer multipage

=== ANALYTICS MODULE ===

GET /api/analytics/overview?sessionId=&termId=
- Total students, total teachers, total subjects
- Overall pass rate (students with average ≥ 40)
- Overall fail rate

GET /api/analytics/class-performance?classId=&termId=&sessionId=
- Class average score
- Highest score, lowest score
- Pass/fail count and percentages
- Top 5 students

GET /api/analytics/subject-performance?subjectId=&termId=&sessionId=
- Subject average
- Highest, lowest score
- Grade distribution (count per grade A1-F9)
- Pass rate for the subject

GET /api/analytics/student-progress/:studentId?sessionId=
- Performance across all 3 terms of the session
- Subject-by-subject trend

=== STUDENT MANAGEMENT MODULE ===

POST /api/admin/students — Create student + linked user account
GET /api/admin/students — List with filters (class, arm, session)
GET /api/admin/students/:id — Full student profile
PUT /api/admin/students/:id — Update student details
DELETE /api/admin/students/:id — Soft delete (set isActive=false)

POST /api/admin/students/promote
- Body: { classId, fromTermId, toClassId }
- Bulk promote all active students in a class to the next class
- Create audit log

GET /api/admin/students/search?q= — Search by name or admission number

=== ACADEMIC SETUP MODULE ===

Full CRUD for:
- POST/GET/PUT/DELETE /api/admin/sessions
- POST/GET/PUT/DELETE /api/admin/terms
- POST/GET/PUT/DELETE /api/admin/classes
- POST/GET/PUT/DELETE /api/admin/class-arms
- POST/GET/PUT/DELETE /api/admin/subjects

POST /api/admin/sessions/:id/set-current — Mark a session as current
POST /api/admin/terms/:id/set-current — Mark a term as current
POST /api/admin/terms/:id/lock — Lock a term (prevent score editing)
POST /api/admin/terms/:id/unlock — Unlock a term

=== AUDIT LOG MODULE ===

GET /api/admin/audit-logs
- Admin only
- Filters: userId, entity, action, dateFrom, dateTo
- Pagination
- Shows who changed what score, when, old vs new values

=== SECURITY IMPLEMENTATION ===

1. Use helmet() for HTTP security headers
2. Use cors() — restrict to frontend domain in production
3. Rate limiting:
   - /api/auth/login: max 5 requests per 15 minutes per IP
   - Global: 100 requests per 15 minutes per IP
4. JWT secret in .env, never hardcoded
5. All passwords hashed with bcrypt (salt rounds: 12)
6. SQL injection protection via Sequelize parameterized queries
7. Input validation on every endpoint using express-validator
8. Role checks on every protected route
9. Students/Parents can ONLY access their own data (enforce in query layer)

=== ERROR HANDLING ===

Build a global errorHandler.js middleware:
- Catch all unhandled errors
- Return consistent JSON format:
  {
    success: false,
    message: "Error message",
    errors: [] (validation errors array),
    stack: (only in development)
  }

All success responses use responseHelper.js:
  {
    success: true,
    message: "...",
    data: {}
  }

=== AUTOMATED BACKUP ===

Build backupJob.js using node-cron:
- Schedule: Every day at 2:00 AM
- Export full MySQL database using mysqldump
- Save to /backups/backup-YYYY-MM-DD.sql
- Keep last 30 backups, delete older ones
- Log backup status with Winston

=== ENVIRONMENT VARIABLES (.env.example) ===

NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=brighter_hope_rms
DB_USER=root
DB_PASSWORD=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES=1h
JWT_REFRESH_EXPIRES=7d
EMAIL_HOST=
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASS=
EMAIL_FROM=noreply@brighterhope.edu.ng
CLIENT_URL=http://localhost:3000
BACKUP_PATH=./backups

=== PACKAGE.JSON SCRIPTS ===

"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "db:migrate": "sequelize db:migrate",
  "db:seed": "sequelize db:seed:all",
  "db:reset": "sequelize db:drop && sequelize db:create && sequelize db:migrate && sequelize db:seed:all"
}

=== SEED DATA ===

Create seeders for:
1. One Admin user (email: admin@brighterhope.edu.ng, password: Admin@1234)
2. Academic session (2024/2025) with 3 terms
3. Classes: JSS1, JSS2, JSS3, SS1, SS2, SS3 with arms A and B each
4. Sample subjects per class
5. Two teacher users linked to subjects
6. Five sample students per class with linked parent users

=== FINAL REQUIREMENTS ===

- Every file must be fully written out — no placeholders or TODOs
- All models must have proper Sequelize associations (hasMany, belongsTo, etc.)
- All routes must be registered in src/routes/index.js
- server.js must initialize DB connection, sync models, start server
- Include a README.md with setup instructions and all API endpoints documented
- The result computation logic must be mathematically correct and handle edge cases 
  (student with missing scores, ties in position, zero scores)
- Code must be clean, commented, and follow MVC pattern strictly
