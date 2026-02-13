import React from "react";
import { Box, Container, Typography, Avatar, Button } from "@mui/material";
// Icons replaced with emoji

const Header = ({ onToggleDashboard, showDashboard }) => {
  return (
    <Box
      sx={{
        background: "#b71c1c",
        color: "#fff",
        py: 2,
        px: 2,
        borderRadius: "0 0 10px 10px",
        mb: 4,
      }}
    >
      <Container
        maxWidth="lg"
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Avatar
            src="/logo.png"
            alt="Logo"
            sx={{ width: 64, height: 64, mr: 2, bgcolor: "#fff" }}
            variant="circular"
          />
          <Box>
            <Typography
              variant="h4"
              sx={{ fontWeight: "bold", letterSpacing: 1 }}
            >
              Charity Funds Tracker
            </Typography>
            <Typography variant="subtitle2" sx={{ mt: 0.5 }}>
              Tra cứu ủng hộ, sẻ chia yêu thương
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          onClick={onToggleDashboard}
          sx={{
            bgcolor: "#fff",
            color: "#b71c1c",
            "&:hover": {
              bgcolor: "#f5f5f5",
            },
          }}
        >
          {showDashboard ? "🔍 Tìm Kiếm" : "📊 Dashboard"}
        </Button>
      </Container>
    </Box>
  );
};

export default Header;
