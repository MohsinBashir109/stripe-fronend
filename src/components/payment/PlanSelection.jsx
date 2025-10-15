import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Container,
  Grid,
  Paper,
  Button,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { CheckCircle, Star, Diamond, Storage } from "@mui/icons-material";

const PlanSelection = ({ onPlanSelect, user }) => {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [selectedBillingPeriod, setSelectedBillingPeriod] = useState("MONTHLY");
  const [loading, setLoading] = useState(false);

  // Plans matching your project requirements
  const plans = [
    {
      id: 1,
      name: "Bronze",
      price: 30,
      currency: "USD",
      description: "Perfect for individuals getting started",
      storageTier: "STORAGE_1GB",
      icon: <CheckCircle color="primary" />,
      features: [
        "1GB Storage",
        "Basic Support",
        "Standard Features",
        "Email Support",
      ],
      popular: false,
      color: "primary",
      stripeProductId: "prod_bronze",
      stripePriceId: "price_bronze_monthly",
    },
    {
      id: 2,
      name: "Gold",
      price: 60,
      currency: "USD",
      description: "Best for growing businesses",
      storageTier: "STORAGE_5GB",
      icon: <Star color="warning" />,
      features: [
        "5GB Storage",
        "Priority Support",
        "Advanced Features",
        "API Access",
        "Phone Support",
      ],
      popular: true,
      color: "warning",
      stripeProductId: "prod_gold",
      stripePriceId: "price_gold_monthly",
    },
    {
      id: 3,
      name: "Premium",
      price: 99,
      currency: "USD",
      description: "For large organizations",
      storageTier: "STORAGE_50GB",
      icon: <Diamond color="secondary" />,
      features: [
        "50GB Storage",
        "24/7 Support",
        "All Features",
        "API Access",
        "Custom Integration",
        "Dedicated Manager",
        "SLA Guarantee",
      ],
      popular: false,
      color: "secondary",
      stripeProductId: "prod_premium",
      stripePriceId: "price_premium_monthly",
    },
  ];

  const billingPeriods = [
    { value: "WEEKLY", label: "Weekly", discount: 0 },
    { value: "MONTHLY", label: "Monthly", discount: 0 },
    { value: "YEARLY", label: "Yearly", discount: 20 },
  ];

  const calculatePrice = (plan, billingPeriod) => {
    const basePrice = plan.price;
    const period = billingPeriods.find((p) => p.value === billingPeriod);
    const discount = period?.discount || 0;

    if (billingPeriod === "YEARLY") {
      return basePrice * 12 * (1 - discount / 100);
    } else if (billingPeriod === "WEEKLY") {
      return basePrice / 4; // Approximate weekly price
    }
    return basePrice;
  };

  const handlePlanSelect = async (plan) => {
    setSelectedPlan(plan.id);
    setLoading(true);

    try {
      // Prepare plan data with billing period
      const planData = {
        ...plan,
        billingPeriod: selectedBillingPeriod,
        finalPrice: calculatePrice(plan, selectedBillingPeriod),
      };

      // Call the parent component with the selected plan
      onPlanSelect(planData);

      // Navigate to payment page
      navigate("/payment");
    } catch (error) {
      console.error("Plan selection failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box textAlign="center" mb={4}>
        <Typography variant="h3" component="h1" gutterBottom>
          Choose Your Plan
        </Typography>
        <Typography variant="h6" color="text.secondary" mb={3}>
          Welcome, {user?.name}! Select the perfect plan for your needs.
        </Typography>

        {/* Billing Period Selector */}
        <Box display="flex" justifyContent="center" mb={4}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Billing Period</InputLabel>
            <Select
              value={selectedBillingPeriod}
              label="Billing Period"
              onChange={(e) => setSelectedBillingPeriod(e.target.value)}
            >
              {billingPeriods.map((period) => (
                <MenuItem key={period.value} value={period.value}>
                  {period.label}
                  {period.discount > 0 && (
                    <Chip
                      label={`${period.discount}% OFF`}
                      color="success"
                      size="small"
                      sx={{ ml: 1 }}
                    />
                  )}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </Box>

      <Grid container spacing={3} justifyContent="center">
        {plans.map((plan) => (
          <Grid item xs={12} md={4} key={plan.id}>
            <Paper
              elevation={plan.popular ? 8 : 3}
              sx={{
                p: 3,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                border: plan.popular ? 2 : 1,
                borderColor: plan.popular ? `${plan.color}.main` : "divider",
                transform: plan.popular ? "scale(1.05)" : "scale(1)",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "scale(1.02)",
                  boxShadow: 6,
                },
              }}
            >
              {plan.popular && (
                <Chip
                  label="Most Popular"
                  color={plan.color}
                  sx={{
                    position: "absolute",
                    top: -12,
                    left: "50%",
                    transform: "translateX(-50%)",
                  }}
                />
              )}

              <Box textAlign="center" mb={2}>
                <Box sx={{ fontSize: 40, mb: 1 }}>{plan.icon}</Box>
                <Typography variant="h5" component="h2" gutterBottom>
                  {plan.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={1}>
                  {plan.description}
                </Typography>
                <Typography variant="h3" component="div" color="primary">
                  ${calculatePrice(plan, selectedBillingPeriod).toFixed(2)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  per {selectedBillingPeriod.toLowerCase().slice(0, -2)}
                </Typography>
                {selectedBillingPeriod === "YEARLY" && (
                  <Typography variant="caption" color="success.main">
                    Save 20% with yearly billing!
                  </Typography>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box flexGrow={1}>
                <Typography variant="h6" gutterBottom>
                  Features:
                </Typography>
                {plan.features.map((feature, index) => (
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
                ))}

                {/* Storage Tier Display */}
                <Box sx={{ mt: 2, p: 1, bgcolor: "grey.50", borderRadius: 1 }}>
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Storage
                      sx={{ fontSize: 16, mr: 1, color: "primary.main" }}
                    />
                    <Typography variant="body2" color="primary">
                      {plan.storageTier.replace("STORAGE_", "")} Storage
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Button
                variant={plan.popular ? "contained" : "outlined"}
                color={plan.color}
                fullWidth
                size="large"
                onClick={() => handlePlanSelect(plan)}
                disabled={loading}
                sx={{ mt: 3 }}
              >
                {loading && selectedPlan === plan.id
                  ? "Processing..."
                  : `Choose ${plan.name}`}
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Box textAlign="center" mt={4}>
        <Typography variant="body2" color="text.secondary">
          All plans include a 30-day money-back guarantee
        </Typography>
      </Box>
    </Container>
  );
};

export default PlanSelection;
