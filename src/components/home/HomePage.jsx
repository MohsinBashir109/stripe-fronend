import React, { useState } from "react";
import {
  Box,
  Typography,
  Container,
  Grid,
  Button,
  Avatar,
  Chip,
  Divider,
  Alert,
} from "@mui/material";
import {
  CheckCircle,
  CreditCard,
  Storage,
  Support,
  Logout,
  Settings,
} from "@mui/icons-material";
import Card from "../ui/Card";
import { stripeAPI } from "../../services/api";

const HomePage = ({ user, subscription, onLogout }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getStorageInfo = (planName) => {
    switch (planName?.toLowerCase()) {
      case "bronze":
        return { used: "0.2", total: "1", unit: "GB" };
      case "gold":
        return { used: "1.5", total: "5", unit: "GB" };
      case "premium":
        return { used: "8.2", total: "50", unit: "GB" };
      default:
        return { used: "0", total: "0", unit: "GB" };
    }
  };

  const handleManageSubscription = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await stripeAPI.createCustomerPortal();
      if (response.success && response.data.url) {
        // Redirect to Stripe Customer Portal
        window.open(response.data.url, "_blank");
      } else {
        setError("Failed to open customer portal");
      }
    } catch (err) {
      setError("Failed to open customer portal. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const storageInfo = getStorageInfo(subscription?.plan?.name);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "success";
      case "trial":
        return "warning";
      case "past_due":
        return "error";
      default:
        return "default";
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center" }}>
            <Avatar sx={{ mr: 2, bgcolor: "primary.main" }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </Avatar>
            <Box>
              <Typography variant="h4" component="h1">
                Welcome back, {user?.name}!
              </Typography>
              <Typography variant="body1" color="text.secondary">
                {user?.email}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="outlined"
            startIcon={<Logout />}
            onClick={onLogout}
            color="error"
          >
            Logout
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Subscription Overview */}
        <Grid item xs={12} md={8}>
          <Card
            title="Subscription Overview"
            subtitle="Your current plan and billing information"
          >
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Box sx={{ textAlign: "center", p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Current Plan
                  </Typography>
                  <Typography variant="h4" color="primary" gutterBottom>
                    {subscription?.plan?.name || "No Plan"}
                  </Typography>
                  <Chip
                    label={subscription?.status || "Inactive"}
                    color={getStatusColor(subscription?.status)}
                    variant="outlined"
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box sx={{ textAlign: "center", p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Monthly Cost
                  </Typography>
                  <Typography variant="h4" color="primary" gutterBottom>
                    ${subscription?.plan?.price || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {subscription?.plan?.currency || "USD"} per month
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: "flex", alignItems: "center", p: 1 }}>
                  <Storage color="primary" sx={{ mr: 1 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Storage Used
                    </Typography>
                    <Typography variant="h6">
                      {storageInfo.used} / {storageInfo.total}{" "}
                      {storageInfo.unit}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: "flex", alignItems: "center", p: 1 }}>
                  <CreditCard color="primary" sx={{ mr: 1 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Next Billing
                    </Typography>
                    <Typography variant="h6">
                      {subscription?.endDate
                        ? new Date(subscription.endDate).toLocaleDateString()
                        : "N/A"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box sx={{ display: "flex", alignItems: "center", p: 1 }}>
                  <Support color="primary" sx={{ mr: 1 }} />
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Support Level
                    </Typography>
                    <Typography variant="h6">
                      {subscription?.plan?.name === "Enterprise"
                        ? "24/7 Premium"
                        : subscription?.plan?.name === "Pro"
                        ? "Priority"
                        : "Basic"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card title="Quick Actions">
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Button
                variant="contained"
                startIcon={<Settings />}
                fullWidth
                onClick={handleManageSubscription}
                loading={loading}
              >
                Manage Subscription
              </Button>
              <Button variant="outlined" startIcon={<Storage />} fullWidth>
                Manage Storage
              </Button>
              <Button variant="outlined" startIcon={<Support />} fullWidth>
                Contact Support
              </Button>
            </Box>
          </Card>

          {/* Plan Features */}
          <Card title="Plan Features" sx={{ mt: 2 }}>
            <Box>
              {subscription?.plan?.features?.map((feature, index) => (
                <Box
                  key={index}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  <CheckCircle color="success" sx={{ fontSize: 16, mr: 1 }} />
                  <Typography variant="body2">{feature}</Typography>
                </Box>
              )) || (
                <Typography variant="body2" color="text.secondary">
                  No features available
                </Typography>
              )}
            </Box>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12}>
          <Card title="Recent Activity">
            <Box sx={{ p: 2 }}>
              <Typography variant="body1" color="text.secondary">
                • Subscription activated on{" "}
                {subscription?.startDate
                  ? new Date(subscription.startDate).toLocaleDateString()
                  : "N/A"}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Plan: {subscription?.plan?.name || "No Plan"}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Status: {subscription?.status || "Inactive"}
              </Typography>
              <Typography variant="body1" color="text.secondary">
                • Auto-renewal:{" "}
                {subscription?.autoRenew ? "Enabled" : "Disabled"}
              </Typography>
            </Box>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default HomePage;
