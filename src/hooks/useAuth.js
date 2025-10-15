import { useState, useEffect, useContext, createContext } from "react";
import { authAPI, getAuthToken, isAuthenticated } from "../services/api";

// Create Auth Context
const AuthContext = createContext();

// Auth Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Check if user is authenticated on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = getAuthToken();
        if (token && isAuthenticated()) {
          // Try to get user profile
          const userData = await authAPI.getProfile();
          setUser(userData);
          setIsLoggedIn(true);
        } else {
          // Clear any invalid token
          localStorage.removeItem("authToken");
          localStorage.removeItem("user");
        }
      } catch (error) {
        // Token is invalid or expired
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        setUser(null);
        setIsLoggedIn(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      const response = await authAPI.login(credentials);
      setUser(response.user);
      setIsLoggedIn(true);
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Signup function
  const signup = async (userData) => {
    try {
      const response = await authAPI.signup(userData);
      // Handle your specific signup response format
      if (response.success && response.user) {
        setUser(response.user);
        // Note: User is not automatically logged in after signup
        // They need to login separately
        setIsLoggedIn(false);
      }
      return response;
    } catch (error) {
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (error) {
      // Even if logout fails on server, clear local state
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setIsLoggedIn(false);
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  };

  // Update user profile
  const updateProfile = async (userData) => {
    try {
      const response = await authAPI.updateProfile(userData);
      setUser(response.user);
      return response;
    } catch (error) {
      throw error;
    }
  };

  const value = {
    user,
    isLoggedIn,
    loading,
    login,
    signup,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default useAuth;
