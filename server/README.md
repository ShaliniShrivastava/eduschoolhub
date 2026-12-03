# EduSchoolHub – Backend README

## 1. Project Overview

EduSchoolHub is a multi-tenant School Management SaaS platform. Each school has its own separate data and management system.

**Technology Stack**
- Node.js and Express.js
- MongoDB and Mongoose
- React and Vite (Frontend)
- JWT Authentication
- Google OAuth
- Bcrypt
- Nodemailer
- Postman

## 2. Backend Folder Structure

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

The backend uses a single `server.js` entry point.

## 3. Main Backend Modules

### 3.1 Authentication & User Management

- User registration and login
- Super Admin login
- Google registration and login
- Google account linking
- Profile management
- Change and reset password
- OTP verification
- JWT access and refresh tokens
- Logout and session management

### 3.2 School Admin Invitation System

Super Admin can invite a School Admin through email.

**Invitation workflow:**

1. Super Admin sends an invitation.
2. School Admin receives an invitation link.
3. Invitation token is verified.
4. School Admin enters username and password.
5. Accept Invitation creates the account.
6. School Admin can log in.

**Invitation validity:** 24 hours.

**APIs tested:**
- Send Invitation
- Get All Invitations
- Resend Invitation
- Cancel Invitation
- Verify Invitation
- Accept Invitation

### 3.3 Google Authentication

Supports:
- Google Register
- Google Login
- Google Account Linking

For Postman testing, the Google ID token is obtained from the frontend using:

```javascript
credentialResponse.credential
```

The token is then sent to the backend for verification.

### 3.4 Main Website Management

Base URL: `/api/main-website`

Super Admin can manage:
- Home
- About
- Features
- Modules
- Pricing

Content workflow:
1. Fetch existing content.
2. Save changes as a draft.
3. Publish the draft.
4. Display published content on the public website.

A consolidated `mainWebsiteService.js` has been prepared for all seven Main Website controllers:

- Home
- About
- Features
- Modules
- Pricing
- Contact
- Demo

Controller integration and service testing are pending.

### 3.5 Contact Enquiries

Base URL: `/api/contact`

- Submit contact enquiries
- View user enquiries
- Super Admin enquiry management
- Track enquiry status
- Send email notifications

### 3.6 Demo Requests

Base URL: `/api/main-website/demo`

- Submit demo requests
- View all requests
- View personal requests
- View individual requests
- Send demo details through email
- Delete requests
- Track request status

### 3.7 Super Admin Dashboard

Endpoint: `GET /api/superadmin/statistics`

Provides statistics related to:
- Users
- Contact enquiries
- Demo requests
- Main Website content

### 3.8 School Management

Base URL: `/api/schools`

Super Admin can:
- Create schools using a five-step process
- Validate school information
- View and update school records
- Manage school status
- View school statistics

School creation also creates the initial subscription and School Admin account through the earlier creation workflow. The separate invitation workflow is also implemented.

### 3.9 Plan Management

Base URL: `/api/plans`

- Create plans
- View all plans
- View active plans
- Update plans
- Activate or deactivate plans

Plans support monthly and yearly billing with configurable features.

### 3.10 Subscription Management

The Subscription model stores:
- School and selected plan
- Billing cycle and duration
- Amount and subscription dates
- Subscription status
- Payment information
- Feature overrides

Initial subscription creation is handled during school creation. Dedicated subscription management APIs remain pending.

## 4. Services

```text
services/
├── auth/
│   ├── authService.js
│   ├── emailService.js
│   ├── googleAuthService.js
│   └── sessionService.js
└── mainWebsiteService.js
```

`mainWebsiteService.js` contains the prepared database operations for Home, About, Features, Modules, Pricing, Contact and Demo.

Email functionality uses the existing `auth/emailService.js`.

## 5. Postman API Organization

APIs are organized into these collections/folders:

- Main Website
- Authentication
- Super Admin
- Public APIs
  - School Admin Invitation
- School Website
- School Portal

Postman is used to test API requests, authentication, validation and responses.

## 6. Database Configuration

Both projects should use separate MongoDB databases:

| Project | Database |
|---|---|
| EduSchoolHub | `eduschoolhub_db` |
| Shalene | `shalene_db` |

**Important:** Verify the database connection before changing or deleting data. Always take a backup first.

## 7. Security

- Bcrypt password hashing
- JWT authentication
- HTTP-only cookies
- Role-based authorization
- Google token verification
- OTP expiry and attempt limits
- Rate limiting
- Helmet security headers
- CORS configuration
- Environment variables for sensitive information

## 8. Environment Configuration

Create a `.env` file inside the server folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret
JWT_REFRESH_SECRET=your_refresh_secret

CLIENT_URL=http://localhost:5173

SUPER_ADMIN_NAME=Your Name
SUPER_ADMIN_EMAIL=your_email
SUPER_ADMIN_PASSWORD=your_password

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=your_email
SMTP_PASS=your_app_password
```

Never upload `.env` or secret credentials to GitHub.

## 9. Run Backend Locally

```bash
cd server
npm install
npm run dev
```

Local API URL:

```text
http://localhost:5000/api
```

