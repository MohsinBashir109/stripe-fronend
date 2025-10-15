# API Usage Guide

This guide explains how to use the authentication API functions in your React application.

## Setup

1. **Configure API URL**: Update the API URL in `src/config/api.js` or set the `REACT_APP_API_URL` environment variable.

2. **Environment Variables**: Create a `.env` file in your project root:

```env
REACT_APP_API_URL=http://localhost:8000
```

## API Functions

### Authentication API (`authAPI`)

#### Login

```javascript
import { authAPI } from "./services/api";

try {
  const response = await authAPI.login({
    email: "user@example.com",
    password: "password123",
  });

  // Response structure:
  // {
  //   token: 'jwt_token_here',
  //   user: {
  //     id: 1,
  //     name: 'John Doe',
  //     email: 'user@example.com'
  //   }
  // }
} catch (error) {
  console.error("Login failed:", error.message);
}
```

#### Signup

```javascript
try {
  const response = await authAPI.signup({
    name: "John Doe",
    email: "user@example.com",
    password: "password123",
  });

  // Your specific response structure:
  // {
  //   "success": true,
  //   "message": "user was created successfully",
  //   "user": {
  //     "id": 2,
  //     "email": "mohsin.doe@example.com",
  //     "name": "John Doe",
  //     "password": "password123",
  //     "stripeCustomerId": null,
  //     "status": "ACTIVE",
  //     "currentPlanId": null,
  //     "createdAt": "2025-10-15T15:00:04.711Z",
  //     "updatedAt": "2025-10-15T15:00:04.711Z"
  //   }
  // }
} catch (error) {
  console.error("Signup failed:", error.message);
}
```

#### Logout

```javascript
try {
  await authAPI.logout();
  // Token and user data are automatically cleared
} catch (error) {
  console.error("Logout failed:", error.message);
}
```

#### Get Profile

```javascript
try {
  const user = await authAPI.getProfile();
  console.log("Current user:", user);
} catch (error) {
  console.error("Failed to get profile:", error.message);
}
```

### User Management API (`userAPI`)

#### Update Profile

```javascript
import { userAPI } from "./services/api";

try {
  const response = await userAPI.updateProfile({
    name: "Updated Name",
    email: "newemail@example.com",
  });
} catch (error) {
  console.error("Profile update failed:", error.message);
}
```

#### Change Password

```javascript
try {
  await userAPI.changePassword({
    currentPassword: "oldpassword",
    newPassword: "newpassword",
  });
} catch (error) {
  console.error("Password change failed:", error.message);
}
```

## Using the Auth Hook

The `useAuth` hook provides a convenient way to manage authentication state:

```javascript
import { useAuth } from "./hooks/useAuth";

function MyComponent() {
  const { user, isLoggedIn, loading, login, signup, logout } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!isLoggedIn) {
    return <LoginForm onLogin={login} />;
  }

  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

## Expected API Response Formats

### Login Response

```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Signup Response

```json
{
  "success": true,
  "message": "user was created successfully",
  "user": {
    "id": 2,
    "email": "mohsin.doe@example.com",
    "name": "John Doe",
    "password": "password123",
    "stripeCustomerId": null,
    "status": "ACTIVE",
    "currentPlanId": null,
    "createdAt": "2025-10-15T15:00:04.711Z",
    "updatedAt": "2025-10-15T15:00:04.711Z"
  }
}
```

### Error Response

```json
{
  "success": false,
  "message": "Invalid credentials",
  "error": "INVALID_CREDENTIALS"
}
```

## Security Features

- **Automatic Token Management**: Tokens are automatically included in requests
- **Token Expiration Handling**: Expired tokens are automatically cleared
- **Request/Response Interceptors**: Handle common authentication scenarios
- **Password Validation**: Basic client-side validation for password strength

## Error Handling

All API functions throw errors with descriptive messages. The components handle these errors and display them to users.

```javascript
try {
  await authAPI.login(credentials);
} catch (error) {
  // error.message contains the error description
  setError(error.message);
}
```

## Next Steps

1. Update the `REACT_APP_API_URL` in your environment variables
2. Implement your backend API endpoints to match the expected request/response formats
3. Test the authentication flow with your actual API
4. Customize error messages and validation as needed
