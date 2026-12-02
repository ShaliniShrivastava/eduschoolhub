# EduSchoolHub — Backend

> Backend development documentation for EduSchoolHub, a multi-tenant School Management SaaS platform.

## 1. Project Overview

EduSchoolHub is a multi-tenant School Management SaaS platform. Its backend provides authentication, session management, role-based access, public website content management, contact enquiries, demo requests, Super Admin statistics, school creation and subscription plan configuration.

**Backend stack:** Node.js, Express.js, MongoDB, Mongoose  
**API testing:** Postman  
**Authentication:** JWT, HTTP-only cookies and Google OAuth

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | REST API framework |
| MongoDB | Database |
| Mongoose | Data modelling and database operations |
| JWT | Authentication and session management |
| Bcrypt | Password hashing |
| Nodemailer | Email notifications and OTP delivery |
| Google OAuth | Google authentication |
| Helmet | HTTP security headers |
| CORS | Cross-origin request configuration |

## 3. Application Structure

The backend follows a modular structure: models define data, controllers implement business logic, routes expose endpoints, validators check incoming data, and middleware handles authentication and authorization.

```text
server/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── validators/
├── scripts/
├── server.js
├── package.json
└── .env
```

This is a high-level overview; individual module files are listed in the relevant sections. The application uses a single `server.js` entry point.

## 4. Main Modules

### 4.1 Authentication & User Management

Provides account registration, login, Google authentication, profile management and password operations.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register a School Admin account |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/super-admin/login` | Super Admin login |
| POST | `/api/auth/google/register` | Register using Google |
| POST | `/api/auth/google/login` | Login using a linked Google account |
| POST | `/api/auth/google/link` | Link a Google account |
| GET | `/api/auth/me` | Get the authenticated user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |
| POST | `/api/auth/logout` | Clear authentication cookies |
| POST | `/api/auth/forgot-password` | Request a password-reset OTP |
| POST | `/api/auth/reset-password` | Reset password using OTP |
| POST | `/api/auth/refresh` | Refresh the access token |

**Super Admin setup**

- Initial Super Admin creation is handled by `scripts/createSuperAdmin.js`.
- Required environment variables: `SUPER_ADMIN_NAME`, `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD`.
- Run the configured script with `npm run create:super-admin`.

**Password recovery**

- Generates a six-digit OTP and sends it by email.
- Stores the OTP as a SHA-256 hash.
- OTP expires after 10 minutes.
- Allows up to five verification attempts.
- Passwords are hashed using bcrypt.

### 4.2 Session Management

Authentication uses JWTs stored in HTTP-only cookies.

| Token / setting | Validity |
|---|---|
| Access token | 15 minutes |
| Refresh token without Remember Me | 12 hours |
| Refresh token with Remember Me | 7 days |

The refresh endpoint verifies the refresh token, user identity, account status and role before issuing a new access token. Refreshing an access token does not extend the original refresh-token expiry.

### 4.3 Main Website Content Management

Main Website APIs are consolidated under `/api/main-website`.

The content management workflow supports five website sections: Home, About, Features, Modules and Pricing.

**Content workflow**

1. Super Admin retrieves the current content.
2. Super Admin saves changes as a draft.
3. The draft is published when ready.
4. Public APIs return published content.

The `MainWebsiteContent` model stores page identity, draft content, published content, the updating Super Admin and the publication timestamp.

**Pricing content endpoints**

| Method | Endpoint | Access / purpose |
|---|---|---|
| GET | `/api/main-website/pricing` | Public: get published pricing content |
| GET | `/api/main-website/pricing/admin` | Super Admin: get pricing content for administration |
| PUT | `/api/main-website/pricing/draft` | Super Admin: save pricing draft |
| POST | `/api/main-website/pricing/publish` | Super Admin: publish pricing draft |

Pricing content management is separate from the subscription `Plan` model. Pricing API Postman verification and frontend integration were still pending in the latest recorded status.

### 4.4 Contact Enquiries

Contact enquiries are validated and stored in MongoDB. The existing Nodemailer service is used for notifications, with `SUPER_ADMIN_EMAIL` configured as the notification recipient. Enquiries are saved before email delivery is attempted.

Recorded capabilities include:
- Submit a contact enquiry.
- Retrieve a user's own enquiries.
- Super Admin retrieval and management.
- Retrieve an individual enquiry.
- Track enquiry status, including submitted, seen and replied/resolved states as implemented.
- Rate limiting: five submissions per 15 minutes.

**Submission endpoint:** `POST /api/contact`

### 4.5 Demo Requests

Demo requests capture school and contact information, student strength, role, online/offline preference, preferred date and time, and a message.

**Base endpoint:** `/api/main-website/demo`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/main-website/demo` | Submit a demo request |
| GET | `/api/main-website/demo` | Get all demo requests (Super Admin) |
| GET | `/api/main-website/demo/my-requests` | Get the logged-in user's requests |
| GET | `/api/main-website/demo/:id` | Get a request by ID |
| POST | `/api/main-website/demo/:id/send-details` | Send demo details email |
| DELETE | `/api/main-website/demo/:id` | Delete a request (Super Admin) |

**Demo request statuses**

- `pending` — newly submitted
- `seen` — viewed by Super Admin
- `contacted` — demo details email sent successfully
- `scheduled` — demo scheduled
- `completed` — demo conducted
- `cancelled` — request cancelled

When Super Admin opens a pending request, its status changes to `seen` and the view timestamp is recorded. Sending demo details updates the status to `contacted` only after successful email delivery and records `contactedAt`.

The model also records fields such as `seenAt`, `scheduledAt`, `adminNotes` and `emailNotificationSent`.

### 4.6 Super Admin Dashboard Statistics

**Endpoint:** `GET /api/superadmin/statistics`  
**Access:** Super Admin only

The statistics controller uses MongoDB count queries and aggregation across:
- Users: total, role-wise, active/inactive and profile completion counts.
- Contact enquiries: total, status, interested plan and billing preference breakdowns.
- Demo requests: total, status and online/offline preference breakdowns.
- Main Website content: total pages, published pages and pages with drafts.

School statistics were excluded from the initial statistics scope and were to be added after the School module was finalized.

### 4.7 School Management

School creation is designed as a five-step workflow managed by Super Admin.

| Step | Information collected |
|---|---|
| 1. Basic Information | School name/code, board, medium, school type, established year, classes, logo and academic session |
| 2. Contact & Address | Contact numbers, official email, contact person, address, city, state, PIN code and country |
| 3. Plan & Features | Selected plan, billing cycle, subscription type and features |
| 4. Domain & Admin Access | Subdomain, custom domain, school panel URL and School Admin credentials |
| 5. Review & Confirmation | Review information and confirm school creation |

**School creation implementation**

- Validates all five workflow steps.
- Checks duplicate School Codes and subdomains.
- Creates the School Admin account and hashes the password using bcrypt.
- Retrieves the selected active Plan from the database.
- Creates the school's Subscription using the selected plan configuration.
- Uses a MongoDB transaction to create the School, User and Subscription together.
- Generates the School Panel URL.

**School Management endpoints**

Base endpoint: `/api/schools`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/schools` | Create a school |
| GET | `/api/schools` | Get all schools |
| GET | `/api/schools/stats` | Get school statistics |
| GET | `/api/schools/:id` | Get a school by ID |
| PUT | `/api/schools/:id` | Update a school |
| PATCH | `/api/schools/:id/status` | Update school status |
| POST | `/api/schools/validate/:step` | Validate a creation step |

**Access:** Super Admin only.

### 4.8 Dynamic Plan Management

The `Plan` model stores configurable subscription plans. The currently supported plan names are `Basic`, `Professional` and `Premium`.

Plan configuration includes description, monthly and yearly billing options, price and currency, feature availability, feature limits, display sort order and active/inactive status.

**Configurable features**

Students, Teachers, Attendance, Homework, Exams, Reports, Fees, Transport, Library, Custom Domain and Analytics.

**Plan Management endpoints**

Base endpoint: `/api/plans`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/plans` | Create a plan |
| GET | `/api/plans` | Get all plans |
| GET | `/api/plans/active` | Get active plans |
| GET | `/api/plans/:id` | Get a plan by ID |
| PUT | `/api/plans/:id` | Update a plan |
| PATCH | `/api/plans/:id/toggle-status` | Toggle active/inactive status |

The toggle endpoint requires no request body. Each request switches the plan's `isActive` value.

Plan APIs are protected by authentication and Super Admin role authorization.

### 4.9 Subscription Data Model

The `Subscription` model stores each school's subscription information, including the selected plan, billing cycle, subscription duration, amount, dates, status, payment information, feature overrides and payment history.

A new subscription record is created for a school during the School Creation workflow. Dedicated Subscription Management APIs for retrieval, renewal and payment workflows were not yet implemented in the recorded development status.

## 5. Key Backend Files

| File | Responsibility |
|---|---|
| `server.js` | Application entry point and route registration |
| `config/db.js` | MongoDB connection |
| `models/User.js` | User accounts and roles |
| `models/School.js` | School data |
| `models/Plan.js` | Subscription plan definitions |
| `models/Subscription.js` | School subscription records |
| `controllers/planController.js` | Plan business logic |
| `controllers/schoolController.js` | School management logic |
| `validators/planValidator.js` | Plan request validation |
| `validators/schoolValidator.js` | School workflow validation |
| `routes/planRoutes.js` | Plan API routes |
| `routes/schoolRoutes.js` | School API routes |
| `services/emailService.js` | Email delivery |

Other modules maintain their own model, controller and route files.

## 6. Security & Authorization

- Bcrypt password hashing.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Authentication and role-based authorization middleware.
- Google ID token verification.
- Hashed OTP storage, expiry and attempt limits.
- Authentication and submission rate limiting.
- Helmet security headers.
- CORS configuration.
- Environment-based secret management.
- Sensitive fields excluded from public user responses.

Administrative school and plan management endpoints are restricted to the Super Admin role.

## 7. Environment Configuration

Create `server/.env` and configure the variables required by the enabled services.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

CLIENT_URL=http://localhost:5173

SUPER_ADMIN_NAME=Your Super Admin Name
SUPER_ADMIN_EMAIL=your_admin_email
SUPER_ADMIN_PASSWORD=your_password

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email_address
SMTP_PASS=your_email_app_password
SMTP_FROM=EduSchoolHub <your_email_address>
```

Use the actual variable names required by the project configuration. Never commit `.env` files, email app passwords or production secrets to GitHub.

## 8. Run the Backend Locally

```bash
cd server
npm install
```

Configure the environment variables, then start the backend using the script defined in `package.json`. For a project with a `dev` script:

```bash
npm run dev
```

**Local API base URL:**

```text
http://localhost:5000/api
```

## 9. API Testing

Postman is used for backend API testing.

For protected APIs, authenticate as the appropriate user and send the configured authentication cookie or token according to the existing middleware.

An implemented route should not be considered verified until its request and expected response have been tested.

