# User Authentication Module Documentation

## Overview

The User Authentication Module provides a comprehensive authentication system with the following features:

- Account signup with OTP verification
- Admin approval workflow
- Forgot password with OTP reset
- JWT-based token management (Access token: 7 days, Refresh token: 30 days)
- Demo user for testing
- Manager-only account creation

## Authentication Flows

### 1. Account Signup Flow

#### Step 1: User Signup

**Endpoint:** `POST /api/v1/auth/signup`

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

**Password Requirements:**

- Minimum 8 characters
- Maximum 64 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

**Response:**

```json
{
  "statusCode": 201,
  "success": true,
  "message": "Account created successfully. Please verify your email with the OTP sent to your email address.",
  "data": {
    "message": "Account created successfully. Please verify your email with the OTP sent to your email address.",
    "email": "john@example.com",
    "expiresIn": "10 minutes"
  }
}
```

**What Happens:**

- User account is created with `isOtpVerified: false` and `isApproved: false`
- OTP is generated and sent to user's email
- OTP valid for 10 minutes

#### Step 2: Verify OTP

**Endpoint:** `POST /api/v1/auth/verify-otp`

**Request Body:**

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Email verified successfully. Your account is pending admin approval.",
  "data": {
    "message": "Email verified successfully. Your account is pending admin approval.",
    "email": "john@example.com",
    "status": "PENDING_APPROVAL"
  }
}
```

**What Happens:**

- User's `isOtpVerified` is set to `true`
- Account is pending admin approval
- OTP code is cleared from database

#### Step 3: Admin Approves User

**Endpoint:** `POST /api/v1/auth/approve/:userId`

**Headers:**

- `Authorization: Bearer <admin-access-token>`

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "User approved successfully",
  "data": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "MANAGER",
    "isActive": true,
    "isApproved": true,
    "isOtpVerified": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

**What Happens:**

- User's `isApproved` is set to `true`
- User can now login

#### Step 4: User Login

**Endpoint:** `POST /api/v1/auth/login`

**Request Body:**

```json
{
  "email": "john@example.com",
  "password": "SecurePass@123"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "user-id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "MANAGER",
      "isActive": true,
      "isApproved": true,
      "isOtpVerified": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

**Requirements:**

- User must be `isOtpVerified: true`
- User must be `isApproved: true`
- User must be `isActive: true`

---

### 2. Forgot Password Flow

#### Step 1: Request Password Reset

**Endpoint:** `POST /api/v1/auth/forgot-password`

**Request Body:**

```json
{
  "email": "john@example.com"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "OTP has been sent to your email address",
  "data": {
    "email": "john@example.com"
  }
}
```

**What Happens:**

- OTP is generated and sent to user's email
- OTP valid for 10 minutes
- `otpCode` stored in User model with expiry time

#### Step 2: Verify Forgot Password OTP

**Endpoint:** `POST /api/v1/auth/verify-forgot-password-otp`

**Request Body:**

```json
{
  "email": "john@example.com",
  "otp": "123456"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "OTP verified successfully. You can now reset your password.",
  "data": {
    "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**What Happens:**

- OTP is verified
- `resetToken` generated (JWT token with 1-hour expiry)
- `otpCode` is cleared from database

#### Step 3: Reset Password

**Endpoint:** `POST /api/v1/auth/reset-password`

**Request Body:**

```json
{
  "email": "john@example.com",
  "resetToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "newPassword": "NewSecurePass@456"
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Password reset successfully. You can now login with your new password."
}
```

**What Happens:**

- Password is updated in database
- Reset token is invalidated

---

### 3. Token Management

#### Refresh Access Token

**Endpoint:** `POST /api/v1/auth/refresh-token`

**Request Body:**

```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Access token refreshed",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Token Details:**

- **Access Token Expiry:** 7 days
- **Refresh Token Expiry:** 30 days
- **Reset Password Token Expiry:** 1 hour

---

### 4. Demo User

#### Demo Login (Auto)

**Endpoint:** `POST /api/v1/auth/demo-login`

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Demo login successful",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "demo-user-id",
      "name": "Demo Manager",
      "email": "demo@inventory.com",
      "role": "MANAGER",
      "isActive": true,
      "isApproved": true,
      "isOtpVerified": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
}
```

**Demo Credentials:**

- Email: `demo@inventory.com`
- Password: `Demo@12345`

**Auto-Initialization:**

- Demo user is automatically created on first server startup if it doesn't exist
- User is already approved and verified for immediate testing

#### Get Demo Login Config

**Endpoint:** `GET /api/v1/auth/demo-login`

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Demo login metadata for frontend",
  "data": {
    "email": "demo@inventory.com",
    "loginEndpoint": "http://localhost:8000/api/v1/auth/login",
    "demoLoginEndpoint": "http://localhost:8000/api/v1/auth/demo-login",
    "redirectAfterLogin": "/dashboard"
  }
}
```

---

### 5. Manager-Only Account Creation

#### Create Account (Manager Only)

**Endpoint:** `POST /api/v1/auth/create-account`

**Headers:**

- `Authorization: Bearer <manager-access-token>`

**Request Body:**

```json
{
  "name": "New User",
  "email": "newuser@example.com",
  "password": "SecurePass@789"
}
```

**Response:**

```json
{
  "statusCode": 201,
  "success": true,
  "message": "Account created successfully. OTP has been sent to the user's email.",
  "data": {
    "message": "Account created successfully. OTP has been sent to the user's email.",
    "email": "newuser@example.com",
    "userId": "new-user-id",
    "expiresIn": "10 minutes"
  }
}
```

**What Happens:**

- Manager creates account for another user
- New user follows the same OTP verification → Admin approval → Login flow
- OTP is sent to the new user's email

---

### 6. User Profile

#### Get My Profile

**Endpoint:** `GET /api/v1/auth/me`

**Headers:**

- `Authorization: Bearer <access-token>`

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "user-id",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "MANAGER",
    "isActive": true,
    "isApproved": true,
    "isOtpVerified": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

---

### 7. User Management (Admin Only)

#### Get All Users

**Endpoint:** `GET /api/v1/auth/`

**Headers:**

- `Authorization: Bearer <admin-access-token>`

**Response:**

```json
{
  "statusCode": 200,
  "success": true,
  "message": "Users retrieved successfully",
  "data": [
    {
      "id": "user-id-1",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "MANAGER",
      "isActive": true,
      "isApproved": true,
      "isOtpVerified": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

---

## Error Responses

### Common Error Codes

**400 Bad Request:**

```json
{
  "statusCode": 400,
  "success": false,
  "message": "OTP has expired. Please request a new one."
}
```

**401 Unauthorized:**

```json
{
  "statusCode": 401,
  "success": false,
  "message": "Invalid email or password"
}
```

**403 Forbidden:**

```json
{
  "statusCode": 403,
  "success": false,
  "message": "Your account is pending admin approval"
}
```

**404 Not Found:**

```json
{
  "statusCode": 404,
  "success": false,
  "message": "User not found"
}
```

**409 Conflict:**

```json
{
  "statusCode": 409,
  "success": false,
  "message": "Email is already registered"
}
```

---

## User Model Fields

The User model includes the following authentication-related fields:

```
- id: String (Primary Key)
- name: String
- email: String (Unique)
- passwordHash: String
- role: UserRole (ADMIN | MANAGER)
- isActive: Boolean (default: true)
- isApproved: Boolean (default: false) - Admin approval required
- isOtpVerified: Boolean (default: false) - Email OTP verification
- otpCode: String (nullable) - Current OTP
- otpExpiresAt: DateTime (nullable) - OTP expiry time
- passwordResetToken: String (nullable) - For forgot password flow
- passwordResetTokenExpiresAt: DateTime (nullable) - Reset token expiry
- createdAt: DateTime
- updatedAt: DateTime
```

---

## Environment Variables

Required environment variables in `.env`:

```
# JWT Configuration
JWT_SECRET=your_jwt_secret_key
EXPIRES_IN=7d                           # Access token expiry (7 days)
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRES_IN=30d            # Refresh token expiry (30 days)
RESET_PASS_TOKEN=your_reset_token_secret
RESET_PASS_TOKEN_EXPIRES_IN=1h          # Reset password token expiry (1 hour)

# Email Configuration
EMAIL_SENDER_EMAIL=your_email@gmail.com
EMAIL_SENDER_APP_PASS=your_app_password

# Demo User Configuration
DEMO_USER_EMAIL=demo@inventory.com
DEMO_USER_PASSWORD=Demo@12345
```

---

## Flow Diagram

### Signup to Login Flow

```
User Signup
    ↓
Send OTP Email
    ↓
User Verifies OTP
    ↓
Account Pending Admin Approval
    ↓
Admin Approves User
    ↓
User Can Login
```

### Forgot Password Flow

```
Forgot Password Request
    ↓
Send OTP Email
    ↓
Verify OTP
    ↓
Generate Reset Token
    ↓
Reset Password
    ↓
User Can Login with New Password
```

---

## Security Considerations

1. **OTP Expiry:** OTPs expire after 10 minutes
2. **Password Reset Token Expiry:** Reset tokens expire after 1 hour
3. **Access Token Validity:** 7 days
4. **Password Requirements:** Strong password policy enforced
5. **Email Verification:** Required before login
6. **Admin Approval:** Required for account activation
7. **TTL Indexes:** Automatically delete expired OTPs and reset tokens

---

## Testing with Demo User

1. Get demo user credentials: `GET /api/v1/auth/demo-login`
2. Login with demo credentials: `POST /api/v1/auth/demo-login`
3. Use the returned access token to access protected routes
4. Use the refresh token to get a new access token when expired

---

## Future Enhancements

- Email verification email templates
- SMS OTP option
- Two-factor authentication (2FA)
- OAuth integration (Google, GitHub)
- Account deactivation/deletion
- Password change (authenticated users)
- Account lockout after failed login attempts
