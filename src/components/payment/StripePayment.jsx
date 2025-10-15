import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  Alert,
  List,
  ListItem,
  ListItemText,
  TextField,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Stepper,
  Step,
  StepLabel,
} from "@mui/material";
import {
  CreditCard,
  Security,
  CheckCircle,
  Person,
  Email,
  Phone,
  Home,
  Business,
} from "@mui/icons-material";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { stripeAPI } from "../../services/api";

// Initialize Stripe with your actual publishable key
const stripePromise = loadStripe(
  process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY ||
    "pk_test_YOUR_ACTUAL_STRIPE_KEY_HERE"
);

const steps = ["Billing Information", "Payment Details", "Review & Confirm"];

const PaymentForm = ({ plan, user, onPaymentSuccess, onPaymentError }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();

  // Debug: Check if user and plan are available
  console.log("PaymentForm - User:", user);
  console.log("PaymentForm - Plan:", plan);

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [billingData, setBillingData] = useState({
    firstName: user?.name?.split(" ")[0] || "",
    lastName: user?.name?.split(" ")[1] || "",
    email: user?.email || "",
    phone: "",
    company: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
    taxId: "",
    autoRenew: true,
  });

  const handleBillingChange = (field) => (event) => {
    setBillingData({
      ...billingData,
      [field]: event.target.value,
    });
  };

  const handleNext = () => {
    if (activeStep === 0) {
      // Validate billing information
      if (
        !billingData.firstName ||
        !billingData.lastName ||
        !billingData.email
      ) {
        setError("Please fill in all required fields");
        return;
      }
    }
    setActiveStep((prevStep) => prevStep + 1);
    setError("");
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    if (!stripe || !elements) {
      setError("Stripe not loaded");
      setLoading(false);
      return;
    }

    // Get card element for Stripe processing (used by backend)
    // eslint-disable-next-line no-unused-vars
    const cardElement = elements.getElement(CardElement);

    try {
      // Validate required data
      if (!user || !user.id) {
        setError("User information is missing. Please log in again.");
        return;
      }

      if (!plan || !plan.id) {
        setError("Plan information is missing. Please select a plan again.");
        return;
      }

      // Step 1: Save billing information with user ID
      const billingInfoData = {
        userId: user.id,
        firstName: billingData.firstName,
        lastName: billingData.lastName,
        email: billingData.email,
        phone: billingData.phone,
        company: billingData.company,
        address: billingData.address,
        city: billingData.city,
        state: billingData.state,
        zipCode: billingData.zipCode,
        country: billingData.country,
        taxId: billingData.taxId,
        autoRenew: billingData.autoRenew,
      };

      console.log("Sending billing info:", billingInfoData);
      await stripeAPI.saveBillingInfo(billingInfoData);

      // Step 2: Process payment with your backend
      const paymentData = {
        userId: user.id,
        planId: plan.id,
        amount: plan.finalPrice || plan.price,
        currency: plan.currency,
        billingPeriod: plan.billingPeriod,
        billingInfo: {
          firstName: billingData.firstName,
          lastName: billingData.lastName,
          email: billingData.email,
          phone: billingData.phone,
          company: billingData.company,
          address: billingData.address,
          city: billingData.city,
          state: billingData.state,
          zipCode: billingData.zipCode,
          country: billingData.country,
          taxId: billingData.taxId,
          autoRenew: billingData.autoRenew,
        },
        cardDetails: {
          name: `${billingData.firstName} ${billingData.lastName}`,
          email: billingData.email,
          phone: billingData.phone,
          address: {
            line1: billingData.address,
            city: billingData.city,
            state: billingData.state,
            postal_code: billingData.zipCode,
            country: billingData.country,
          },
        },
      };

      console.log("Sending payment data:", paymentData);
      const paymentResponse = await stripeAPI.processPayment(paymentData);

      if (paymentResponse.success) {
        // Success! Your backend has processed everything
        onPaymentSuccess({
          subscription: paymentResponse.data.subscription,
          payment: paymentResponse.data.payment,
          user: paymentResponse.data.user,
        });

        navigate("/home");
      } else {
        setError(
          paymentResponse.message || "Payment failed. Please try again."
        );
      }
    } catch (err) {
      setError("Payment failed. Please try again.");
      console.error("Payment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: "16px",
        color: "#424770",
        "::placeholder": {
          color: "#aab7c4",
        },
      },
      invalid: {
        color: "#9e2146",
      },
    },
  };

  const renderBillingInformation = () => (
    <Box>
      <Typography
        variant="h6"
        gutterBottom
        sx={{ display: "flex", alignItems: "center" }}
      >
        <Person sx={{ mr: 1 }} />
        Billing Information
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="First Name"
            value={billingData.firstName}
            onChange={handleBillingChange("firstName")}
            required
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Last Name"
            value={billingData.lastName}
            onChange={handleBillingChange("lastName")}
            required
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={billingData.email}
            onChange={handleBillingChange("email")}
            required
            InputProps={{
              startAdornment: <Email sx={{ mr: 1, color: "text.secondary" }} />,
            }}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Phone"
            value={billingData.phone}
            onChange={handleBillingChange("phone")}
            InputProps={{
              startAdornment: <Phone sx={{ mr: 1, color: "text.secondary" }} />,
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Company (Optional)"
            value={billingData.company}
            onChange={handleBillingChange("company")}
            InputProps={{
              startAdornment: (
                <Business sx={{ mr: 1, color: "text.secondary" }} />
              ),
            }}
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Address"
            value={billingData.address}
            onChange={handleBillingChange("address")}
            InputProps={{
              startAdornment: <Home sx={{ mr: 1, color: "text.secondary" }} />,
            }}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="City"
            value={billingData.city}
            onChange={handleBillingChange("city")}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="State"
            value={billingData.state}
            onChange={handleBillingChange("state")}
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <TextField
            fullWidth
            label="ZIP Code"
            value={billingData.zipCode}
            onChange={handleBillingChange("zipCode")}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormControl fullWidth>
            <InputLabel>Country</InputLabel>
            <Select
              value={billingData.country}
              label="Country"
              onChange={handleBillingChange("country")}
            >
              <MenuItem value="US">United States</MenuItem>
              <MenuItem value="CA">Canada</MenuItem>
              <MenuItem value="GB">United Kingdom</MenuItem>
              <MenuItem value="AU">Australia</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Tax ID (Optional)"
            value={billingData.taxId}
            onChange={handleBillingChange("taxId")}
          />
        </Grid>
        <Grid item xs={12}>
          <FormControlLabel
            control={
              <Checkbox
                checked={billingData.autoRenew}
                onChange={(e) =>
                  setBillingData({
                    ...billingData,
                    autoRenew: e.target.checked,
                  })
                }
              />
            }
            label="Auto-renew subscription (can be changed later)"
          />
        </Grid>
      </Grid>
    </Box>
  );

  const renderPaymentDetails = () => (
    <Box>
      <Typography
        variant="h6"
        gutterBottom
        sx={{ display: "flex", alignItems: "center" }}
      >
        <CreditCard sx={{ mr: 1 }} />
        Payment Information
      </Typography>

      <Box
        sx={{
          p: 2,
          border: "1px solid #e0e0e0",
          borderRadius: 1,
          bgcolor: "white",
          mb: 2,
        }}
      >
        <CardElement options={cardElementOptions} />
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        <Security sx={{ mr: 1 }} />
        Your payment information is secure and encrypted. We use Stripe for
        secure payment processing.
      </Alert>
    </Box>
  );

  const renderReview = () => (
    <Box>
      <Typography
        variant="h6"
        gutterBottom
        sx={{ display: "flex", alignItems: "center" }}
      >
        <CheckCircle sx={{ mr: 1 }} />
        Review & Confirm
      </Typography>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Order Summary
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Plan" secondary={plan.name} />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Billing Period"
                secondary={plan.billingPeriod}
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Storage"
                secondary={plan.storageTier?.replace("STORAGE_", "") || "N/A"}
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Amount"
                secondary={`$${plan.finalPrice || plan.price} ${plan.currency}`}
              />
            </ListItem>
            <ListItem>
              <ListItemText
                primary="Auto-renew"
                secondary={billingData.autoRenew ? "Yes" : "No"}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Billing Information
          </Typography>
          <Typography variant="body2">
            {billingData.firstName} {billingData.lastName}
          </Typography>
          <Typography variant="body2">{billingData.email}</Typography>
          {billingData.phone && (
            <Typography variant="body2">{billingData.phone}</Typography>
          )}
          {billingData.address && (
            <Typography variant="body2">{billingData.address}</Typography>
          )}
          {(billingData.city || billingData.state || billingData.zipCode) && (
            <Typography variant="body2">
              {billingData.city}, {billingData.state} {billingData.zipCode}
            </Typography>
          )}
        </CardContent>
      </Card>
    </Box>
  );

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return renderBillingInformation();
      case 1:
        return renderPaymentDetails();
      case 2:
        return renderReview();
      default:
        return "Unknown step";
    }
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Complete Your Payment
        </Typography>

        <Typography
          variant="subtitle1"
          align="center"
          color="text.secondary"
          gutterBottom
        >
          Welcome, {user?.name}! Let's get you set up with {plan.name}.
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          {renderStepContent(activeStep)}

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 4 }}>
            <Button
              variant="outlined"
              onClick={handleBack}
              disabled={activeStep === 0}
            >
              Back
            </Button>

            {activeStep === steps.length - 1 ? (
              <Button
                type="submit"
                variant="contained"
                loading={loading}
                disabled={!stripe || loading}
              >
                {loading
                  ? "Processing Payment..."
                  : `Pay $${plan.finalPrice || plan.price}`}
              </Button>
            ) : (
              <Button variant="contained" onClick={handleNext}>
                Next
              </Button>
            )}
          </Box>
        </Box>

        <Box sx={{ mt: 3, textAlign: "center" }}>
          <Typography variant="body2" color="text.secondary">
            <Security sx={{ mr: 1, fontSize: 16 }} />
            Your payment information is secure and encrypted
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

const StripePayment = ({ plan, user, onPaymentSuccess, onPaymentError }) => {
  if (!plan) {
    return (
      <Container maxWidth="sm">
        <Paper elevation={3} sx={{ p: 4, mt: 4, textAlign: "center" }}>
          <Typography variant="h6" color="error">
            No plan selected. Please go back and select a plan.
          </Typography>
        </Paper>
      </Container>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm
        plan={plan}
        user={user}
        onPaymentSuccess={onPaymentSuccess}
        onPaymentError={onPaymentError}
      />
    </Elements>
  );
};

export default StripePayment;
