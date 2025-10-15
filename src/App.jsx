import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Login from "./components/auth/Login";
import Signup from "./components/auth/Signup";
import PlanSelection from "./components/payment/PlanSelection";
import StripePayment from "./components/payment/StripePayment";
import HomePage from "./components/home/HomePage";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1976d2",
    },
    secondary: {
      main: "#dc004e",
    },
  },
});

function App() {
  const [user, setUser] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [subscription, setSubscription] = useState(null);

  // Restore user data from localStorage on app load
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (error) {
        console.error("Error parsing saved user data:", error);
        localStorage.removeItem("user");
      }
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    // Navigation will be handled by React Router
  };

  const handleSignup = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
    // Navigation will be handled by React Router
  };

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    // Navigation will be handled by React Router
  };

  const handlePaymentSuccess = (paymentData) => {
    setSubscription(paymentData.subscription);
    // Navigation will be handled by React Router
  };

  const handlePaymentError = (error) => {
    console.error("Payment error:", error);
    // You could show an error message here
  };

  const handleLogout = () => {
    setUser(null);
    setSelectedPlan(null);
    setSubscription(null);
    localStorage.removeItem("user");
    localStorage.removeItem("authToken");
    // Navigation will be handled by React Router
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route
              path="/login"
              element={
                <Login
                  onLogin={handleLogin}
                  onSwitchToSignup={() => (window.location.href = "/signup")}
                />
              }
            />
            <Route
              path="/signup"
              element={
                <Signup
                  onSignup={handleSignup}
                  onSwitchToLogin={() => (window.location.href = "/login")}
                />
              }
            />
            <Route
              path="/plans"
              element={
                user ? (
                  <PlanSelection onPlanSelect={handlePlanSelect} user={user} />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
            <Route
              path="/payment"
              element={
                user && selectedPlan ? (
                  <StripePayment
                    plan={selectedPlan}
                    user={user}
                    onPaymentSuccess={handlePaymentSuccess}
                    onPaymentError={handlePaymentError}
                  />
                ) : (
                  <Navigate to="/plans" replace />
                )
              }
            />
            <Route
              path="/home"
              element={
                user ? (
                  <HomePage
                    user={user}
                    subscription={subscription}
                    onLogout={handleLogout}
                  />
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  );
}

export default App;
