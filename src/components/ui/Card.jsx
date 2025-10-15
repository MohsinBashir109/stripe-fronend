import React from "react";
import {
  Card as MuiCard,
  CardContent,
  CardHeader,
  CardActions,
} from "@mui/material";

const Card = ({
  title,
  subtitle,
  children,
  actions,
  variant = "outlined",
  sx = {},
  ...props
}) => {
  return (
    <MuiCard variant={variant} sx={{ mb: 2, ...sx }} {...props}>
      {(title || subtitle) && (
        <CardHeader
          title={title}
          subheader={subtitle}
          titleTypographyProps={{ variant: "h6" }}
        />
      )}
      <CardContent>{children}</CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </MuiCard>
  );
};

export default Card;
