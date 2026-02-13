import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Chip,
  Divider,
  Paper,
} from "@mui/material";
// Icons removed to avoid dependency issues

const TransactionDetail = ({ open, transaction, onClose }) => {
  if (!transaction) return null;

  const formatCurrency = (amount) => {
    if (!amount || amount === "") return "-";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(parseFloat(amount));
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      if (dateString.includes("_")) {
        const datePart = dateString.split("_")[0];
        // Data is already in DD/MM/YYYY format, just return as is
        return datePart;
      }
      return dateString;
    } catch {
      return dateString;
    }
  };

  const formatTransactionId = (dateString) => {
    if (!dateString) return "-";
    try {
      if (dateString.includes("_")) {
        const datePart = dateString.split("_")[0];
        const codePart = dateString.split("_")[1];

        // Data is already in DD/MM/YYYY format, just return as is
        return `${datePart}_${codePart}`;
      }
      return dateString;
    } catch {
      return dateString;
    }
  };

  const getTransactionType = () => {
    if (transaction.credit && parseFloat(transaction.credit) > 0) {
      return { type: "Credit", color: "success", label: "Tiền vào" };
    } else if (transaction.debit && parseFloat(transaction.debit) > 0) {
      return { type: "Debit", color: "error", label: "Tiền ra" };
    }
    return { type: "Unknown", color: "default", label: "Không xác định" };
  };

  const transactionType = getTransactionType();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          maxHeight: "95vh",
        },
      }}
    >
      <DialogTitle
        sx={{
          background: "#b71c1c",
          color: "white",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          Chi tiết giao dịch
        </Typography>
        <Button onClick={onClose} sx={{ color: "white", minWidth: "auto" }}>
          ✕
        </Button>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Grid container spacing={3}>
          {/* Header với thông tin cơ bản */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3, background: "#f8f9fa" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 2,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{ fontWeight: "bold", color: "#b71c1c" }}
                >
                  Thông tin giao dịch #{transaction.trans_no || "N/A"}
                </Typography>
                <Chip
                  label={transactionType.label}
                  color={transactionType.color}
                  variant="filled"
                  sx={{ fontWeight: "bold" }}
                />
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Ngày giao dịch
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                    {formatDate(transaction.date_time)}
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Số giao dịch
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                    {transaction.trans_no || "N/A"}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Thông tin số tiền */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#b71c1c" }}
              >
                Thông tin số tiền
              </Typography>

              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Box
                    sx={{
                      p: 2,
                      border: "2px solid",
                      borderColor:
                        transaction.credit && parseFloat(transaction.credit) > 0
                          ? "success.main"
                          : "grey.300",
                      borderRadius: 2,
                      background:
                        transaction.credit && parseFloat(transaction.credit) > 0
                          ? "success.light"
                          : "grey.50",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Số tiền Credit (Tiền vào)
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: "bold",
                        color:
                          transaction.credit &&
                          parseFloat(transaction.credit) > 0
                            ? "success.main"
                            : "text.secondary",
                      }}
                    >
                      {formatCurrency(transaction.credit)}
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Box
                    sx={{
                      p: 2,
                      border: "2px solid",
                      borderColor:
                        transaction.debit && parseFloat(transaction.debit) > 0
                          ? "error.main"
                          : "grey.300",
                      borderRadius: 2,
                      background:
                        transaction.debit && parseFloat(transaction.debit) > 0
                          ? "error.light"
                          : "grey.50",
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      gutterBottom
                    >
                      Số tiền Debit (Tiền ra)
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: "bold",
                        color:
                          transaction.debit && parseFloat(transaction.debit) > 0
                            ? "error.main"
                            : "text.secondary",
                      }}
                    >
                      {formatCurrency(transaction.debit)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Chi tiết giao dịch */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#b71c1c" }}
              >
                Chi tiết giao dịch
              </Typography>

              <Box
                sx={{
                  p: 2,
                  background: "#f8f9fa",
                  borderRadius: 2,
                  border: "1px solid #e0e0e0",
                  maxHeight: "300px",
                  overflowY: "auto",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    lineHeight: 1.6,
                    fontFamily: "monospace",
                    fontSize: "0.9rem",
                  }}
                >
                  {transaction.detail || "Không có thông tin chi tiết"}
                </Typography>
              </Box>
            </Paper>
          </Grid>

          {/* Thông tin bổ sung */}
          <Grid item xs={12}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: "bold", mb: 2, color: "#b71c1c" }}
              >
                Thông tin bổ sung
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Mã giao dịch đầy đủ
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: "monospace" }}>
                    {formatTransactionId(transaction.date_time) || "N/A"}
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="body2" color="text.secondary">
                    Loại giao dịch
                  </Typography>
                  <Typography variant="body1">
                    {transactionType.type}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            background: "#b71c1c",
            "&:hover": { background: "#8e0000" },
          }}
        >
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransactionDetail;
