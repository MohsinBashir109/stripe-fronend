# Stripe Subscription UI Setup

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
REACT_APP_API_URL=http://localhost:3001
```

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Set up your Stripe publishable key in the `.env` file

3. Start the development server:
   ```bash
   npm start
   ```

## Features

- **Authentication**: Signup and Login forms
- **Plan Selection**: Choose from 3 subscription plans (Basic, Pro, Enterprise)
- **Payment Processing**: Stripe integration for secure payments
- **Dashboard**: Home page with subscription overview and management

## Flow

1. User signs up or logs in
2. User selects a subscription plan
3. User completes payment via Stripe
4. User is redirected to the home dashboard

## Plans

- **Basic**: $9.99/month - 1GB Storage, Basic Support
- **Pro**: $19.99/month - 5GB Storage, Priority Support, API Access
- **Enterprise**: $49.99/month - 50GB Storage, 24/7 Support, All Features

## Backend Integration

This UI is designed to work with your Prisma backend schema. The components expect data structures that match your User, Plan, Subscription, and Payment models.
