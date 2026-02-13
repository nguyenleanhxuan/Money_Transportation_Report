import React, { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Pagination,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  IconButton,
  Tooltip,
  TextField,
  Button,
} from "@mui/material";
// Icons removed to avoid dependency issues

const ResultsTable = ({ results, loading, onRowClick }) => {
  const [page, setPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: "asc",
  });
  const [filters, setFilters] = useState({
    date_time: "",
    trans_no: "",
    credit: "",
    debit: "",
    detail: "",
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const rowsPerPage = 20;

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const handleSelectRow = (rowId) => {
    setSelectedRows((prev) => {
      if (prev.includes(rowId)) {
        return prev.filter((id) => id !== rowId);
      } else {
        return [...prev, rowId];
      }
    });
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRows([]);
      setSelectAll(false);
    } else {
      setSelectedRows(paginatedResults.map((_, index) => index));
      setSelectAll(true);
    }
  };

  const handleBulkExport = () => {
    if (selectedRows.length === 0) return;

    const selectedData = selectedRows.map((index) => paginatedResults[index]);
    exportToCSV(
      selectedData,
      `sao_ke_selected_${new Date().toISOString().split("T")[0]}.csv`
    );
  };

  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    setPage(1); // Reset to first page when sorting
  };

  const filterData = (data) => {
    return data.filter((row) => {
      return Object.entries(filters).every(([key, filterValue]) => {
        if (!filterValue) return true;

        let cellValue = String(row[key] || "").toLowerCase();
        const searchValue = filterValue.toLowerCase();

        // Special handling for date filtering
        if (key === "date_time") {
          if (cellValue.includes("_")) {
            cellValue = cellValue.split("_")[0]; // Only use date part for filtering
          }

          // Debug: log the values
          console.log("Filtering date:", { cellValue, searchValue });

          // Data is always DD/MM/YYYY format
          const dateParts = cellValue.split("/");
          if (dateParts.length === 3) {
            const day = dateParts[0];
            const month = dateParts[1];
            const year = dateParts[2];

            // Smart date filtering based on search pattern
            if (searchValue.includes("/")) {
              // If search contains "/", treat as partial DD/MM or DD/MM/YYYY
              const searchParts = searchValue.split("/");

              if (searchParts.length === 2) {
                // DD/MM format (can be partial like "02/" or "02/0")
                const searchDay = searchParts[0];
                const searchMonth = searchParts[1];

                // Check if day matches
                const dayMatches = day.startsWith(searchDay);

                // Check if month matches (if searchMonth is not empty)
                const monthMatches =
                  searchMonth === "" || month.startsWith(searchMonth);

                return dayMatches && monthMatches;
              } else if (searchParts.length === 3) {
                // DD/MM/YYYY format
                const searchDay = searchParts[0];
                const searchMonth = searchParts[1];
                const searchYear = searchParts[2];

                return (
                  day.startsWith(searchDay) &&
                  month.startsWith(searchMonth) &&
                  year.startsWith(searchYear)
                );
              }
            } else if (searchValue.length === 2) {
              // If search is 2 digits, treat as day only
              return day === searchValue;
            } else if (searchValue.length === 4) {
              // If search is 4 digits, treat as year only
              return year === searchValue;
            } else {
              // Fallback to contains check
              const dayMonthFormat = `${day}/${month}`;
              return (
                dayMonthFormat.includes(searchValue) ||
                year.includes(searchValue)
              );
            }
          }

          // Fallback to simple contains check
          return cellValue.includes(searchValue);
        }

        // Special handling for number filtering (credit/debit)
        if (key === "credit" || key === "debit") {
          // Remove commas and currency symbols for better filtering
          cellValue = cellValue.replace(/[,\s₫]/g, "");
        }

        return cellValue.includes(searchValue);
      });
    });
  };

  // Reset page and selections when filters or sort change
  React.useEffect(() => {
    setPage(1);
    setSelectedRows([]);
    setSelectAll(false);
  }, [filters, sortConfig]);

  const sortData = (data) => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      let aValue = a[sortConfig.key];
      let bValue = b[sortConfig.key];

      // Handle date sorting
      if (sortConfig.key === "date_time") {
        aValue = new Date(aValue.split("_")[0]);
        bValue = new Date(bValue.split("_")[0]);
      }
      // Handle number sorting
      else if (sortConfig.key === "credit" || sortConfig.key === "debit") {
        aValue = parseFloat(aValue) || 0;
        bValue = parseFloat(bValue) || 0;
      }
      // Handle string sorting
      else {
        aValue = String(aValue || "").toLowerCase();
        bValue = String(bValue || "").toLowerCase();
      }

      if (aValue < bValue) {
        return sortConfig.direction === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === "asc" ? 1 : -1;
      }
      return 0;
    });
  };

  const filteredResults = filterData(results);
  const sortedResults = sortData(filteredResults);
  const paginatedResults = sortedResults.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );
  const pageCount = Math.ceil(sortedResults.length / rowsPerPage);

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
      // Format: "01/09/2024_5219.24714" - chỉ lấy phần date trước dấu _
      if (dateString.includes("_")) {
        const datePart = dateString.split("_")[0];
        // Data is already in DD/MM/YYYY format, just return as is
        return datePart;
      }

      // Format: "2023-09-09 10:00:00" hoặc "2023/09/09 10:00:00"
      if (dateString.includes("-") || dateString.includes("/")) {
        const date = new Date(dateString);
        if (!isNaN(date.getTime())) {
          const day = date.getDate().toString().padStart(2, "0");
          const month = (date.getMonth() + 1).toString().padStart(2, "0");
          const year = date.getFullYear();
          return `${day}/${month}/${year}`;
        }
      }

      // Format: "09092023" hoặc "09/09/2023"
      if (dateString.length === 8) {
        const day = dateString.substring(0, 2);
        const month = dateString.substring(2, 4);
        const year = dateString.substring(4, 8);
        const date = new Date(`${year}-${month}-${day}`);
        if (!isNaN(date.getTime())) {
          const day = date.getDate().toString().padStart(2, "0");
          const month = (date.getMonth() + 1).toString().padStart(2, "0");
          const year = date.getFullYear();
          return `${day}/${month}/${year}`;
        }
      }

      // Nếu không parse được, trả về nguyên gốc
      return dateString;
    } catch {
      return dateString; // Trả về nguyên gốc nếu có lỗi
    }
  };

  const exportToCSV = (data, filename) => {
    if (data.length === 0) return;

    // Create CSV content
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header] || "";
            // Escape commas and quotes
            return `"${String(value).replace(/"/g, '""')}"`;
          })
          .join(",")
      ),
    ].join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCSV = () => {
    exportToCSV(
      sortedResults,
      `sao_ke_${new Date().toISOString().split("T")[0]}.csv`
    );
  };

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Đang tìm kiếm...
        </Typography>
      </Box>
    );
  }

  if (results.length === 0) {
    return (
      <Alert severity="info" sx={{ mt: 2 }}>
        Không tìm thấy kết quả nào. Vui lòng thử lại với tiêu chí khác.
      </Alert>
    );
  }

  return (
    <Box mt={4}>
      <Paper
        elevation={3}
        sx={{
          borderRadius: 3,
          overflow: "hidden",
          boxShadow: 4,
        }}
      >
        <Box
          sx={{
            p: 2,
            background: "#b71c1c",
            color: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: "bold",
              letterSpacing: 1,
            }}
          >
            KẾT QUẢ TRA CỨU ({sortedResults.length} giao dịch)
            {selectedRows.length > 0 && (
              <Chip
                label={`Đã chọn ${selectedRows.length}`}
                color="primary"
                size="small"
                sx={{ ml: 2 }}
              />
            )}
          </Typography>

          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              onClick={() => setShowFilters(!showFilters)}
              sx={{
                color: "#fff",
                fontSize: "0.8rem",
                py: 0.5,
                px: 1.5,
                minWidth: "auto",
                textTransform: "none",
              }}
              size="small"
              variant="text"
            >
              {showFilters ? "Ẩn bộ lọc" : "Bộ lọc cột"}
            </Button>
            {showFilters && (
              <Button
                onClick={() =>
                  setFilters({
                    date_time: "",
                    trans_no: "",
                    credit: "",
                    debit: "",
                    detail: "",
                  })
                }
                sx={{
                  color: "#fff",
                  fontSize: "0.8rem",
                  py: 0.5,
                  px: 1.5,
                  minWidth: "auto",
                  textTransform: "none",
                }}
                size="small"
                variant="text"
              >
                Xóa bộ lọc
              </Button>
            )}
            {selectedRows.length > 0 && (
              <Button
                onClick={handleBulkExport}
                sx={{
                  color: "#fff",
                  fontSize: "0.8rem",
                  py: 0.5,
                  px: 1.5,
                  minWidth: "auto",
                  textTransform: "none",
                }}
                size="small"
                variant="text"
              >
                Xuất đã chọn
              </Button>
            )}
            <Tooltip title={`Xuất ${sortedResults.length} giao dịch đã lọc`}>
              <Button
                onClick={handleExportCSV}
                sx={{
                  color: "#fff",
                  fontSize: "0.8rem",
                  py: 0.5,
                  px: 1.5,
                  minWidth: "auto",
                  textTransform: "none",
                }}
                size="small"
                variant="text"
              >
                Xuất CSV
              </Button>
            </Tooltip>
          </Box>
        </Box>

        <Box sx={{ overflowX: "auto", background: "#fff" }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ background: "#f3f4f6" }}>
                  <TableCell sx={{ width: 50, textAlign: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={handleSelectAll}
                      style={{ cursor: "pointer" }}
                    />
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      minWidth: 150,
                      cursor: "pointer",
                      "&:hover": { background: "#e0e0e0" },
                    }}
                    onClick={() => handleSort("date_time")}
                  >
                    Ngày giờ{" "}
                    {sortConfig.key === "date_time" &&
                      (sortConfig.direction === "asc" ? "↑" : "↓")}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      minWidth: 120,
                      cursor: "pointer",
                      "&:hover": { background: "#e0e0e0" },
                    }}
                    onClick={() => handleSort("trans_no")}
                  >
                    Số giao dịch{" "}
                    {sortConfig.key === "trans_no" &&
                      (sortConfig.direction === "asc" ? "↑" : "↓")}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      minWidth: 120,
                      cursor: "pointer",
                      "&:hover": { background: "#e0e0e0" },
                    }}
                    onClick={() => handleSort("credit")}
                  >
                    Credit{" "}
                    {sortConfig.key === "credit" &&
                      (sortConfig.direction === "asc" ? "↑" : "↓")}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      minWidth: 120,
                      cursor: "pointer",
                      "&:hover": { background: "#e0e0e0" },
                    }}
                    onClick={() => handleSort("debit")}
                  >
                    Debit{" "}
                    {sortConfig.key === "debit" &&
                      (sortConfig.direction === "asc" ? "↑" : "↓")}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, minWidth: 300 }}>
                    Chi tiết
                  </TableCell>
                </TableRow>
              </TableHead>
              {showFilters && (
                <TableHead>
                  <TableRow sx={{ background: "#f8f9fa" }}>
                    <TableCell sx={{ p: 1, width: 50 }}></TableCell>
                    <TableCell sx={{ p: 1 }}>
                      <TextField
                        size="small"
                        placeholder="Lọc ngày..."
                        value={filters.date_time}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            date_time: e.target.value,
                          }))
                        }
                        sx={{ width: "100%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 1 }}>
                      <TextField
                        size="small"
                        placeholder="Lọc mã..."
                        value={filters.trans_no}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            trans_no: e.target.value,
                          }))
                        }
                        sx={{ width: "100%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 1 }}>
                      <TextField
                        size="small"
                        placeholder="Lọc credit..."
                        value={filters.credit}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            credit: e.target.value,
                          }))
                        }
                        sx={{ width: "100%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 1 }}>
                      <TextField
                        size="small"
                        placeholder="Lọc debit..."
                        value={filters.debit}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            debit: e.target.value,
                          }))
                        }
                        sx={{ width: "100%" }}
                      />
                    </TableCell>
                    <TableCell sx={{ p: 1 }}>
                      <TextField
                        size="small"
                        placeholder="Lọc chi tiết..."
                        value={filters.detail}
                        onChange={(e) =>
                          setFilters((prev) => ({
                            ...prev,
                            detail: e.target.value,
                          }))
                        }
                        sx={{ width: "100%" }}
                      />
                    </TableCell>
                  </TableRow>
                </TableHead>
              )}
              <TableBody>
                {paginatedResults.map((row, idx) => (
                  <TableRow
                    key={idx}
                    onClick={() => onRowClick && onRowClick(row)}
                    sx={{
                      background: idx % 2 ? "#f9f9f9" : "#fff",
                      transition: "background 0.2s",
                      "&:hover": {
                        background: "#ffeaea",
                        cursor: "pointer",
                      },
                    }}
                  >
                    <TableCell sx={{ width: 50, textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={selectedRows.includes(idx)}
                        onChange={(e) => {
                          e.stopPropagation();
                          handleSelectRow(idx);
                        }}
                        style={{ cursor: "pointer" }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(row.date_time)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={row.trans_no || "-"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            row.credit && parseFloat(row.credit) > 0
                              ? "success.main"
                              : "text.secondary",
                          fontWeight:
                            row.credit && parseFloat(row.credit) > 0
                              ? "bold"
                              : "normal",
                        }}
                      >
                        {formatCurrency(row.credit)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          color:
                            row.debit && parseFloat(row.debit) > 0
                              ? "error.main"
                              : "text.secondary",
                          fontWeight:
                            row.debit && parseFloat(row.debit) > 0
                              ? "bold"
                              : "normal",
                        }}
                      >
                        {formatCurrency(row.debit)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography
                        variant="body2"
                        sx={{
                          maxWidth: 300,
                          wordBreak: "break-word",
                          lineHeight: 1.4,
                        }}
                        title={row.detail}
                      >
                        {row.detail || "-"}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        {pageCount > 1 && (
          <Box
            display="flex"
            justifyContent="center"
            py={2}
            sx={{ background: "#fff" }}
          >
            <Pagination
              count={pageCount}
              page={page}
              onChange={handlePageChange}
              color="primary"
              shape="rounded"
              size="large"
              showFirstButton
              showLastButton
              sx={{
                "& .MuiPaginationItem-root": {
                  color: "#b71c1c",
                  fontWeight: "bold",
                },
                "& .Mui-selected": {
                  backgroundColor: "#b71c1c !important",
                  color: "#fff !important",
                },
              }}
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default ResultsTable;
