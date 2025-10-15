import React from "react";
import { Button as MuiButton, CircularProgress } from "@mui/material";

const Button = ({
  children,
  loading = false,
  loadingText = "Loading...",
  variant = "contained",
  color = "primary",
  size = "medium",
  disabled = false,
  startIcon,
  endIcon,
  onClick,
  sx = {},
  ...props
}) => {
  return (
    <MuiButton
      variant={variant}
      color={color}
      size={size}
      disabled={disabled || loading}
      startIcon={loading ? <CircularProgress size={16} /> : startIcon}
      endIcon={endIcon}
      onClick={onClick}
      sx={{ minWidth: 120, ...sx }}
      {...props}
    >
      {loading ? loadingText : children}
    </MuiButton>
  );
};

export default Button;
