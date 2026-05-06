# Express Marketplace API - Authentication & Security Testing Guide

## Base URL
- **Development**: `http://127.0.0.1:3001`
- **API Base**: `http://127.0.0.1:3001/api/v1`

## Authentication Endpoints

### TEST 1: Signup
```
POST /api/v1/users/signup
Content-Type: application/json

{
  "name": "Jeric Lique",
  "email": "jericlique@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Expected Response: 201 Created
- Returns JWT token
- Stores token in HTTP-Only Cookie
- User data (without password)
```

### TEST 2: Login
```
POST /api/v1/users/login
Content-Type: application/json

{
  "email": "jericlique@example.com",
  "password": "password123"
}

Expected Response: 200 OK
- Returns JWT token
- Stores token in HTTP-Only Cookie
- User data (without password)
```

## Product Endpoints (Secured)

### TEST 3: GET Products (No Token)
```
GET /api/v1/products
Authorization: (EMPTY - no header)

Expected Response: 401 Unauthorized
Message: "You are not logged in! Please log in to get access."
```

### TEST 4: GET Products (Valid Token)
```
GET /api/v1/products
Authorization: Bearer <token_from_login>

Expected Response: 200 OK
- Returns all products
- requestId: timestamp in ISO format
```

### TEST 5: GET Products (Invalid Token)
```
GET /api/v1/products
Authorization: Bearer invalid_token_string

Expected Response: 500 Internal Server Error / 401 Unauthorized
Message: "invalid signature" or similar JWT validation error
```

### TEST 6: GET Products (Expired Token)
```
Set JWT_EXPIRES_IN=1s in config.env, then:
- Login to get token
- Wait for token to expire
- Use expired token in Authorization header

GET /api/v1/products
Authorization: Bearer <expired_token>

Expected Response: 401 Unauthorized
Message: "jwt expired"
```

### TEST 7: GET Products (Deleted User Token)
```
- Login as user
- Get token
- Delete user account using same token
- Try to use token

GET /api/v1/products
Authorization: Bearer <deleted_user_token>

Expected Response: 401 Unauthorized
Message: "The user belonging to this token does no longer exist."
```

### TEST 8: GET Products (User Changed Password)
```
POST /api/v1/users/updateMyPassword
Authorization: Bearer <token>
{
  "passwordCurrent": "password123",
  "password": "newpassword456",
  "passwordConfirm": "newpassword456"
}

Then try using old token:
GET /api/v1/products
Authorization: Bearer <old_token>

Expected Response: 401 Unauthorized
Message: "User recently changed password! Please log in again."
```

## Product Management (Authorization)

### TEST 9: Create Normal User
```
POST /api/v1/users/signup
{
  "name": "Normal User",
  "email": "normaluser@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Expected: User created with role: "user"
```

### TEST 10: Create Admin User
```
POST /api/v1/users/signup
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Then manually update in MongoDB:
db.users.updateOne(
  { email: "admin@example.com" },
  { $set: { role: "admin" } }
)

Expected: User created with role: "admin"
```

### TEST 11: Delete Product as Normal User
```
DELETE /api/v1/products/<product_id>
Authorization: Bearer <normal_user_token>

Expected Response: 403 Forbidden
Message: "You do not have permission to perform this action"
```

### TEST 12: Delete Product as Admin User
```
DELETE /api/v1/products/<product_id>
Authorization: Bearer <admin_user_token>

Expected Response: 204 No Content
Product successfully deleted
```

## Password Management

### TEST 13: Forgot Password
```
POST /api/v1/users/forgotPassword
Content-Type: application/json

{
  "email": "jericlique@example.com"
}

Expected Response: 200 OK
Message: "Token sent to email!"
Check Mailtrap for reset token (valid for 10 minutes)
```

### TEST 14: Reset Password
```
Use token received from TEST 13 email

PATCH /api/v1/users/resetPassword/<reset_token>
Content-Type: application/json

{
  "password": "newpassword789",
  "passwordConfirm": "newpassword789"
}

Expected Response: 200 OK
- New token returned
- User can now login with new password
```

### TEST 15: Update Password (Logged In User)
```
PATCH /api/v1/users/updateMyPassword
Authorization: Bearer <token>
Content-Type: application/json

{
  "passwordCurrent": "newpassword789",
  "password": "updated123",
  "passwordConfirm": "updated123"
}

Expected Response: 200 OK
- New token returned
- Old token becomes invalid
```

## User Profile Management

### TEST 16: Update User Details
```
PATCH /api/v1/users/updateMe
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Name",
  "email": "newemail@example.com"
}

Expected Response: 200 OK
- User details updated
- Cannot update password from this endpoint
```

### TEST 17: Delete User Account
```
DELETE /api/v1/users/deleteMe
Authorization: Bearer <token>

Expected Response: 204 No Content
- User soft-deleted (active: false)
- User no longer appears in queries
```

## Security Features

### TEST 18: Cookie Storage
```
POST /api/v1/users/signup
{
  "name": "Cookie Test",
  "email": "cookietest@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Expected Response Headers:
- Set-Cookie: jwt=<token>; Path=/; Expires=<date>; HttpOnly
```

### TEST 19: Rate Limiting
```
GET /api/v1/products
Authorization: Bearer <token>

Expected Headers in Response:
- X-RateLimit-Limit: 100
- X-RateLimit-Remaining: <number>
- X-RateLimit-Reset: <timestamp>
```

### TEST 20: Helmet Security Headers
```
GET /api/v1/products
Authorization: Bearer <token>

Expected Response Headers:
- Strict-Transport-Security: max-age=31536000; includeSubDomains
- X-Content-Type-Options: nosniff
- X-DNS-Prefetch-Control: off
- X-Frame-Options: SAMEORIGIN
- X-Permitted-Cross-Domain-Policies: none
- X-XSS-Protection: 0
- X-Download-Options: noopen
- Content-Security-Policy: default-src 'self'; self-base-uri 'self'
```

### TEST 21: XSS Data Sanitization
```
POST /api/v1/users/signup
{
  "name": "<img src=x onerror='alert(XSS)'>",
  "email": "xsstest@example.com",
  "password": "password123",
  "passwordConfirm": "password123"
}

Expected: XSS tags are sanitized/removed, no script execution
Database stores: "img src=x onerror=alert(XSS)" (HTML escaped)
```

### TEST 22: HTTP Parameter Pollution (HPP)
```
GET /api/v1/products?sort=price&sort=name

Expected: Only last sort parameter value is used (name)
HPP middleware prevents parameter pollution attacks
```

## Notes

- All timestamps use ISO 8601 format
- JWT expires after 90 days by default
- Password reset tokens expire after 10 minutes
- Passwords are hashed with bcryptjs (12 rounds)
- Email sendinguses Mailtrap in development
- All sensitive data is sanitized
