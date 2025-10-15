import axios from "axios";
import { API_CONFIG } from "../config/api";

// Create axios instance with default config
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.DEFAULT_HEADERS,
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  // Login user
  login: async (credentials) => {
    try {
      const response = await api.post("/login", credentials);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Login failed");
    }
  },

  // Signup user
  signup: async (userData) => {
    try {
      const response = await api.post("/signup", userData);

      // Handle your specific response format
      if (response.data.success) {
        return {
          success: response.data.success,
          message: response.data.message,
          user: response.data.user,
        };
      } else {
        throw new Error(response.data.message || "Signup failed");
      }
    } catch (error) {
      // Handle different error response formats
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message);
      } else if (error.response?.data?.error) {
        throw new Error(error.response.data.error);
      } else {
        throw new Error("Signup failed. Please try again.");
      }
    }
  },

  // Logout user
  logout: async () => {
    try {
      await api.post("/logout");
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    } catch (error) {
      // Even if logout fails on server, clear local storage
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  },

  // Get current user profile
  getProfile: async () => {
    try {
      const response = await api.get("/profile");
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to get profile");
    }
  },
};

// Stripe API functions matching your backend endpoints
export const stripeAPI = {
  // Get available plans
  getPlans: async () => {
    try {
      const response = await api.get("/stripe/plans");
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || "Failed to fetch plans");
    }
  },

  // Save billing information
  saveBillingInfo: async (billingData) => {
    try {
      const response = await api.post("/stripe/save-billing-info", billingData);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to save billing info"
      );
    }
  },

  // Process payment
  processPayment: async (paymentData) => {
    try {
      const response = await api.post("/stripe/process-payment", paymentData);
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Payment processing failed"
      );
    }
  },

  // Get order summary
  getOrderSummary: async () => {
    try {
      const response = await api.get("/stripe/order-summary");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to fetch order summary"
      );
    }
  },

  // Create customer portal
  createCustomerPortal: async () => {
    try {
      const response = await api.post("/stripe/create-customer-portal");
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || "Failed to create customer portal"
      );
    }
  },
};

// Utility functions
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem("authToken", token);
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    localStorage.removeItem("authToken");
    delete api.defaults.headers.common["Authorization"];
  }
};

export const getAuthToken = () => {
  return localStorage.getItem("authToken");
};

export const isAuthenticated = () => {
  const token = getAuthToken();
  if (!token) return false;

  try {
    // Check if token is expired (basic check)
    const payload = JSON.parse(atob(token.split(".")[1]));
    return payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
};

export default api;
