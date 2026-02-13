import React, { useState } from "react";
import {
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";

const SearchForm = ({ onSearch, loading, onShowHistory }) => {
  // Helper function to convert DD/MM/YYYY to Date object
  const convertDDMMYYYYToDate = (dateString) => {
    if (!dateString) return null;

    const parts = dateString.split("/");
    if (parts.length !== 3) return null;

    const day = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1; // Month is 0-indexed
    const year = parseInt(parts[2]);

    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

    return new Date(year, month, day);
  };

  const [formData, setFormData] = useState({
    creditFrom: "",
    creditTo: "",
    debitFrom: "",
    debitTo: "",
    content: "",
    name: "",
    dateFrom: "",
    dateTo: "",
  });

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    // Validate credit range
    if (formData.creditFrom && formData.creditTo) {
      const creditFromNum = parseFloat(formData.creditFrom);
      const creditToNum = parseFloat(formData.creditTo);
      if (isNaN(creditFromNum) || isNaN(creditToNum)) {
        newErrors.creditRange = "Số tiền phải là số hợp lệ";
      } else if (creditFromNum > creditToNum) {
        newErrors.creditRange = 'Số tiền "Từ" phải nhỏ hơn số tiền "Đến"';
      }
    }

    // Validate debit range
    if (formData.debitFrom && formData.debitTo) {
      const debitFromNum = parseFloat(formData.debitFrom);
      const debitToNum = parseFloat(formData.debitTo);
      if (isNaN(debitFromNum) || isNaN(debitToNum)) {
        newErrors.debitRange = "Số tiền phải là số hợp lệ";
      } else if (debitFromNum > debitToNum) {
        newErrors.debitRange = 'Số tiền "Từ" phải nhỏ hơn số tiền "Đến"';
      }
    }

    // Validate individual credit fields
    if (formData.creditFrom && isNaN(parseFloat(formData.creditFrom))) {
      newErrors.creditFrom = "Số tiền phải là số hợp lệ";
    }
    if (formData.creditTo && isNaN(parseFloat(formData.creditTo))) {
      newErrors.creditTo = "Số tiền phải là số hợp lệ";
    }

    // Validate individual debit fields
    if (formData.debitFrom && isNaN(parseFloat(formData.debitFrom))) {
      newErrors.debitFrom = "Số tiền phải là số hợp lệ";
    }
    if (formData.debitTo && isNaN(parseFloat(formData.debitTo))) {
      newErrors.debitTo = "Số tiền phải là số hợp lệ";
    }

    // Validate date format and range
    if (formData.dateFrom) {
      const fromDate = convertDDMMYYYYToDate(formData.dateFrom);
      if (!fromDate) {
        newErrors.dateFrom = "Định dạng ngày không đúng (dd/mm/yyyy)";
      }
    }

    if (formData.dateTo) {
      const toDate = convertDDMMYYYYToDate(formData.dateTo);
      if (!toDate) {
        newErrors.dateTo = "Định dạng ngày không đúng (dd/mm/yyyy)";
      }
    }

    if (formData.dateFrom && formData.dateTo) {
      const fromDate = convertDDMMYYYYToDate(formData.dateFrom);
      const toDate = convertDDMMYYYYToDate(formData.dateTo);

      if (fromDate && toDate && fromDate > toDate) {
        newErrors.dateRange = 'Ngày "Từ" phải nhỏ hơn ngày "Đến"';
      }
    }

    // Validate at least one field is filled
    const hasAnyValue = Object.values(formData).some(
      (value) => value.trim() !== ""
    );
    if (!hasAnyValue) {
      newErrors.general = "Vui lòng nhập ít nhất một tiêu chí tìm kiếm";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear specific errors when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      // Convert form data to API parameters
      const searchParams = {};

      if (formData.name.trim()) searchParams.name = formData.name.trim();
      if (formData.content.trim())
        searchParams.content = formData.content.trim();

      // Add credit range parameters
      if (formData.creditFrom.trim())
        searchParams.creditFrom = formData.creditFrom.trim();
      if (formData.creditTo.trim())
        searchParams.creditTo = formData.creditTo.trim();

      // Add debit range parameters
      if (formData.debitFrom.trim())
        searchParams.debitFrom = formData.debitFrom.trim();
      if (formData.debitTo.trim())
        searchParams.debitTo = formData.debitTo.trim();

      // Add date range parameters (convert DD/MM/YYYY to YYYY-MM-DD for API)
      if (formData.dateFrom.trim()) {
        const fromDate = convertDDMMYYYYToDate(formData.dateFrom.trim());
        if (fromDate) {
          searchParams.dateFrom = fromDate.toISOString().split("T")[0]; // YYYY-MM-DD
        }
      }
      if (formData.dateTo.trim()) {
        const toDate = convertDDMMYYYYToDate(formData.dateTo.trim());
        if (toDate) {
          searchParams.dateTo = toDate.toISOString().split("T")[0]; // YYYY-MM-DD
        }
      }

      onSearch(searchParams);
    }
  };

  const handleClear = () => {
    setFormData({
      creditFrom: "",
      creditTo: "",
      debitFrom: "",
      debitTo: "",
      content: "",
      name: "",
      dateFrom: "",
      dateTo: "",
    });
    setErrors({});
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 4,
        borderRadius: 3,
        background: "#f3f4f6",
        mb: 4,
      }}
    >
      <Typography
        variant="h5"
        align="center"
        sx={{ fontWeight: "bold", color: "#b71c1c", mb: 3 }}
      >
        TRA CỨU SAO KÊ
      </Typography>

      {errors.general && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errors.general}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} md={6}>
            <Typography fontWeight="bold" mb={1}>
              Số tiền truy vấn từ thẻ tín dụng (Credit)
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <TextField
                  label="Từ"
                  value={formData.creditFrom}
                  onChange={handleInputChange("creditFrom")}
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="0"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.creditFrom}
                  helperText={errors.creditFrom}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Đến"
                  value={formData.creditTo}
                  onChange={handleInputChange("creditTo")}
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="∞"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.creditTo}
                  helperText={errors.creditTo}
                />
              </Grid>
            </Grid>
            {errors.creditRange && (
              <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
                {errors.creditRange}
              </Typography>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography fontWeight="bold" mb={1}>
              Số tiền truy vấn từ thẻ ghi nợ (Debit)
            </Typography>
            <Grid container spacing={1}>
              <Grid item xs={6}>
                <TextField
                  label="Từ"
                  value={formData.debitFrom}
                  onChange={handleInputChange("debitFrom")}
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="0"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.debitFrom}
                  helperText={errors.debitFrom}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField
                  label="Đến"
                  value={formData.debitTo}
                  onChange={handleInputChange("debitTo")}
                  fullWidth
                  size="small"
                  type="number"
                  placeholder="∞"
                  InputProps={{ inputProps: { min: 0 } }}
                  error={!!errors.debitTo}
                  helperText={errors.debitTo}
                />
              </Grid>
            </Grid>
            {errors.debitRange && (
              <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
                {errors.debitRange}
              </Typography>
            )}
          </Grid>
        </Grid>

        <Grid container spacing={2} mb={2}>
          <Grid item xs={12} md={6}>
            <TextField
              label="Nội dung giao dịch"
              value={formData.content}
              onChange={handleInputChange("content")}
              fullWidth
              size="small"
              placeholder="Nhập nội dung giao dịch"
              helperText="Tìm kiếm theo nội dung giao dịch"
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              label="Tên người gửi"
              value={formData.name}
              onChange={handleInputChange("name")}
              fullWidth
              size="small"
              placeholder="Nhập tên người gửi"
              helperText="Tìm kiếm theo tên trong chi tiết giao dịch"
            />
          </Grid>
        </Grid>

        <Grid container spacing={2} mb={3}>
          <Grid item xs={12}>
            <Typography fontWeight="bold" mb={1}>
              Khoảng thời gian
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Từ ngày"
                  value={formData.dateFrom}
                  onChange={handleInputChange("dateFrom")}
                  fullWidth
                  size="small"
                  placeholder="dd/mm/yyyy"
                  helperText={errors.dateFrom || "Ví dụ: 01/09/2024"}
                  error={!!errors.dateFrom}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Đến ngày"
                  value={formData.dateTo}
                  onChange={handleInputChange("dateTo")}
                  fullWidth
                  size="small"
                  placeholder="dd/mm/yyyy"
                  helperText={errors.dateTo || "Ví dụ: 31/12/2024"}
                  error={!!errors.dateTo}
                />
              </Grid>
            </Grid>
            {errors.dateRange && (
              <Typography color="error" variant="caption" sx={{ mt: 0.5 }}>
                {errors.dateRange}
              </Typography>
            )}
          </Grid>
        </Grid>

        <Box sx={{ display: "flex", gap: 2 }}>
          <Button
            type="submit"
            variant="contained"
            sx={{
              flex: 1,
              background: "#d32f2f",
              fontWeight: "bold",
              fontSize: 18,
              py: 1.2,
              "&:hover": { background: "#b71c1c" },
            }}
            disabled={loading}
            startIcon={
              loading ? <CircularProgress size={20} color="inherit" /> : null
            }
          >
            {loading ? "Đang tìm kiếm..." : "Tìm kiếm"}
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={handleClear}
            disabled={loading}
            sx={{
              px: 3,
              fontWeight: "bold",
            }}
          >
            Xóa
          </Button>

          <Button
            type="button"
            variant="outlined"
            onClick={onShowHistory}
            disabled={loading}
            sx={{
              px: 3,
              fontWeight: "bold",
            }}
          >
            Lịch sử tìm kiếm
          </Button>
        </Box>
      </form>
    </Paper>
  );
};

export default SearchForm;
