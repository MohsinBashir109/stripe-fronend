// API Configuration
export const API_CONFIG = {
  // Base URL for your API - update this with your actual API URL
  BASE_URL: process.env.REACT_APP_API_URL || "http://localhost:8000",

  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: "/login",
      SIGNUP: "/signup",
      LOGOUT: "/logout",
      PROFILE: "/profile",
      REFRESH: "/refresh",
      FORGOT_PASSWORD: "/forgot-password",
      RESET_PASSWORD: "/reset-password",
    },
    USERS: {
      PROFILE: "/users/profile",
      CHANGE_PASSWORD: "/users/change-password",
      DELETE_ACCOUNT: "/users/account",
    },
    STRIPE: {
      GET_PLANS: "/stripe/plans",
      SAVE_BILLING_INFO: "/stripe/save-billing-info",
      PROCESS_PAYMENT: "/stripe/process-payment",
      ORDER_SUMMARY: "/stripe/order-summary",
      CREATE_CUSTOMER_PORTAL: "/stripe/create-customer-portal",
    },
  },

  // Request timeout in milliseconds
  TIMEOUT: 10000,

  // Default headers
  DEFAULT_HEADERS: {
    "Content-Type": "application/json",
  },
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};

export default API_CONFIG;
