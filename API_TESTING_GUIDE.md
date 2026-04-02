# User Authentication API - Quick Reference & Testing Guide

## API Base URL

```
http://localhost:8000/api/v1/auth
```

## Demo User (Pre-configured)

```
Email: demo@inventory.com
Password: Demo@12345
```

---

## Complete Signup & Login Flow (Example)

### 1. Signup

```bash
curl -X POST http://localhost:8000/api/v1/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass@123"
  }'
```

**Save this from response:**

- `email` - needed for next steps

---

### 2. Verify OTP (Check email for OTP sent)

```bash
curl -X POST http://localhost:8000/api/v1/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "123456"  # Replace with actual OTP from email
  }'
```

**Response status:** PENDING_APPROVAL

---

### 3. Admin Approves User

Use an ADMIN access token to approve:

```bash
curl -X POST http://localhost:8000/api/v1/auth/approve/USER_ID_HERE \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

**Note:**

- Replace `USER_ID_HERE` with the actual user ID
- Replace `ADMIN_ACCESS_TOKEN` with admin's access token
- To get admin token, you need an admin user in the database

---

### 4. Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass@123"
  }'
```

**Save from response:**

- `accessToken` - use for API calls (expires in 7 days)
- `refreshToken` - use to get new access token (expires in 30 days)

---

### 5. Use Access Token

```bash
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer ACCESS_TOKEN_HERE"
```

---

## Forgot Password Flow (Example)

### 1. Request Password Reset

```bash
curl -X POST http://localhost:8000/api/v1/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com"
  }'
```

---

### 2. Verify OTP (Check email)

```bash
curl -X POST http://localhost:8000/api/v1/auth/verify-forgot-password-otp \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "otp": "654321"  # From email
  }'
```

**Save from response:**

- `resetToken` - needed for password reset

---

### 3. Reset Password

```bash
curl -X POST http://localhost:8000/api/v1/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "resetToken": "RESET_TOKEN_HERE",
    "newPassword": "NewSecurePass@456"
  }'
```

---

## Token Refresh Flow

### Get New Access Token

```bash
curl -X POST http://localhost:8000/api/v1/auth/refresh-token \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "REFRESH_TOKEN_HERE"
  }'
```

**Response contains:**

- New `accessToken` valid for 7 days

---

## Quick Testing with Demo User

### Option 1: Demo Login Endpoint

```bash
curl -X POST http://localhost:8000/api/v1/auth/demo-login
```

### Option 2: Standard Login

```bash
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "demo@inventory.com",
    "password": "Demo@12345"
  }'
```

### Get Demo Config (for frontend)

```bash
curl -X GET http://localhost:8000/api/v1/auth/demo-login
```

---

## Manager Creates Account for Another User

### Manager Creates Account (needs MANAGER role + access token)

```bash
curl -X POST http://localhost:8000/api/v1/auth/create-account \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer MANAGER_ACCESS_TOKEN" \
  -d '{
    "name": "New Employee",
    "email": "newemployee@company.com",
    "password": "EmpPass@789"
  }'
```

**What happens:**

1. Account created but not approved
2. OTP sent to employee email
3. Employee verifies OTP
4. Admin approval required
5. Employee can login

---

## Admin Manages Users

### Admin Creates Manager

```bash
curl -X POST http://localhost:8000/api/v1/auth/manager \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN" \
  -d '{
    "name": "New Manager",
    "email": "manager@company.com",
    "password": "Manager@789"
  }'
```

**What happens:**

1. Admin creates a manager account directly
2. Manager is active, verified, and approved immediately
3. Notification email is sent to the new manager

### Admin Restricts User

```bash
curl -X PATCH http://localhost:8000/api/v1/auth/USER_ID_HERE/restrict \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

**What happens:**

1. User is marked inactive
2. The user cannot log in or use existing tokens

### Admin Deletes User

```bash
curl -X DELETE http://localhost:8000/api/v1/auth/USER_ID_HERE \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

**What happens:**

1. User is soft-deleted
2. Existing tokens stop working
3. User is excluded from normal user listings

### Admin Views Full Manager Details

```bash
curl -X GET http://localhost:8000/api/v1/auth/manager/MANAGER_ID_HERE/details \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

**Response includes:**

1. Manager profile
2. Categories created by the manager
3. Products created by the manager
4. Orders and order items created by the manager
5. Activity logs
6. Summary counts for products, stock, orders, and sales

---

## Get User Profile

```bash
curl -X GET http://localhost:8000/api/v1/auth/me \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

---

## Admin: Get All Users

```bash
curl -X GET http://localhost:8000/api/v1/auth/ \
  -H "Authorization: Bearer ADMIN_ACCESS_TOKEN"
```

---

## Testing Checklist

### Prerequisites

- [ ] Server is running (`npm run dev` or `npm run build && npm start`)
- [ ] MongoDB is connected
- [ ] Email is configured in .env

### Signup & Approval Flow

- [ ] Signup creates account with OTP
- [ ] Verify OTP marks user as verified
- [ ] Login fails if not approved
- [ ] Admin can approve user
- [ ] Login works after approval

### Forgot Password Flow

- [ ] Forgot password sends OTP
- [ ] Verify OTP generates reset token
- [ ] Reset password works with token
- [ ] Can login with new password

### Token Management

- [ ] Access token is 7 days
- [ ] Refresh token is 30 days
- [ ] Can refresh access token within 30 days
- [ ] Reset token is 1 hour

### Demo User

- [ ] Demo user created on startup
- [ ] Demo login works
- [ ] Demo user is already approved
- [ ] Can view demo config

### Manager Account Creation

- [ ] Manager can create accounts
- [ ] Non-manager can't create accounts
- [ ] New account requires OTP verification
- [ ] New account requires admin approval

---

## Error Handling

### Common Errors

1. **Email already registered**

   ```
   409 Conflict: "Email is already registered"
   ```

2. **Invalid OTP**

   ```
   400 Bad Request: "Invalid OTP"
   ```

3. **OTP expired**

   ```
   400 Bad Request: "OTP has expired. Please request a new one."
   ```

4. **Account not approved**

   ```
   403 Forbidden: "Your account is pending admin approval"
   ```

5. **Email not verified**

   ```
   403 Forbidden: "Please verify your email with OTP before login"
   ```

6. **Invalid credentials**

   ```
   401 Unauthorized: "Invalid email or password"
   ```

7. **Authorization required**

   ```
   401 Unauthorized: Missing authorization header
   ```

8. **Insufficient permissions**
   ```
   403 Forbidden: User role doesn't have permission
   ```

---

## API Endpoint Summary

### Public Endpoints (No Auth Required)

- `POST /signup` - User signup
- `POST /verify-otp` - Verify signup OTP
- `POST /login` - User login
- `POST /forgot-password` - Request password reset
- `POST /verify-forgot-password-otp` - Verify reset OTP
- `POST /reset-password` - Reset password
- `POST /demo-login` - Demo user login
- `GET /demo-login` - Get demo config
- `POST /refresh-token` - Refresh access token

### Protected Endpoints (Auth Required)

- `GET /me` - Get my profile (MANAGER, ADMIN)
- `POST /create-account` - Create account (MANAGER only)
- `POST /manager` - Create manager account (ADMIN only)
- `GET /` - Get all users (ADMIN only)
- `POST /approve/:userId` - Approve user (ADMIN only)
- `PATCH /:userId/restrict` - Restrict user (ADMIN only)
- `DELETE /:userId` - Delete user (ADMIN only)
- `GET /manager/:managerId/details` - View full manager details (ADMIN only)

---

## Environment Variables (Reference)

```
EXPIRES_IN=7d                          # Access token: 7 days
REFRESH_TOKEN_EXPIRES_IN=30d           # Refresh token: 30 days
RESET_PASS_TOKEN_EXPIRES_IN=1h         # Reset password token: 1 hour

DEMO_USER_EMAIL=demo@inventory.com
DEMO_USER_PASSWORD=Demo@12345

EMAIL_SENDER_EMAIL=your_email@gmail.com
EMAIL_SENDER_APP_PASS=app_password
```

---

## Password Requirements

- Minimum 8 characters
- Maximum 64 characters
- At least 1 uppercase (A-Z)
- At least 1 lowercase (a-z)
- At least 1 digit (0-9)
- At least 1 special character (!@#$%^&\*)

### Valid Example

```
SecurePass@123
NewSecurePass@456
MyP@ssw0rd!
```

---

## Useful Tools for Testing

1. **Postman** - HTTP client for API testing
2. **Insomnia** - REST client alternative
3. **curl** - Command line tool (examples provided)
4. **VS Code REST Client** - Extension for inline testing

---

## Troubleshooting

### Demo User Not Created

- Check server logs for errors
- Ensure `.env` has DEMO_USER_EMAIL and DEMO_USER_PASSWORD
- Restart server

### OTP Not Received

- Check email spam folder
- Verify EMAIL_SENDER_EMAIL and EMAIL_SENDER_APP_PASS in .env
- Check server logs for email sending errors

### Can't Login After Approval

- Verify `isApproved` is true
- Verify `isOtpVerified` is true
- Check password is correct
- Try refresh-token to test access

### MongoDB Connection Issues

- Verify DATABASE_URL in .env
- Check MongoDB cluster is accessible
- Ensure IP is whitelisted in MongoDB

---
